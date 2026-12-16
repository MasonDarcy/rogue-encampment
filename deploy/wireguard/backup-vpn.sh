#!/bin/bash
# The backup way into Campfire for when ZeroTier is down: a WireGuard server on the Pi that
# friends connect to directly, at the home internet address. See deploy/README.md.
#
#   sudo bash backup-vpn.sh setup <public hostname> <name>...   install, and make a file for each name
#   sudo bash backup-vpn.sh add <name>                          one more person or device
#   sudo bash backup-vpn.sh remove <name>                       their file stops working
#   sudo bash backup-vpn.sh list                                who has one, and when it was last used
#
# A name starting with "home-" is for a device in this house: it connects over the home network.
# Safe to run again: existing keys and files are kept.
set -euo pipefail

DIR=${WG_DIR:-/etc/wireguard}          # keys and settings, root only
OUT=${WG_OUT:-/home/burter/backup-vpn} # the files to hand out, readable only by burter
OWNER=${WG_OWNER:-burter}
PORT=51820
NET=10.77.26                           # the tunnel's own addresses; the Pi is .1
CAMPFIRE=10.62.26.175                  # Campfire's usual (ZeroTier) address: it stays the same in the app
CAMPFIRE_PORT=9443
HOME_IP=192.168.2.68
HOME_NET=192.168.2.0/24
P=$DIR/campfire-friends                # <name>/ip, <name>/pub, <name>/psk

die() { echo "$*" >&2; exit 1; }
[ "$(id -u)" = 0 ] || die "Run this with sudo."
umask 077

check_name() { [[ $1 =~ ^[A-Za-z0-9][A-Za-z0-9_-]{0,30}$ ]] || die "Names: letters, numbers, - and _ only ($1)"; }

write_server() {
  {
    echo "# Made by backup-vpn.sh; changes here are overwritten."
    echo "[Interface]"
    echo "Address = $NET.1/24"
    echo "ListenPort = $PORT"
    echo "PrivateKey = $(cat "$DIR/campfire-server.key")"
    for d in "$P"/*/; do
      [ -f "$d/pub" ] || continue
      printf '\n# %s\n[Peer]\nPublicKey = %s\nPresharedKey = %s\nAllowedIPs = %s/32\n' "$(basename "$d")" "$(cat "$d/pub")" "$(cat "$d/psk")" "$(cat "$d/ip")"
    done
  } > "$DIR/wg0.conf.new"
  mv "$DIR/wg0.conf.new" "$DIR/wg0.conf"
}

reload() { if wg show wg0 >/dev/null 2>&1; then wg syncconf wg0 <(wg-quick strip "$DIR/wg0.conf"); fi; }

add() {
  local name=$1 d="$P/$1" key i=2 endpoint
  check_name "$name"
  if [ -d "$d" ]; then echo "$name already has a file"; return; fi
  while grep -qsx "$NET.$i" "$P"/*/ip; do i=$((i + 1)); done
  [ $i -lt 255 ] || die "No addresses left"
  mkdir "$d"
  key=$(wg genkey)
  wg pubkey <<< "$key" > "$d/pub"
  wg genpsk > "$d/psk"
  echo "$NET.$i" > "$d/ip"
  endpoint=$(cat "$DIR/campfire-endpoint")
  [[ $name == home-* ]] && endpoint=$HOME_IP
  mkdir -p "$OUT/$name"
  # Their private key is kept nowhere but in this file. Only Campfire and the other people on the
  # tunnel (for voice) go through it; the rest of their internet is left alone.
  cat > "$OUT/$name/campfire-backup.conf" <<CONF
# Campfire backup for $name. Private: this file is a key.
# Switch it on only when ZeroTier is down, then use Campfire as usual.
[Interface]
PrivateKey = $key
Address = $NET.$i/32

[Peer]
PublicKey = $(wg pubkey < "$DIR/campfire-server.key")
PresharedKey = $(cat "$d/psk")
Endpoint = $endpoint:$PORT
AllowedIPs = $NET.0/24, $CAMPFIRE/32
PersistentKeepalive = 25
CONF
  chown -R "$OWNER" "$OUT"
  echo "$name: $OUT/$name/campfire-backup.conf"
}

case ${1:-} in
  setup)
    host=${2:-}; [[ $host =~ ^[A-Za-z0-9.-]+$ ]] || die "Usage: setup <public hostname> <name>..."
    shift 2
    for n in "$@"; do check_name "$n"; done
    command -v wg-quick >/dev/null || { apt-get update -q; apt-get install -y -q --no-install-recommends wireguard-tools; }
    mkdir -p "$P" "$OUT"
    [ -s "$DIR/campfire-server.key" ] || wg genkey > "$DIR/campfire-server.key"
    echo "$host" > "$DIR/campfire-endpoint"
    for n in "$@"; do add "$n"; done
    write_server
    # People on the tunnel may reach each other (voice goes from app to app). Nothing else is
    # passed on: ufw drops all other forwarding, so nobody gets to the rest of the house.
    umask 022
    echo 'net.ipv4.ip_forward = 1' > /etc/sysctl.d/90-campfire-backup-vpn.conf
    sysctl -q -p /etc/sysctl.d/90-campfire-backup-vpn.conf
    umask 077
    ufw allow in on eth0 to any port $PORT proto udp comment 'backup VPN: WireGuard'
    ufw allow in on wg0 to any port $CAMPFIRE_PORT proto tcp comment 'backup VPN: Campfire'
    ufw route allow in on wg0 out on wg0 comment 'backup VPN: voice between friends'
    ufw allow in on eth0 from $HOME_NET to $HOME_IP port $CAMPFIRE_PORT proto tcp comment 'Campfire: home network fallback'
    systemctl enable -q wg-quick@wg0
    systemctl restart wg-quick@wg0
    echo; wg show wg0 | grep -E 'interface|listening'; echo "Ready."
    ;;
  add) [ -n "${2:-}" ] || die "Usage: add <name>"; [ -s "$DIR/campfire-endpoint" ] || die "Run setup first"; add "$2"; write_server; reload ;;
  remove)
    check_name "${2:-}"; [ -d "$P/$2" ] || die "Nobody called $2"
    rm -r "${P:?}/$2"; rm -rf "${OUT:?}/$2"; write_server; reload; echo "$2 removed" ;;
  list)
    for d in "$P"/*/; do
      [ -f "$d/pub" ] || continue
      t=$(wg show wg0 latest-handshakes 2>/dev/null | awk -v k="$(cat "$d/pub")" '$1 == k { print $2 }')
      echo "$(basename "$d")  $(cat "$d/ip")  $([ "${t:-0}" -gt 0 ] && echo "last connected $(date -d "@$t" '+%F %H:%M')" || echo 'not used since the last restart')"
    done ;;
  *) sed -n '2,12p' "$0"; exit 1 ;;
esac

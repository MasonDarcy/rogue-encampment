/**
 * Item art for the Loot Forge, drawn as SVG: simple silhouettes per item family, sized to the
 * item's inventory footprint (w x h cells), in steel/bronze/dark steel by tier.
 */

const NS = 'http://www.w3.org/2000/svg';
const METAL = [['#d9dde2', '#7d858f', '#3d434b'], ['#e6c58f', '#a07440', '#4d3419'], ['#b8c6dc', '#56657e', '#1f2633']];
const WOOD = ['#a27b4f', '#5d4127'];
const GOLD = ['#ffe9a3', '#b9892d'];

/** Which silhouette an item gets, from its type chain. */
export function iconKind(chain) {
  const has = (t) => chain.has(t);
  if (has('ring')) return 'ring';
  if (has('amul')) return 'amulet';
  if (has('scha') || has('mcha') || has('lcha')) return 'charm';
  if (has('jewl')) return 'jewel';
  if (has('orb')) return 'orb';
  if (has('h2h') || has('h2h2')) return 'claw';
  if (has('xbow')) return 'xbow';
  if (has('bow') || has('abow')) return 'bow';
  if (has('wand')) return 'wand';
  if (has('staf')) return 'staff';
  if (has('scep')) return 'scepter';
  if (has('jave') || has('ajav') || has('spea') || has('aspe')) return 'spear';
  if (has('pole')) return 'polearm';
  if (has('axe') || has('taxe')) return 'axe';
  if (has('hamm')) return 'hammer';
  if (has('mace') || has('club')) return 'mace';
  if (has('knif') || has('tkni')) return 'dagger';
  if (has('swor') || has('blde')) return 'sword';
  if (has('head')) return 'head';
  if (has('shld')) return 'shield';
  if (has('circ')) return 'circlet';
  if (has('pelt')) return 'pelt';
  if (has('helm')) return 'helm';
  if (has('glov')) return 'gloves';
  if (has('boot')) return 'boots';
  if (has('belt')) return 'belt';
  if (has('tors')) return 'armor';
  return 'jewel';
}

export function itemIcon({ kind, w, h, tier = 0, seed = 1, glow = null, eth = false }) {
  const W = w * 10, H = h * 10;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.setAttribute('class', 'lf-icon');
  const id = `g${Math.random().toString(36).slice(2, 8)}`;
  const [hi, mid, lo] = METAL[tier] ?? METAL[0];
  const hue = (seed * 47) % 360;
  let defs = `<defs>
    <linearGradient id="${id}m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${hi}"/><stop offset=".55" stop-color="${mid}"/><stop offset="1" stop-color="${lo}"/></linearGradient>
    <linearGradient id="${id}w" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${WOOD[0]}"/><stop offset="1" stop-color="${WOOD[1]}"/></linearGradient>
    <linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${GOLD[0]}"/><stop offset="1" stop-color="${GOLD[1]}"/></linearGradient>
    <radialGradient id="${id}j" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="hsl(${hue} 85% 62%)"/><stop offset="1" stop-color="hsl(${hue} 80% 22%)"/></radialGradient>
    <linearGradient id="${id}l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a6a48"/><stop offset="1" stop-color="#3f2c1c"/></linearGradient>
  </defs>`;
  const M = `url(#${id}m)`, Wd = `url(#${id}w)`, G = `url(#${id}g)`, J = `url(#${id}j)`, Lt = `url(#${id}l)`;
  const cx = W / 2;
  const st = 'stroke="#0b0b0b" stroke-width=".6" stroke-linejoin="round"';
  let body = '';
  switch (kind) {
    case 'sword':
      body = `<path d="M${cx} 2 L${cx + 2.4} 6 L${cx + 2.4} ${H * 0.68} L${cx - 2.4} ${H * 0.68} L${cx - 2.4} 6Z" fill="${M}" ${st}/>
        <line x1="${cx}" y1="5" x2="${cx}" y2="${H * 0.66}" stroke="${hi}" stroke-width=".5" opacity=".7"/>
        <rect x="${cx - W * 0.38}" y="${H * 0.68}" width="${W * 0.76}" height="2.4" rx="1" fill="${G}" ${st}/>
        <rect x="${cx - 1.3}" y="${H * 0.68 + 2.4}" width="2.6" height="${H * 0.2}" fill="${Lt}" ${st}/>
        <circle cx="${cx}" cy="${H - 3}" r="2.2" fill="${G}" ${st}/>`;
      break;
    case 'dagger':
      body = `<path d="M${cx} 2 L${cx + 2.6} 7 L${cx + 2} ${H * 0.6} L${cx - 2} ${H * 0.6} L${cx - 2.6} 7Z" fill="${M}" ${st}/>
        <rect x="${cx - 4}" y="${H * 0.6}" width="8" height="2" rx="1" fill="${G}" ${st}/>
        <rect x="${cx - 1.3}" y="${H * 0.6 + 2}" width="2.6" height="${H * 0.28}" fill="${Lt}" ${st}/>`;
      break;
    case 'axe':
      body = `<rect x="${cx - 1.2}" y="3" width="2.4" height="${H - 5}" rx="1" fill="${Wd}" ${st}/>
        <path d="M${cx + 1} 5 Q${cx + W * 0.48} 4 ${cx + W * 0.46} ${H * 0.18} Q${cx + W * 0.48} ${H * 0.32} ${cx + 1} ${H * 0.3}Z" fill="${M}" ${st}/>
        ${w > 1 ? `<path d="M${cx - 1} 6 Q${cx - W * 0.42} 6 ${cx - W * 0.4} ${H * 0.18} Q${cx - W * 0.42} ${H * 0.3} ${cx - 1} ${H * 0.28}Z" fill="${M}" ${st}/>` : ''}`;
      break;
    case 'mace':
      body = `<rect x="${cx - 1.2}" y="${H * 0.3}" width="2.4" height="${H * 0.66}" rx="1" fill="${Wd}" ${st}/>
        <circle cx="${cx}" cy="${H * 0.2}" r="${Math.min(W * 0.32, 5.5)}" fill="${M}" ${st}/>
        ${[0, 60, 120, 180, 240, 300].map((a) => { const r = Math.min(W * 0.32, 5.5); const x = cx + Math.cos((a * Math.PI) / 180) * (r + 1.6), y = H * 0.2 + Math.sin((a * Math.PI) / 180) * (r + 1.6); return `<circle cx="${x}" cy="${y}" r="1.2" fill="${M}" ${st}/>`; }).join('')}`;
      break;
    case 'hammer':
      body = `<rect x="${cx - 1.2}" y="${H * 0.2}" width="2.4" height="${H * 0.76}" rx="1" fill="${Wd}" ${st}/>
        <rect x="${cx - W * 0.4}" y="3" width="${W * 0.8}" height="${H * 0.2}" rx="1.5" fill="${M}" ${st}/>`;
      break;
    case 'scepter':
      body = `<rect x="${cx - 1.2}" y="${H * 0.3}" width="2.4" height="${H * 0.66}" rx="1" fill="${G}" ${st}/>
        <path d="M${cx} 2 L${cx + W * 0.3} ${H * 0.16} L${cx} ${H * 0.32} L${cx - W * 0.3} ${H * 0.16}Z" fill="${M}" ${st}/>
        <circle cx="${cx}" cy="${H * 0.16}" r="2" fill="${J}"/>`;
      break;
    case 'wand':
      body = `<path d="M${cx - 1} ${H * 0.25} L${cx + 1} ${H * 0.25} L${cx + 0.6} ${H - 2} L${cx - 0.6} ${H - 2}Z" fill="#d8ccb0" ${st}/>
        <circle cx="${cx}" cy="${H * 0.15}" r="${Math.min(4, W * 0.35)}" fill="#e8dcc0" ${st}/>
        <circle cx="${cx - 1.3}" cy="${H * 0.14}" r=".8" fill="#111"/><circle cx="${cx + 1.3}" cy="${H * 0.14}" r=".8" fill="#111"/>`;
      break;
    case 'staff':
      body = `<path d="M${cx - 1.3} ${H * 0.12} Q${cx + 1.5} ${H * 0.5} ${cx - 0.6} ${H - 2} L${cx + 0.9} ${H - 2} Q${cx + 3} ${H * 0.5} ${cx + 1.3} ${H * 0.12}Z" fill="${Wd}" ${st}/>
        <circle cx="${cx}" cy="${H * 0.08}" r="${Math.min(3.2, W * 0.3)}" fill="${J}" ${st}/>`;
      break;
    case 'bow':
      body = `<path d="M${cx - 1} 2 Q${cx + W * 0.55} ${H / 2} ${cx - 1} ${H - 2}" fill="none" stroke="${WOOD[1]}" stroke-width="3"/>
        <path d="M${cx - 1} 2 Q${cx + W * 0.55} ${H / 2} ${cx - 1} ${H - 2}" fill="none" stroke="${WOOD[0]}" stroke-width="1.6"/>
        <line x1="${cx - 1}" y1="2" x2="${cx - 1}" y2="${H - 2}" stroke="#ddd" stroke-width=".5"/>
        <rect x="${cx + W * 0.17}" y="${H / 2 - 2}" width="2.4" height="4" fill="${Lt}"/>`;
      break;
    case 'xbow':
      body = `<rect x="${cx - 1.6}" y="${H * 0.2}" width="3.2" height="${H * 0.75}" rx="1" fill="${Wd}" ${st}/>
        <path d="M2 ${H * 0.32} Q${cx} ${H * 0.12} ${W - 2} ${H * 0.32}" fill="none" stroke="${mid}" stroke-width="2.2"/>
        <line x1="2" y1="${H * 0.32}" x2="${W - 2}" y2="${H * 0.32}" stroke="#ddd" stroke-width=".5"/>`;
      break;
    case 'spear':
      body = `<rect x="${cx - 1}" y="${H * 0.2}" width="2" height="${H * 0.78}" fill="${Wd}" ${st}/>
        <path d="M${cx} 1.5 L${cx + 2.6} ${H * 0.13} L${cx} ${H * 0.22} L${cx - 2.6} ${H * 0.13}Z" fill="${M}" ${st}/>`;
      break;
    case 'polearm':
      body = `<rect x="${cx - 1}" y="${H * 0.08}" width="2" height="${H * 0.9}" fill="${Wd}" ${st}/>
        <path d="M${cx + 1} ${H * 0.06} Q${cx + W * 0.5} ${H * 0.1} ${cx + W * 0.42} ${H * 0.28} L${cx + 1} ${H * 0.22}Z" fill="${M}" ${st}/>
        <path d="M${cx} 1 L${cx + 1.5} ${H * 0.08} L${cx - 1.5} ${H * 0.08}Z" fill="${M}" ${st}/>`;
      break;
    case 'claw':
      body = `<rect x="${cx - W * 0.3}" y="${H * 0.55}" width="${W * 0.6}" height="${H * 0.35}" rx="2" fill="${Lt}" ${st}/>
        ${[-0.22, 0, 0.22].map((o) => `<path d="M${cx + W * o - 1.2} ${H * 0.56} L${cx + W * o} 3 L${cx + W * o + 1.2} ${H * 0.56}Z" fill="${M}" ${st}/>`).join('')}`;
      break;
    case 'orb':
      body = `<rect x="${cx - 2}" y="${H * 0.55}" width="4" height="${H * 0.4}" rx="1" fill="${G}" ${st}/>
        <circle cx="${cx}" cy="${H * 0.33}" r="${Math.min(W, H) * 0.3}" fill="${J}" ${st}/>`;
      break;
    case 'helm':
      body = `<path d="M3 ${H * 0.72} Q3 3 ${cx} 3 Q${W - 3} 3 ${W - 3} ${H * 0.72} L${W - 3} ${H - 3} L${cx + 2.5} ${H - 3} L${cx + 2.5} ${H * 0.5} L${cx - 2.5} ${H * 0.5} L${cx - 2.5} ${H - 3} L3 ${H - 3}Z" fill="${M}" ${st}/>
        <rect x="${cx - W * 0.34}" y="${H * 0.42}" width="${W * 0.68}" height="2" fill="#111" opacity=".8"/>`;
      break;
    case 'pelt':
      body = `<path d="M3 ${H - 3} Q2 4 ${cx} 3 Q${W - 2} 4 ${W - 3} ${H - 3} Q${cx} ${H * 0.75} 3 ${H - 3}Z" fill="#7b5a3a" ${st}/>
        <path d="M5 6 L3 1 L8 4Z M${W - 5} 6 L${W - 3} 1 L${W - 8} 4Z" fill="#5b3f26" ${st}/>`;
      break;
    case 'circlet':
      body = `<ellipse cx="${cx}" cy="${H / 2}" rx="${W * 0.42}" ry="${H * 0.24}" fill="none" stroke="${G}" stroke-width="2.4"/>
        <circle cx="${cx}" cy="${H / 2 - H * 0.24}" r="2.4" fill="${J}" ${st}/>`;
      break;
    case 'armor':
      body = `<path d="M${W * 0.28} 3 L${W * 0.72} 3 L${W - 2} ${H * 0.2} L${W * 0.84} ${H * 0.45} L${W * 0.78} ${H * 0.38} L${W * 0.78} ${H - 3} L${W * 0.22} ${H - 3} L${W * 0.22} ${H * 0.38} L${W * 0.16} ${H * 0.45} L2 ${H * 0.2}Z" fill="${M}" ${st}/>
        <path d="M${W * 0.38} 3 Q${cx} ${H * 0.16} ${W * 0.62} 3" fill="#111" opacity=".7"/>
        <line x1="${cx}" y1="${H * 0.18}" x2="${cx}" y2="${H - 4}" stroke="${lo}" stroke-width=".8"/>
        <rect x="${W * 0.22}" y="${H * 0.62}" width="${W * 0.56}" height="2" fill="${Lt}"/>`;
      break;
    case 'shield':
      body = `<path d="M3 4 Q${cx} 1 ${W - 3} 4 L${W - 3} ${H * 0.5} Q${W - 4} ${H * 0.8} ${cx} ${H - 2} Q4 ${H * 0.8} 3 ${H * 0.5}Z" fill="${M}" ${st}/>
        <path d="M${cx} 4 L${cx} ${H - 4} M5 ${H * 0.38} L${W - 5} ${H * 0.38}" stroke="${G}" stroke-width="1.6"/>`;
      break;
    case 'head':
      body = `<ellipse cx="${cx}" cy="${H * 0.45}" rx="${W * 0.36}" ry="${H * 0.36}" fill="#b8a27c" ${st}/>
        <circle cx="${cx - 3}" cy="${H * 0.4}" r="1.8" fill="#111"/><circle cx="${cx + 3}" cy="${H * 0.4}" r="1.8" fill="#111"/>
        <path d="M${cx - 3} ${H * 0.62} L${cx + 3} ${H * 0.62}" stroke="#111" stroke-width="1"/>`;
      break;
    case 'gloves':
      body = `<path d="M4 ${H - 3} L4 ${H * 0.45} L5 ${H * 0.18} L7 ${H * 0.18} L7.5 ${H * 0.4} L8.5 ${H * 0.1} L10.5 ${H * 0.1} L11 ${H * 0.4} L12 ${H * 0.12} L14 ${H * 0.14} L14 ${H * 0.45} L${W - 2} ${H * 0.4} L${W - 3} ${H * 0.58} L15 ${H * 0.72} L15 ${H - 3}Z" fill="${M}" ${st}/>`;
      break;
    case 'boots':
      body = `<path d="M5 3 L13 3 L13 ${H * 0.62} L${W - 2} ${H * 0.72} L${W - 2} ${H - 3} L4 ${H - 3} L5 ${H * 0.62}Z" fill="${Lt}" ${st}/>
        <rect x="4.5" y="3" width="9" height="3" fill="${M}"/>`;
      break;
    case 'belt':
      body = `<rect x="1.5" y="${H * 0.3}" width="${W - 3}" height="${H * 0.4}" rx="1.5" fill="${Lt}" ${st}/>
        <rect x="${cx - 3.5}" y="${H * 0.22}" width="7" height="${H * 0.56}" rx="1" fill="none" stroke="${G}" stroke-width="1.6"/>`;
      break;
    case 'ring':
      body = `<circle cx="${cx}" cy="${H * 0.58}" r="3" fill="none" stroke="${G}" stroke-width="1.6"/><circle cx="${cx}" cy="${H * 0.3}" r="2" fill="${J}" ${st}/>`;
      break;
    case 'amulet':
      body = `<path d="M2.5 1.5 Q${cx} ${H * 0.55} ${W - 2.5} 1.5" fill="none" stroke="${G}" stroke-width=".9"/><circle cx="${cx}" cy="${H * 0.62}" r="2.8" fill="${J}" stroke="${GOLD[1]}" stroke-width="1"/>`;
      break;
    case 'charm':
      body = `<path d="M2 2 L${W - 2} 2 L${W - 3} ${H - 2} L3 ${H - 2}Z" fill="#c7b48a" ${st}/>
        <path d="M${cx} ${H * 0.25} L${cx} ${H * 0.75} M${cx - 2} ${H * 0.4} L${cx + 2} ${H * 0.55}" stroke="hsl(${hue} 60% 30%)" stroke-width="1.2"/>`;
      break;
    default: // jewel
      body = `<path d="M${cx} 1.5 L${W - 2} ${H / 2} L${cx} ${H - 1.5} L2 ${H / 2}Z" fill="${J}" ${st}/><path d="M${cx} 1.5 L${cx} ${H - 1.5} M2 ${H / 2} L${W - 2} ${H / 2}" stroke="#fff" stroke-width=".3" opacity=".6"/>`;
  }
  const filter = glow ? `style="filter:drop-shadow(0 0 1.5px ${glow})"` : '';
  svg.innerHTML = `${defs}<g ${filter} ${eth ? 'opacity=".55"' : ''}>${body}</g>`;
  return svg;
}

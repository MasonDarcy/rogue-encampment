# Allows Campfire's port ONLY on ZeroTier adapters (run once, as Administrator).
# Usage:  powershell -ExecutionPolicy Bypass -File allow-firewall.ps1 [-Port 8443]
param([int]$Port = 8443)

$zt = Get-NetAdapter | Where-Object { $_.InterfaceDescription -like 'ZeroTier*' -or $_.Name -like 'ZeroTier*' }
if (-not $zt) { Write-Error 'No ZeroTier adapter found. Is ZeroTier installed and joined to your network?'; exit 1 }

Remove-NetFirewallRule -DisplayName 'Campfire (ZeroTier only)' -ErrorAction SilentlyContinue
New-NetFirewallRule -DisplayName 'Campfire (ZeroTier only)' -Direction Inbound -Protocol TCP -LocalPort $Port `
  -InterfaceAlias $zt.Name -Action Allow -Profile Any | Out-Null
Write-Host "Allowed TCP $Port inbound on: $($zt.Name -join ', ')"

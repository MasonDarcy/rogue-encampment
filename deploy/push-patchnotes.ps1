# Refreshes PATCH//NOTES on the Pi without a deploy or a restart: rebuilds server/patchnotes.json from the
# git histories on this PC (Campfire, C:\dev\wotlk-server, C:\dev\bg3-wow) and swaps it in on the Pi, where
# the server reloads the file when it changes. The WoW servers' publish scripts run this after each publish
# (wotlk-server\publish-update.ps1, bg3-wow\tools\publish_update.py), in the background; it never fails them.
#
#   pwsh -File C:\dev\disc-alt\deploy\push-patchnotes.ps1
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [Text.Encoding]::UTF8     # node's output (its arrow) reads right in the log
$repo = Split-Path $PSScriptRoot -Parent
$file = Join-Path $repo 'server\patchnotes.json'
$log = Join-Path $repo 'server\push-patchnotes.log'
try {
    Push-Location $repo
    try { $built = node server/src/patchnotes.js 2>&1 } finally { Pop-Location }
    if ($LASTEXITCODE) { throw "building the notes failed: $built" }
    # write beside it, then rename, so the server never reads half a file
    Get-Content -LiteralPath $file -Raw -AsByteStream |
        ssh -o BatchMode=yes -o ConnectTimeout=10 pi 'cat > ~/campfire/server/patchnotes.json.tmp && mv ~/campfire/server/patchnotes.json.tmp ~/campfire/server/patchnotes.json'
    if ($LASTEXITCODE) { throw "copying to the Pi failed (ssh exit $LASTEXITCODE)" }
    "$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss') $built" | Add-Content $log
    $built
} catch {
    "$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss') FAILED: $_" | Add-Content $log
    "PATCH//NOTES not refreshed: $_"
    exit 1
}

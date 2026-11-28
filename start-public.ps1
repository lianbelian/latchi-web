param(
  [int]$Port = 3000
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$cloudflared = Join-Path $env:TEMP 'opencode\cloudflared.exe'

if (-not (Test-Path $cloudflared)) {
  $dir = Split-Path -Parent $cloudflared
  if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Path $dir -Force | Out-Null }
  Write-Host 'Mengunduh cloudflared...'
  Invoke-WebRequest `
    -Uri 'https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe' `
    -OutFile $cloudflared -UseBasicParsing
}

$env:PORT = "$Port"
$node = Start-Process -FilePath 'node' -ArgumentList 'server/index.js' -WorkingDirectory $root -PassThru -WindowStyle Hidden

try {
  Write-Host 'Menunggu server lokal siap...'
  Start-Sleep -Seconds 2
  Write-Host 'Membuka tunnel HTTPS publik. Bagikan URL trycloudflare.com yang muncul ke HP/laptop/PC lain.'
  Write-Host 'Link pendek aktif: https://clck.ru/3XJPmz — perbarui targetnya bila URL tunnel berubah.'
  & $cloudflared tunnel --no-autoupdate --url "http://localhost:$Port"
}
finally {
  Stop-Process -Id $node.Id -ErrorAction SilentlyContinue
}

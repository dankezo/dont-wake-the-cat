$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
$env:PORT = '4173'
if (-not $env:PRESAGE_API_KEY -and -not (Test-Path -LiteralPath '.env')) {
  Write-Host "DON'T WAKE THE CAT | Presage | This window keeps the key in memory only."
  $secret = Read-Host 'Presage API key (hidden, press Enter for simulation)' -AsSecureString
  if ($secret.Length) {
    $ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secret)
    try { $env:PRESAGE_API_KEY = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr); $secret.Dispose() }
  }
}
try {
  if (Test-Path -LiteralPath '.env') { & node.exe --env-file=.env server.mjs }
  else { & node.exe server.mjs }
} finally { Remove-Item Env:PRESAGE_API_KEY -ErrorAction SilentlyContinue }

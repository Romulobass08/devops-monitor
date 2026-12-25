param([string]$OpenSsl)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$envPath = Join-Path $root '.env'
if (-not (Test-Path -LiteralPath $envPath)) {
    $template = Get-Content -Raw -LiteralPath (Join-Path $root '.env.example')
    $generator = [Security.Cryptography.RandomNumberGenerator]::Create()
    $bytes = New-Object byte[] 32
    try {
        foreach ($placeholder in '<senha-local-da-aplicacao>', '<senha-local-do-root>', '<valor-aleatorio-com-ao-menos-32-bytes>') {
            $generator.GetBytes($bytes)
            $template = $template.Replace($placeholder, [BitConverter]::ToString($bytes).Replace('-', ''))
        }
        [IO.File]::WriteAllText($envPath, $template, [Text.UTF8Encoding]::new($false))
    } finally {
        [Array]::Clear($bytes, 0, $bytes.Length)
        $generator.Dispose()
    }
}
if (-not (Test-Path -LiteralPath (Join-Path $root 'certs/mysql/ca.pem'))) {
    & "$PSScriptRoot/New-LocalMySqlTls.ps1" -OpenSsl $OpenSsl
}

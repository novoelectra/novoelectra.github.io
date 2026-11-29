# Cambia la contraseña del panel admin de Novoelectra.
# La contraseña se escribe aquí (oculta) y nunca se guarda: en script.js
# solo queda su huella cifrada (PBKDF2-SHA256), que no se puede revertir.

$ErrorActionPreference = 'Stop'
$scriptJs = Join-Path $PSScriptRoot '..\script.js'
$iterations = 200000

function Read-PlainSecret([string]$label) {
    $secure = Read-Host $label -AsSecureString
    $ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
    try { [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr) }
}

$p1 = Read-PlainSecret 'Nueva contraseña del panel admin'
if ($p1.Length -lt 8) { Write-Host 'Debe tener al menos 8 caracteres. No se cambió nada.' -ForegroundColor Red; exit 1 }
$p2 = Read-PlainSecret 'Repite la contraseña'
if ($p1 -ne $p2) { Write-Host 'No coinciden. No se cambió nada.' -ForegroundColor Red; exit 1 }

$saltBytes = New-Object byte[] 16
[Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($saltBytes)
$salt = -join ($saltBytes | ForEach-Object { $_.ToString('x2') })

$utf8 = New-Object Text.UTF8Encoding($false)
$kdf = New-Object Security.Cryptography.Rfc2898DeriveBytes($utf8.GetBytes($p1), $utf8.GetBytes($salt), $iterations, [Security.Cryptography.HashAlgorithmName]::SHA256)
$hash = -join ($kdf.GetBytes(32) | ForEach-Object { $_.ToString('x2') })
$p1 = $null; $p2 = $null

$content = [IO.File]::ReadAllText($scriptJs, $utf8)
$content = $content -replace "const ADMIN_SALT = '[^']*';", "const ADMIN_SALT = '$salt';"
$content = $content -replace "const ADMIN_HASH = '[^']*';", "const ADMIN_HASH = '$hash';"
[IO.File]::WriteAllText($scriptJs, $content, $utf8)

Write-Host 'Listo. Contraseña cambiada (solo se guardó la huella cifrada en script.js).' -ForegroundColor Green

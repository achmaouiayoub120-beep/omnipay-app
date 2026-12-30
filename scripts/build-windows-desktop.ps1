# ==============================================================================
# Build Script — Installateur Desktop Windows 11 x64 (OmniPay Zero-Trust)
# Génère : dist/win64/OmniPay-Zero-Trust-Setup-Win11-x64.exe + .sha256
# ==============================================================================
[CmdletBinding()]
param(
    [switch]$SkipFrontendBuild
)

$ErrorActionPreference = "Stop"

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$RootDir = Split-Path -Parent $ScriptDir
$DesktopSrc = Join-Path $RootDir "desktop\win64"
$FrontendDir = Join-Path $RootDir "services\frontend"
$DistFrontend = Join-Path $FrontendDir "dist"
$OutDir = Join-Path $DesktopSrc "out"
$StagingDir = Join-Path $OutDir "staging"

Write-Host "=== BUILD DESKTOP WINDOWS 11 x64 — OMNIPAY ZERO-TRUST ===" -ForegroundColor Cyan

# 1. Compilation du frontend React 18 (si demandé ou absent)
if (-not $SkipFrontendBuild -or -not (Test-Path (Join-Path $DistFrontend "index.html"))) {
    Write-Host "[1/5] Build du portail React 18 (Vite)..." -ForegroundColor Yellow
    $npmBin = if (Get-Command "npm.cmd" -ErrorAction SilentlyContinue) { "npm.cmd" } else { "npm" }
    Push-Location $FrontendDir
    try {
        if (-not (Test-Path (Join-Path $FrontendDir "node_modules"))) {
            & $npmBin ci --legacy-peer-deps
            if ($LASTEXITCODE -ne 0) { throw "Échec npm ci." }
        }
        & $npmBin run build
        if ($LASTEXITCODE -ne 0) { throw "Échec npm run build." }
    } finally {
        Pop-Location
    }
}

# 2. Localisation du compilateur C# 64-bit natif Windows
$csc = "C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
if (-not (Test-Path $csc)) {
    throw "Compilateur .NET x64 introuvable : $csc"
}

if (Test-Path $OutDir) { Remove-Item -Recurse -Force $OutDir }
New-Item -ItemType Directory -Force -Path $StagingDir | Out-Null

# 3. Vérification / copie de l'icône .ico
$icoPath = Join-Path $DesktopSrc "omnipay.ico"
if (-not (Test-Path $icoPath)) {
    throw "Icône omnipay.ico manquante dans $DesktopSrc"
}
Copy-Item $icoPath -Destination (Join-Path $StagingDir "omnipay.ico") -Force

# 4. Compilation de OmniPay-Zero-Trust.exe (x64)
Write-Host "[2/5] Compilation de OmniPay-Zero-Trust.exe (Win11 x64)..." -ForegroundColor Yellow
$appExe = Join-Path $StagingDir "OmniPay-Zero-Trust.exe"
$appCs = Join-Path $DesktopSrc "OmniPayApp.cs"
& $csc /nologo /platform:x64 /target:winexe /optimize+ `
    /win32icon:$icoPath `
    /out:$appExe `
    /reference:System.dll,System.Drawing.dll,System.Windows.Forms.dll `
    $appCs
if ($LASTEXITCODE -ne 0) { throw "Échec compilation OmniPayApp.cs" }

# 5. Empaquetage du payload (App + Icône + Frontend dist/)
Write-Host "[3/5] Empaquetage du payload applicatif..." -ForegroundColor Yellow
$distTarget = Join-Path $StagingDir "dist"
Copy-Item -Path $DistFrontend -Destination $distTarget -Recurse -Force

$payloadZip = Join-Path $OutDir "payload.zip"
Compress-Archive -Path "$StagingDir\*" -DestinationPath $payloadZip -CompressionLevel Optimal -Force

# 6. Compilation de l'installateur auto-extractible x64
Write-Host "[4/5] Compilation de OmniPay-Zero-Trust-Setup-Win11-x64.exe..." -ForegroundColor Yellow
$setupExe = Join-Path $OutDir "OmniPay-Zero-Trust-Setup-Win11-x64.exe"
$setupCs = Join-Path $DesktopSrc "OmniPaySetup.cs"
& $csc /nologo /platform:x64 /target:winexe /optimize+ `
    /win32icon:$icoPath `
    /out:$setupExe `
    /resource:"$payloadZip,payload.zip" `
    /reference:System.dll,System.Core.dll,System.Drawing.dll,System.Windows.Forms.dll,System.IO.Compression.dll,System.IO.Compression.FileSystem.dll,Microsoft.CSharp.dll `
    $setupCs
if ($LASTEXITCODE -ne 0) { throw "Échec compilation OmniPaySetup.cs" }

# 7. Empreinte SHA-256 de sécurité (Supply-Chain)
Write-Host "[5/5] Génération de l'empreinte SHA-256..." -ForegroundColor Yellow
$hash = (Get-FileHash -Path $setupExe -Algorithm SHA256).Hash.ToLowerInvariant()
$shaFile = "$setupExe.sha256"
Set-Content -Path $shaFile -Value "$hash  OmniPay-Zero-Trust-Setup-Win11-x64.exe" -Encoding ASCII

$sizeMb = [Math]::Round((Get-Item $setupExe).Length / 1MB, 2)
Write-Host "`n✔ Build Windows 11 x64 terminé avec succès :" -ForegroundColor Green
Write-Host "  • Installateur : $setupExe ($sizeMb Mo)" -ForegroundColor White
Write-Host "  • SHA-256      : $hash" -ForegroundColor White

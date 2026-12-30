# ==============================================================================
# OmniPay Zero-Trust — Assistant de Configuration & Test Telegram Bot (1-Clic)
# ==============================================================================
[CmdletBinding()]
param(
    [string]$BotToken = "",
    [string]$ChatId = "",
    [switch]$TestOnly
)

$ErrorActionPreference = "Stop"

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$RootDir = Split-Path -Parent $ScriptDir
$EnvExample = Join-Path $RootDir ".env.example"
$EnvFile = Join-Path $RootDir ".env"
$ComposeFile = Join-Path $RootDir "docker-compose.yml"

Write-Host @"

  ===========================================================================
    OMNIPAY ZERO-TRUST — CONFIGURATION DES NOTIFICATIONS TELEGRAM (ZERO-TRUST)
  ===========================================================================
"@ -ForegroundColor Cyan

if (-not (Test-Path $EnvFile) -and (Test-Path $EnvExample)) {
    Copy-Item -Path $EnvExample -Destination $EnvFile
    Write-Host "[ENV] Fichier .env initialisé depuis .env.example." -ForegroundColor Yellow
}

function Read-EnvMap {
    param([string]$Path)
    $map = @{}
    if (Test-Path $Path) {
        foreach ($line in Get-Content $Path -Encoding UTF8) {
            if ($line -match '^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=(.*)$') {
                $map[$Matches[1]] = $Matches[2].Trim()
            }
        }
    }
    return $map
}

function Set-EnvVarInFile {
    param([string]$Path, [string]$Key, [string]$Value)
    $lines = if (Test-Path $Path) { @(Get-Content $Path -Encoding UTF8) } else { @() }
    $found = $false
    $updated = foreach ($line in $lines) {
        if ($line -match "^\s*$Key\s*=") {
            $found = $true
            "$Key=$Value"
        } else {
            $line
        }
    }
    if (-not $found) {
        $updated = @($updated) + "$Key=$Value"
    }
    $utf8NoBom = New-Object System.Text.UTF8Encoding $false
    [System.IO.File]::WriteAllLines($Path, [string[]]$updated, $utf8NoBom)
}

$envMap = Read-EnvMap -Path $EnvFile

if ($TestOnly) {
    if (-not $BotToken) { $BotToken = $envMap["TELEGRAM_BOT_TOKEN"] }
    if (-not $ChatId) { $ChatId = $envMap["TELEGRAM_CHAT_ID"] }
    if ([string]::IsNullOrWhiteSpace($BotToken) -or [string]::IsNullOrWhiteSpace($ChatId)) {
        throw "TELEGRAM_BOT_TOKEN ou TELEGRAM_CHAT_ID manquant dans .env."
    }
} else {
    Write-Host "Étapes rapides sur Telegram :" -ForegroundColor White
    Write-Host "  1. Ouvrez @BotFather sur Telegram -> tapez /newbot -> copiez le Token API."
    Write-Host "  2. Ouvrez votre nouveau bot et cliquez sur Démarrer (/start)." -ForegroundColor White
    Write-Host ""

    if ([string]::IsNullOrWhiteSpace($BotToken)) {
        $existingToken = $envMap["TELEGRAM_BOT_TOKEN"]
        $hint = if ($existingToken) { " (Entrée pour conserver le token actuel)" } else { "" }
        $entered = Read-Host "Collez votre TELEGRAM_BOT_TOKEN$hint"
        $BotToken = if ([string]::IsNullOrWhiteSpace($entered)) { $existingToken } else { $entered.Trim() }
    }

    if ([string]::IsNullOrWhiteSpace($BotToken)) {
        throw "Aucun TELEGRAM_BOT_TOKEN fourni. Opération annulée."
    }

    # Validation du token via getMe
    Write-Host "`n[1/3] Vérification du bot auprès de l'API Telegram..." -ForegroundColor Yellow
    $me = Invoke-RestMethod -Uri "https://api.telegram.org/bot$BotToken/getMe" -TimeoutSec 10
    if (-not $me.ok) {
        throw "Token Telegram rejeté par api.telegram.org."
    }
    Write-Host "  ✔ Bot authentifié : @$($me.result.username) ($($me.result.first_name))" -ForegroundColor Green

    if ([string]::IsNullOrWhiteSpace($ChatId)) {
        Write-Host "`n[2/3] Recherche automatique de votre Chat ID via getUpdates..." -ForegroundColor Yellow
        $updates = Invoke-RestMethod -Uri "https://api.telegram.org/bot$BotToken/getUpdates" -TimeoutSec 10
        $lastMsg = $updates.result | Where-Object { $_.message.chat.id } | Select-Object -Last 1
        if ($lastMsg) {
            $detectedId = [string]$lastMsg.message.chat.id
            $senderName = $lastMsg.message.chat.username
            Write-Host "  ✔ Chat ID détecté automatiquement : $detectedId (@$senderName)" -ForegroundColor Green
            $manual = Read-Host "Appuyez sur Entrée pour utiliser $detectedId (ou saisissez un autre Chat ID)"
            $ChatId = if ([string]::IsNullOrWhiteSpace($manual)) { $detectedId } else { $manual.Trim() }
        } else {
            Write-Host "  ℹ Aucun message récent trouvé. Envoyez /start ou 'bonjour' à @$($me.result.username) sur Telegram, puis saisissez votre Chat ID (via @userinfobot)." -ForegroundColor DarkYellow
            $ChatId = (Read-Host "Entrez votre TELEGRAM_CHAT_ID").Trim()
        }
    }

    if ([string]::IsNullOrWhiteSpace($ChatId)) {
        throw "TELEGRAM_CHAT_ID requis pour envoyer les notifications."
    }

    Set-EnvVarInFile -Path $EnvFile -Key "TELEGRAM_ENABLED" -Value "true"
    Set-EnvVarInFile -Path $EnvFile -Key "TELEGRAM_BOT_TOKEN" -Value $BotToken
    Set-EnvVarInFile -Path $EnvFile -Key "TELEGRAM_CHAT_ID" -Value $ChatId
    Write-Host "  ✔ Identifiants sauvegardés localement dans .env (jamais commités dans Git)." -ForegroundColor Green
}

# 3. Envoi d'un message de test réel
Write-Host "`n[3/3] Envoi d'un message de test sur Telegram..." -ForegroundColor Yellow
$payload = @{
    chat_id = $ChatId
    parse_mode = "HTML"
    disable_web_page_preview = $true
    text = "🏦 <b>OmniPay Zero-Trust — Connexion Telegram Active</b>`n`n✅ Les notifications de virements (`$ USD) et alertes CI/CD Jenkins sont maintenant opérationnelles."
} | ConvertTo-Json -Depth 3

$bytes = [System.Text.Encoding]::UTF8.GetBytes($payload)
$resp = Invoke-RestMethod -Uri "https://api.telegram.org/bot$BotToken/sendMessage" -Method Post -Body $bytes -ContentType "application/json; charset=utf-8" -TimeoutSec 10
if ($resp.ok) {
    Write-Host "  ✔ Message de test livré avec succès sur Telegram (message_id=$($resp.result.message_id)) !" -ForegroundColor Green
} else {
    Write-Host "  ⚠ Échec lors de l'envoi du test Telegram." -ForegroundColor Red
}

# 4. Rechargement du conteneur notification-service si Docker est actif
$dockerCmd = Get-Command "docker" -ErrorAction SilentlyContinue
if ($dockerCmd) {
    & docker info 2>&1 | Out-Null
    if ($LASTEXITCODE -eq 0) {
        $runningNotif = & docker ps --filter "name=^omnipay-notification$" --filter "status=running" --format "{{.Names}}" 2>$null
        if ($runningNotif -eq "omnipay-notification") {
            Write-Host "`n[DOCKER] Rechargement de omnipay-notification avec la nouvelle configuration .env..." -ForegroundColor Yellow
            Push-Location $RootDir
            try {
                & docker compose -f $ComposeFile up -d --no-deps notification-service
            } finally {
                Pop-Location
            }
            Write-Host "  ✔ omnipay-notification mis à jour et actif." -ForegroundColor Green
        }
    }
}

Write-Host "`nTerminé ! Vous pouvez maintenant tester un virement ou cliquer sur « Tester Alerte Telegram » dans le Mode Jury (Ctrl+Shift+J)." -ForegroundColor Cyan

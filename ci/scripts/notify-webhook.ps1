# ==============================================================================
# OmniPay Zero-Trust — Notification CI/CD Telegram & Webhook (PowerShell)
# Rôle P1 : Chef Technique & Pipeline CI/CD
# ==============================================================================
[CmdletBinding()]
param(
    [ValidateSet("SUCCESS", "FAILURE", "UNSTABLE", "ABORTED", "UNKNOWN")]
    [string]$BuildStatus = "SUCCESS",
    [string]$BuildNumber = $(if ($env:BUILD_NUMBER) { $env:BUILD_NUMBER } else { "local" }),
    [string]$Branch = $(if ($env:GIT_BRANCH) { $env:GIT_BRANCH } else { "main" }),
    [string]$Commit = $(if ($env:GIT_COMMIT) { $env:GIT_COMMIT } else { "HEAD" }),
    [string]$WebhookUrl = $env:WEBHOOK_URL,
    [string]$TelegramBotToken = $env:TELEGRAM_BOT_TOKEN,
    [string]$TelegramChatId = $env:TELEGRAM_CHAT_ID
)

$ErrorActionPreference = "Stop"

switch ($BuildStatus) {
    "SUCCESS"  { $emoji = "✅"; $title = "Pipeline OmniPay RÉUSSI"; $color = 3066993 }
    "FAILURE"  { $emoji = "❌"; $title = "Pipeline OmniPay EN ÉCHEC"; $color = 15158332 }
    "UNSTABLE" { $emoji = "⚠️"; $title = "Pipeline OmniPay INSTABLE"; $color = 16776960 }
    default    { $emoji = "🔵"; $title = "Pipeline OmniPay — $BuildStatus"; $color = 10197915 }
}

if ([string]::IsNullOrWhiteSpace($WebhookUrl) -and ([string]::IsNullOrWhiteSpace($TelegramBotToken) -or [string]::IsNullOrWhiteSpace($TelegramChatId))) {
    Write-Host "[WARN] Ni WEBHOOK_URL ni TELEGRAM_BOT_TOKEN/TELEGRAM_CHAT_ID définis — mode simulation locale." -ForegroundColor Yellow
    exit 0
}

if (-not [string]::IsNullOrWhiteSpace($TelegramBotToken) -and -not [string]::IsNullOrWhiteSpace($TelegramChatId)) {
    $shortCommit = if ($Commit.Length -gt 7) { $Commit.Substring(0, 7) } else { $Commit }
    $tgPayload = @{
        chat_id = $TelegramChatId
        parse_mode = "HTML"
        disable_web_page_preview = $true
        text = "$emoji <b>$title</b>`n<b>Build :</b> #$BuildNumber`n<b>Branche :</b> <code>$Branch</code>`n<b>Commit :</b> <code>$shortCommit</code>"
    } | ConvertTo-Json -Depth 3

    try {
        $bytes = [System.Text.Encoding]::UTF8.GetBytes($tgPayload)
        Invoke-RestMethod -Uri "https://api.telegram.org/bot$TelegramBotToken/sendMessage" -Method Post -Body $bytes -ContentType "application/json; charset=utf-8" -TimeoutSec 10 | Out-Null
        Write-Host "[SUCCÈS] Notification Telegram CI/CD envoyée." -ForegroundColor Green
    } catch {
        Write-Host "[WARN] Échec notification Telegram : $($_.Exception.Message)" -ForegroundColor Yellow
    }
}

if (-not [string]::IsNullOrWhiteSpace($WebhookUrl)) {
    $whPayload = @{
        embeds = @(@{
            title = "$emoji $title"
            color = $color
            fields = @(
                @{ name = "Build"; value = "#$BuildNumber"; inline = $true },
                @{ name = "Branche"; value = $Branch; inline = $true },
                @{ name = "Commit"; value = $Commit; inline = $true }
            )
        })
    } | ConvertTo-Json -Depth 5

    try {
        Invoke-RestMethod -Uri $WebhookUrl -Method Post -Body $whPayload -ContentType "application/json; charset=utf-8" -TimeoutSec 10 | Out-Null
        Write-Host "[SUCCÈS] Notification Webhook envoyée." -ForegroundColor Green
    } catch {
        Write-Host "[WARN] Échec notification Webhook : $($_.Exception.Message)" -ForegroundColor Yellow
    }
}

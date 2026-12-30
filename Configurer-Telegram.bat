@echo off
chcp 65001 >nul
title OmniPay Zero-Trust — Configuration Telegram (1-Clic)
cd /d "%~dp0"

powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\setup-telegram.ps1"
set "ERR=%ERRORLEVEL%"

echo.
pause
exit /b %ERR%

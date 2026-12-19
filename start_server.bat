@echo off
title CrazyCoding Quiz Portal Server - By Mr. Ankush
color 0A
cls
echo ================================================================
echo   CrazyCoding Quiz Portal - By Mr. Ankush (Asst. Prof, CSE)
echo   Live Permanent JSON Database Server
echo ================================================================
echo.
echo Checking Node.js...
if exist "C:\Program Files\nodejs\node.exe" set "PATH=C:\Program Files\nodejs;%PATH%"
where node >nul 2>&1
if errorlevel 1 (
  echo.
  echo [ERROR] Node.js is not installed on this PC!
  echo Please install Node.js LTS from: https://nodejs.org/
  echo Install karne ke baad is file ko dubara double-click karein.
  echo.
  pause
  exit /b 1
)
if not exist "node_modules\whatsapp-web.js" (
  echo Installing required packages ^(first time only^)...
  set "PUPPETEER_SKIP_DOWNLOAD=true"
  call npm install
)
if not exist "node_modules\qrcode" (
  echo Installing required packages ^(first time only^)...
  set "PUPPETEER_SKIP_DOWNLOAD=true"
  call npm install
)
echo Starting WhatsApp QR Server on http://localhost:3000 ...
start "" "http://localhost:3000"
node server.js
pause

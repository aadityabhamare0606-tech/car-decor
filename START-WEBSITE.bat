@echo off
title Car studio website
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Opening the demo version instead.
  echo For real bookings, install Node.js LTS from https://nodejs.org and run this file again.
  start "" "public\index.html"
  pause
  exit /b
)
start "" /min cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:3000"
node server.js
pause

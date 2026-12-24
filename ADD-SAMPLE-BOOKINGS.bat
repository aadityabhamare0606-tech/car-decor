@echo off
title Add sample bookings
cd /d "%~dp0"
node add-samples.js
echo.
echo Now close the website window and start it again (START-ALL.bat).
pause

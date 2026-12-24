@echo off
title Remove sample bookings
cd /d "%~dp0"
node add-samples.js remove
echo.
echo Now close the website window and start it again (START-ALL.bat).
pause

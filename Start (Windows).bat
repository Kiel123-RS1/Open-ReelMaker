@echo off
rem Double-click to open Open-ReelMaker on Windows.
cd /d "%~dp0"
where node >nul 2>nul || (echo Node is missing. Get the LTS version from https://nodejs.org, install it, then open this again. & pause & exit /b 1)
if not exist node_modules (echo First start: fetching what it needs. & call npm install --no-fund --no-audit || (pause & exit /b 1))
node bin\open-reelmaker.js
pause

@echo off
echo ====================================================
echo Starting GUESS LEVEL - Server and Web Client
echo ====================================================
echo.

start "GUESS LEVEL - Backend (Port 3001)" cmd /k "cd /d %~dp0server && npm run dev"
start "GUESS LEVEL - Web Client (Port 5173)" cmd /k "cd /d %~dp0web && npm run dev"

echo Backend starting on: http://localhost:3001/health
echo Web App starting on: http://localhost:5173
echo.
echo Check the newly opened terminal windows for build/startup logs.

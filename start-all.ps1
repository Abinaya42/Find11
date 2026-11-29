# Launch Guess Level Servers in separate PowerShell windows
$root = $PSScriptRoot
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\server'; Write-Host 'Starting Server...' -ForegroundColor Green; npm run dev"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\web'; Write-Host 'Starting Web App...' -ForegroundColor Yellow; npm run dev"

Write-Host "==========================================" -ForegroundColor Cyan
Write-Host " GUESS LEVEL Launched Successfully!       " -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host " Backend: http://localhost:3001/health" -ForegroundColor White
Write-Host " Web App: http://localhost:5173" -ForegroundColor White
Write-Host "==========================================" -ForegroundColor Cyan

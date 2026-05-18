# Document Intelligence — Launch Script
# Run from project root: .\start.ps1

$ROOT = Split-Path -Parent $MyInvocation.MyCommand.Path
$NODE = "C:\Program Files\nodejs"

if ($env:PATH -notlike "*$NODE*") {
    $env:PATH = "$NODE;$env:PATH"
}

# Create data dirs
foreach ($dir in @("uploads", "chroma_db")) {
    if (-not (Test-Path "$ROOT\$dir")) {
        New-Item -ItemType Directory -Path "$ROOT\$dir" | Out-Null
    }
}

# Check venv
if (-not (Test-Path "$ROOT\.venv\Scripts\uvicorn.exe")) {
    Write-Host "Virtual environment not found. Run setup first:" -ForegroundColor Red
    Write-Host "  python -m venv .venv" -ForegroundColor Yellow
    Write-Host "  .\.venv\Scripts\Activate.ps1" -ForegroundColor Yellow
    Write-Host "  pip install -r requirements.txt --prefer-binary" -ForegroundColor Yellow
    exit 1
}

Write-Host ""
Write-Host "Starting Document Intelligence..." -ForegroundColor Cyan
Write-Host ""

# Backend
Start-Process powershell -ArgumentList @(
    "-NoExit", "-Command",
    "cd '$ROOT'; .\.venv\Scripts\Activate.ps1; uvicorn backend.app.main:app --reload --reload-dir backend --port 8000"
)

Start-Sleep -Seconds 3

# Frontend
Start-Process powershell -ArgumentList @(
    "-NoExit", "-Command",
    "`$env:PATH = '$NODE;' + `$env:PATH; cd '$ROOT\frontend'; npm run dev"
)

Write-Host "Backend:  http://localhost:8000" -ForegroundColor Green
Write-Host "Frontend: http://localhost:3000" -ForegroundColor Green
Write-Host "API Docs: http://localhost:8000/docs" -ForegroundColor Green
Write-Host ""

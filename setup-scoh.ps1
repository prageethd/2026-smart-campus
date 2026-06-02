# SCOH Environment Setup Script
# This script installs all backend and frontend dependencies for newly fetched repos.

Write-Host "Initializing Team Environment (SCOH)..." -ForegroundColor Cyan

# 1. Doctor Checks
Write-Host "Running Doctor Checks..." -ForegroundColor Yellow

try {
    $javaCheck = java -version 2>&1
    Write-Host "   - Java: OK" -ForegroundColor Green
} catch {
    Write-Host "   - Java: NOT FOUND (Please install JDK 17+)" -ForegroundColor Red
}

try {
    $nodeCheck = node -v 2>&1
    Write-Host "   - Node.js: OK" -ForegroundColor Green
} catch {
    Write-Host "   - Node.js: NOT FOUND (Please install Node.js 18+)" -ForegroundColor Red
}

# 2. Install Backend Dependencies
Write-Host "Installing Backend Dependencies (Maven)..." -ForegroundColor Green
try {
    .\mvnw clean compile "-DskipTests"
    Write-Host "Backend Compiled and Mappers Generated." -ForegroundColor Green
} catch {
    Write-Host "Backend Compilation Failed." -ForegroundColor Red
}

# 3. Install Frontend Dependencies
Write-Host "Installing Frontend Dependencies (npm)..." -ForegroundColor Blue
Set-Location ".\frontend"
try {
    npm install
    Write-Host "Frontend Node Modules Installed." -ForegroundColor Green
} catch {
    Write-Host "Frontend NPM Install Failed." -ForegroundColor Red
}
Set-Location ".."

Write-Host "Setup Complete. You can now run the system components in separate terminals:" -ForegroundColor Cyan
Write-Host "   - Backend: .\mvnw.cmd spring-boot:run" -ForegroundColor Green
Write-Host "   - Frontend: cd frontend; npm run dev" -ForegroundColor Blue

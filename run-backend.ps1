# Kill any process on port 8081 then start the backend
$conn = Get-NetTCPConnection -LocalPort 8081 -ErrorAction SilentlyContinue
if ($conn) {
    Write-Host "Killing process on port 8081 (PID: $($conn.OwningProcess))..." -ForegroundColor Yellow
    Stop-Process -Id $conn.OwningProcess -Force -ErrorAction SilentlyContinue
    Start-Sleep -Seconds 2
}
Write-Host "Starting backend..." -ForegroundColor Green
./mvnw.cmd clean spring-boot:run

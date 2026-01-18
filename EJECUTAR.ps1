
# SIG-BILLAR ENTERPRISE | SCRIPT DE ARRANQUE NATIVO PS
Clear-Host
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "   SIG-BILLAR | CONTROL DE GESTION INDUSTRIAL" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host ""

# Verificación de dependencias
if (!(Test-Path "node_modules")) {
    Write-Host "[!] node_modules no detectado. Instalando dependencias..." -ForegroundColor Yellow
    npm install
}

Write-Host "[+] Iniciando Nucleo Bridge..." -ForegroundColor Green
Write-Host "[+] El sistema se abrira en su navegador en 3 segundos..." -ForegroundColor Green

# Abrir el navegador en segundo plano
Start-Sleep -Seconds 3
Start-Process "http://localhost:3010"

# Iniciar servidor
node server.js

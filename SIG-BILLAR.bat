
@echo off
title SIG-BILLAR ENTERPRISE | NUCLEO ACTIVO
color 0A
echo ==========================================================
echo   SIG-BILLAR | CONTROL DE GESTION INDUSTRIAL
echo ==========================================================
echo.
echo [+] Verificando integridad de archivos...
if not exist node_modules (
    echo [!] Dependencias no detectadas. Ejecutando reparacion automatica...
    call npm install
)

echo [+] Iniciando Bridge SQL Server...
echo [+] Servidor activo en: http://localhost:3010
echo.
echo [INFO] No cierre esta ventana mientras use el sistema.
echo.

:: Abre el navegador predeterminado en la URL del sistema
start http://localhost:3010

:: Inicia el proceso del servidor
npm start

if %errorlevel% neq 0 (
    echo.
    echo [ERROR] El servidor se detuvo inesperadamente.
    echo Verifique que el puerto 3010 no este ocupado.
    pause
)

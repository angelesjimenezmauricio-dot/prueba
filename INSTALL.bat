
@echo off
title INSTALADOR SIG-BILLAR ENTERPRISE
color 0B
echo ==========================================================
echo   SISTEMA DE GESTION INTEGRAL PARA BILLARES (SIG-BILLAR)
echo   INSTALADOR DE DEPENDENCIAS INDUSTRIALES v1.1
echo ==========================================================
echo.
echo [1/3] Verificando entorno de ejecucion...
node -v >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js no esta instalado. 
    echo Por favor, descargue e instale Node.js desde: https://nodejs.org/
    pause
    exit
)
echo [+] Node.js detectado correctamente.
echo.
echo [2/3] Descargando Modulos de Nucleo (Kernel)...
echo (Esto puede tardar unos minutos dependiendo de su conexion)
call npm install
if %errorlevel% neq 0 (
    echo [ERROR] Fallo en la descarga de dependencias. Verifique su conexion a internet.
    pause
    exit
)
echo [+] Dependencias instaladas.
echo.
echo [3/3] Preparando Entorno SQL Bridge...
if not exist "dist" mkdir dist
echo.
echo ==========================================================
echo   INSTALACION COMPLETADA EXITOSAMENTE
echo   Use 'SIG-BILLAR_PRO.bat' para iniciar el sistema.
echo ==========================================================
pause

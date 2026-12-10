@echo off
chcp 65001 >nul
title Zentra Home - Instalacion del back-end
cd /d "%~dp0"

set "DB_NAME=zentra_home"
set "SQL=%~dp0database\zentra_home.sql"
set "PATH=C:\xampp\mysql\bin;%PATH%"

echo ===== ZENTRA HOME - Instalacion del back-end =====
echo.

echo [1/5] Preparando la base de datos %DB_NAME%...
if not exist "C:\xampp\mysql\bin\mysql.exe" (
  echo No se encontro XAMPP en C:\xampp. Instala XAMPP o importa database\zentra_home.sql en phpMyAdmin y vuelve a ejecutar este archivo.
  pause
  exit /b 1
)
if not exist "%SQL%" (
  echo No encuentro database\zentra_home.sql. Esa es tu base de datos de respaldo.
  pause
  exit /b 1
)
mysql -u root -e "CREATE DATABASE IF NOT EXISTS %DB_NAME% CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
if errorlevel 1 (
  echo No pude conectar a MySQL. Enciende MySQL en el panel de XAMPP y vuelve a ejecutar este archivo.
  pause
  exit /b 1
)

if not exist .env copy .env.example .env >nul
echo [2/5] Instalando librerias con Composer...
call composer install --no-interaction

echo [3/5] Revisando la clave de la aplicacion...
findstr /b /c:"APP_KEY=base64:" .env >nul 2>nul
if errorlevel 1 call php artisan key:generate --force

echo [4/5] Cargando la base de datos...
set "TABLAS=0"
for /f "usebackq" %%T in (`mysql -u root -N -s -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='%DB_NAME%'"`) do set "TABLAS=%%T"

set "IMPORTAR=0"
if "%TABLAS%"=="0" set "IMPORTAR=1"

if /i "%~1"=="reset" (
  echo.
  echo ATENCION: esto BORRA la base %DB_NAME% actual y vuelve a cargar el respaldo database\zentra_home.sql.
  set /p "OK=Escribe SI para continuar: "
  if /i not "%OK%"=="SI" (
    echo Cancelado. No se toco nada.
    pause
    exit /b 0
  )
  mysql -u root -e "DROP DATABASE %DB_NAME%; CREATE DATABASE %DB_NAME% CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
  set "IMPORTAR=1"
)

if "%IMPORTAR%"=="1" (
  mysql -u root --default-character-set=utf8mb4 %DB_NAME% < "%SQL%"
  if errorlevel 1 (
    echo Fallo la importacion del respaldo.
    pause
    exit /b 1
  )
  echo Base de datos cargada desde database\zentra_home.sql
) else (
  echo La base ya tiene datos: NO se toca. Solo se aplican migraciones nuevas, si las hay.
  call php artisan migrate --force
)

echo [5/5] Iniciando el servidor en http://127.0.0.1:8000
call php artisan serve

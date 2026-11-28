@echo off
setlocal
chcp 65001 >nul
echo Astah UML 11 - Mau mac dinh cho du an moi
echo Luu va dong Astah truoc khi doi mau.
echo [1] Custom IT4490
echo [2] Eggshell
echo [0] Thoat
choice /c 120 /n /m "Chon 1, 2 hoac 0: "
if errorlevel 3 exit /b
if errorlevel 2 (
  node "%~dp0palette.mjs" eggshell
) else if errorlevel 1 (
  node "%~dp0palette.mjs" custom
)
pause

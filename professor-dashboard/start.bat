@echo off
echo Setting up Professor Submissions Dashboard...
echo.

REM Check if node is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo Node.js is not installed. Please install Node.js first.
    echo Download from: https://nodejs.org/
    pause
    exit /b 1
)

echo Node.js detected
node --version
echo.

REM Install dependencies
echo Installing dependencies...
call npm install

if %ERRORLEVEL% EQU 0 (
    echo.
    echo Installation complete!
    echo.
    echo Starting development server...
    echo.
    call npm run dev
) else (
    echo.
    echo Installation failed. Please check the errors above.
    pause
    exit /b 1
)

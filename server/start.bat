@echo off

echo 🚀 Starting SynapsLogic Analytics Server...

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js is not installed. Please install Node.js 18+ and try again.
    pause
    exit /b 1
)

REM Navigate to server directory
cd /d "%~dp0"

REM Install dependencies if node_modules doesn't exist
if not exist "node_modules" (
    echo 📦 Installing server dependencies...
    npm install
)

REM Create data directory if it doesn't exist
if not exist "data" (
    echo 📁 Creating data directory...
    mkdir data
)

REM Start the server
echo 🌍 Starting server on port 3001...
echo 📊 Analytics API will be available at http://localhost:3001/api
echo 🔍 IP Collection: ENABLED
echo 📍 Geolocation: ENABLED
echo.
echo Press Ctrl+C to stop the server
echo.

npm start
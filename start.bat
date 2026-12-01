@echo off
cd /d "%~dp0"
echo Starting AlgoLens DSA Visualizer on http://localhost:3000 ...
start "" "http://localhost:3000"
node server.js
if %ERRORLEVEL% NEQ 0 (
    echo Node.js not found in system path, falling back to Python...
    python -m http.server 3000
)
pause

@echo off
title Draftroom AI Studio - Windows Launcher
cls
echo =====================================================================
echo           DRAFTROOM -- AI WRITING ^& TEXT STUDIO
echo                A clearer space for better writing
echo =====================================================================
echo.

:: Check for .env file
if not exist ".env" (
    echo [WARNING] No .env file detected in the project root!
    echo Creating .env from .env.example...
    copy .env.example .env
    echo.
    echo [IMPORTANT] Please open .env and insert your GEMINI_API_KEY from Google AI Studio.
    echo.
)

:: Verify virtual environment
if not exist "venv\Scripts\python.exe" (
    echo [ERROR] Virtual environment 'venv' not found!
    echo Please run the following command to set up the Python environment:
    echo     py -m venv venv
    echo     .\venv\Scripts\python.exe -m pip install -r backend\requirements.txt
    pause
    exit /b 1
)

:: Verify frontend node_modules
if not exist "frontend\node_modules" (
    echo [INFO] Installing frontend dependencies...
    call npm --prefix frontend install
)

echo Starting Draftroom Backend on http://127.0.0.1:8000 ...
start "Draftroom Backend (FastAPI)" cmd /k ".\venv\Scripts\python.exe -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload"

echo Starting Draftroom Frontend on http://localhost:5173 ...
start "Draftroom Frontend (Vite)" cmd /k "npm --prefix frontend run dev"

echo.
echo =====================================================================
echo Draftroom AI Studio is launching!
echo Backend API Docs: http://127.0.0.1:8000/docs
echo Web Studio UI:    http://localhost:5173
echo =====================================================================
echo.
pause

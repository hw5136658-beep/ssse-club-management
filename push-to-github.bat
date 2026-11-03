@echo off
title Push CampusPulse to GitHub for Render Deployment
echo ===================================================================
echo   CampusPulse - Sri Siddhartha School of Engineering
echo   Automatic GitHub Uploader for 24/7 Render Cloud Deployment
echo ===================================================================
echo.
echo Make sure you have created an empty repository on https://github.com/new
echo.
set /p REPO_URL="Paste your GitHub repository URL (e.g. https://github.com/YourUsername/ssse-clubs.git): "

if "%REPO_URL%"=="" (
    echo.
    echo [ERROR] No URL provided. Please run again and paste your GitHub repository URL.
    echo.
    pause
    exit /b 1
)

echo.
echo [1/3] Setting branch to main...
git branch -M main

echo [2/3] Connecting to %REPO_URL%...
git remote remove origin >nul 2>&1
git remote add origin %REPO_URL%

echo [3/3] Uploading all project files to GitHub...
git push -u origin main

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ===================================================================
    echo  SUCCESS! Your project is now on GitHub!
    echo ===================================================================
    echo.
    echo Next Step:
    echo 1. Open https://dashboard.render.com
    echo 2. Click "New +" then "Web Service"
    echo 3. Select your repository and click "Deploy Web Service"
    echo.
    echo Your permanent 24/7 URL will be live at: https://campuspulse-ssse.onrender.com
    echo ===================================================================
) else (
    echo.
    echo [NOTE] If GitHub asked for a password, use a GitHub Personal Access Token (PAT)
    echo        or sign in with your GitHub credentials.
)

echo.
pause

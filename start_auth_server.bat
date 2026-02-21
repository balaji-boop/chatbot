@echo off
echo Starting Authentication Server...
echo.
echo Make sure you have installed the required packages:
echo pip install -r requirements_auth.txt
echo.
echo Starting server on http://localhost:5002
echo.
cd /d %~dp0
python auth_api.py
pause

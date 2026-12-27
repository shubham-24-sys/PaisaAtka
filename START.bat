@echo off
cd /d "%~dp0"
where node >nul 2>&1 || (echo Node.js nahi mila. nodejs.org se install karo. & pause & exit /b)
if not exist server.js (echo START.bat ko paisaatka folder ke andar rakho, server.js ke saath. & pause & exit /b)
findstr /x /c:"key.txt" .gitignore >nul 2>&1 || (echo.>>.gitignore & echo key.txt>>.gitignore)
set "GROQ_URL="
set "GROQ_MODEL=openai/gpt-oss-120b"
set "GROQ_VISION_MODEL=qwen/qwen3.8-27b"
set "GROQ_API_KEY="
if exist key.txt goto readkey
set /p "GROQ_API_KEY=Nayi Groq key paste karke Enter dabao (bina AI chalane ke liye sirf Enter): "
if not defined GROQ_API_KEY goto run
>key.txt echo %GROQ_API_KEY%
goto run
:readkey
set /p GROQ_API_KEY=<key.txt
:run
for /f "tokens=5" %%a in ('netstat -ano ^| findstr /r /c:":3000 .*LISTENING"') do taskkill /F /PID %%a >nul 2>&1
start "" /min cmd /c "timeout /t 3 >nul & start http://localhost:3000"
echo Yeh window khuli rakho. Band karne ke liye window band kar do.
node server.js
pause

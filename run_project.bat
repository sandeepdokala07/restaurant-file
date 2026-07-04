@echo off
title Job Match AI - Service Launcher
echo ===================================================
echo   AI-Powered Job Matching Platform Setup & Launch
echo ===================================================
echo.

:: Setup Environment Variables
set "JAVA_HOME=C:\Program Files\Java\jdk-9.0.4"
set "PATH=C:\Program Files\Java\jdk-9.0.4\bin;%PATH%"

:: Confirm Java
java -version
if %ERRORLEVEL% neq 0 (
    echo [ERROR] JDK 9.0.4 not detected at %JAVA_HOME%
    pause
    exit /b 1
)

:: Confirm Local Maven
set "MVN_BIN=c:\Users\sande\OneDrive\Documents\project for github\.maven\apache-maven-3.8.8\bin\mvn"
if not exist "%MVN_BIN%" (
    echo [ERROR] Local Maven not found at %MVN_BIN%. Please re-run setup.
    pause
    exit /b 1
)

echo.
echo [1/3] Starting Python FastAPI AI Layer on http://localhost:8000...
start "FastAPI AI Layer" cmd /k "cd ai_layer && .\venv\Scripts\python -m uvicorn main:app --host 127.0.0.1 --port 8000"

echo.
echo [2/3] Building & Starting Java Spring Boot Backend on http://localhost:8080...
start "Spring Boot Backend" cmd /k "cd backend && set \"JAVA_HOME=C:\Program Files\Java\jdk-9.0.4\" && set \"PATH=C:\Program Files\Java\jdk-9.0.4\bin;%%PATH%%\" && \"..\\.maven\apache-maven-3.8.8\bin\mvn\" spring-boot:run"

echo.
echo [3/3] Starting Vite React Frontend on http://localhost:5173...
start "React Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo ===================================================
echo   All services have been launched!
echo.
echo   - React Client: http://localhost:5173
echo   - Spring Boot Backend: http://localhost:8080
echo   - FastAPI AI Layer: http://localhost:8000
echo   - H2 SQL Console: http://localhost:8080/h2-console
echo                     (JDBC URL: jdbc:h2:file:./data/jobmatchdb)
echo                     (Username: sa, Password: [blank])
echo ===================================================
echo.
echo Keep this window open or press any key to close this launcher.
pause

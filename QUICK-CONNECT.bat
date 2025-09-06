@echo off
echo ========================================
echo   Ultimate MCP Server - Quick Connect
echo ========================================
echo.
echo Server IP: 192.168.0.194
echo Port: 8888
echo.
echo Testing server accessibility...
curl -s http://192.168.0.194:8888/health >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Server is accessible!
    echo.
    echo Web Interface: http://192.168.0.194:8888
    echo.
    choice /c YN /m "Open web interface now"
    if errorlevel 2 goto end
    if errorlevel 1 start http://192.168.0.194:8888
) else (
    echo ❌ Server not accessible
    echo.
    echo Troubleshooting:
    echo 1. Check if server is running: http://localhost:8888
    echo 2. Add firewall rule: netsh advfirewall firewall add rule name="Ultimate MCP Server" dir=in action=allow protocol=TCP localport=8888
    echo 3. Verify network connectivity
)
:end
pause
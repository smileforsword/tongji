@echo off
echo 正在检查并关闭占用3000端口的进程...
echo.

REM 查找占用3000端口的进程
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3000 ^| findstr LISTENING') do (
    echo 找到进程 PID: %%a
    echo 正在结束进程...
    taskkill /F /PID %%a
    echo.
)

echo 等待端口释放...
timeout /t 2 /nobreak >nul

echo.
echo 验证端口状态...
netstat -ano | findstr :3000

echo.
echo 如果上面没有输出，说明端口已释放，可以重新启动服务。
pause

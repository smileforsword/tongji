@echo off
chcp 65001 >nul
echo ========================================
echo IP统计系统 - 前端服务启动脚本
echo ========================================
echo.

REM 检查并关闭占用5173端口的进程
echo [步骤 1/2] 检查5173端口占用情况...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :5173 ^| findstr LISTENING') do (
    echo ⚠ 发现端口被进程 %%a 占用，正在关闭...
    taskkill /F /PID %%a >nul 2>&1
    timeout /t 2 /nobreak >nul
)
echo ✓ 端口检查完成
echo.

echo [步骤 2/2] 启动前端开发服务器...
echo.
echo ========================================
echo 前端服务正在启动...
echo 访问地址: http://localhost:5173
echo 按 Ctrl+C 可停止服务
echo ========================================
echo.

cd client
npm run dev

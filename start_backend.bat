@echo off
chcp 65001 >nul
echo ========================================
echo IP统计系统 - 后端服务启动脚本
echo ========================================
echo.

REM 检查并关闭占用3000端口的进程
echo [步骤 1/3] 检查3000端口占用情况...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3000 ^| findstr LISTENING') do (
    echo ⚠ 发现端口被进程 %%a 占用，正在关闭...
    taskkill /F /PID %%a >nul 2>&1
    timeout /t 2 /nobreak >nul
)
echo ✓ 端口检查完成
echo.

REM 检查PostgreSQL连接
echo [步骤 2/3] 检查数据库连接...
echo 请确保PostgreSQL和Redis已启动
echo.

REM 启动后端服务
echo [步骤 3/3] 启动后端服务...
echo.
echo ========================================
echo 后端服务正在启动...
echo 按 Ctrl+C 可停止服务
echo ========================================
echo.

npm run dev

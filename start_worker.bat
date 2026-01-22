@echo off
chcp 65001 >nul
echo ========================================
echo IP统计系统 - Worker进程启动脚本
echo ========================================
echo.

echo [步骤 1/2] 检查Redis连接...
echo 请确保Redis服务已启动
echo.

echo [步骤 2/2] 启动Worker进程...
echo.
echo ========================================
echo Worker进程正在启动...
echo 按 Ctrl+C 可停止服务
echo ========================================
echo.

npm run worker

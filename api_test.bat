@echo off
chcp 65001 >nul
echo ========================================
echo IP统计系统 - 一键API测试脚本
echo ========================================
echo.

echo 请确保后端服务已启动 (http://localhost:3000)
echo.
pause

echo.
echo ========================================
echo 开始API测试...
echo ========================================
echo.

REM 测试1: 健康检查
echo [测试 1/8] 健康检查
curl -s http://localhost:3000/health
echo.
echo.

REM 测试2: 管理员登录
echo [测试 2/8] 管理员登录
curl -s -X POST http://localhost:3000/api/auth/admin/login -H "Content-Type: application/json" -d "{\"username\":\"admin\",\"password\":\"admin123\"}" > temp_admin_token.json
type temp_admin_token.json
echo.
echo.

REM 提取token（Windows批处理简化版）
echo [测试 3/8] 用户注册
curl -s -X POST http://localhost:3000/api/auth/register -H "Content-Type: application/json" -d "{\"username\":\"testuser\",\"password\":\"test123\",\"email\":\"test@example.com\"}"
echo.
echo.

echo [测试 4/8] 查询所有用户（需要管理员登录后手动测试）
echo 请复制上面的管理员token，然后运行:
echo curl -X GET http://localhost:3000/api/admin/users -H "Authorization: Bearer YOUR_TOKEN"
echo.
echo.

echo [测试 5/8] 审批用户（需要管理员token）
echo 示例命令:
echo curl -X POST http://localhost:3000/api/admin/users/2/approve -H "Content-Type: application/json" -H "Authorization: Bearer YOUR_TOKEN" -d "{\"approved\":true}"
echo.
echo.

echo [测试 6/8] 用户登录
curl -s -X POST http://localhost:3000/api/auth/login -H "Content-Type: application/json" -d "{\"username\":\"testuser\",\"password\":\"test123\"}"
echo.
echo.

echo [测试 7/8] 创建站点（需要用户token）
echo 示例命令:
echo curl -X POST http://localhost:3000/api/sites -H "Content-Type: application/json" -H "Authorization: Bearer YOUR_USER_TOKEN" -d "{\"name\":\"测试站点\",\"url\":\"https://test.example.com\"}"
echo.
echo.

echo [测试 8/8] 获取站点统计（需要用户token）
echo 示例命令:
echo curl -X GET http://localhost:3000/api/stats/1/overview -H "Authorization: Bearer YOUR_USER_TOKEN"
echo.
echo.

echo ========================================
echo 基础测试完成！
echo ========================================
echo.
echo 完整测试步骤请参考: TEST_GUIDE.md
echo 测试报告查看: TEST_REPORT.md
echo 快速启动指南: QUICKSTART.md
echo.

del temp_admin_token.json 2>nul

pause

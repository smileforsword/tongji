@echo off
echo ========================================
echo IP统计系统 - 代码验证测试
echo ========================================
echo.

echo [1/6] 检查Node.js版本...
node --version
echo.

echo [2/6] 验证后端文件语法...
node --check server.js && echo ✓ server.js OK || echo ✗ server.js ERROR
node --check routes/auth.js && echo ✓ auth.js OK || echo ✗ auth.js ERROR
node --check routes/sites.js && echo ✓ sites.js OK || echo ✗ sites.js ERROR
node --check routes/stats.js && echo ✓ stats.js OK || echo ✗ stats.js ERROR
node --check routes/admin.js && echo ✓ admin.js OK || echo ✗ admin.js ERROR
node --check middleware/auth.js && echo ✓ middleware/auth.js OK || echo ✗ middleware/auth.js ERROR
node --check middleware/ipTracker.js && echo ✓ middleware/ipTracker.js OK || echo ✗ middleware/ipTracker.js ERROR
node --check config/database.js && echo ✓ config/database.js OK || echo ✓ config/database.js ERROR
node --check config/redis.js && echo ✓ config/redis.js OK || echo ✗ config/redis.js ERROR
node --check workers/ipLogWriter.js && echo ✓ ipLogWriter.js OK || echo ✗ ipLogWriter.js ERROR
node --check workers/statsAggregator.js && echo ✓ statsAggregator.js OK || echo ✗ statsAggregator.js ERROR
node --check utils/geoip.js && echo ✓ geoip.js OK || echo ✗ geoip.js ERROR
echo.

echo [3/6] 验证前端文件...
cd client
node --check src/main.js && echo ✓ main.js OK || echo ✗ main.js ERROR
cd ..
echo.

echo [4/6] 检查后端依赖...
npm list --depth=0 | findstr "bcrypt express pg redis"
echo.

echo [5/6] 检查前端依赖...
cd client
npm list --depth=0 | findstr "vue pinia axios"
cd ..
echo.

echo [6/6] 检查配置文件...
if exist .env (echo ✓ .env exists) else (echo ✗ .env not found)
if exist db\schema.sql (echo ✓ schema.sql exists) else (echo ✗ schema.sql not found)
if exist docker-compose.yml (echo ✓ docker-compose.yml exists) else (echo ✗ docker-compose.yml not found)
echo.

echo ========================================
echo 验证测试完成！
echo ========================================
pause

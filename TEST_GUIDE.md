# IP统计系统 - 测试流程说明书

## 文档信息
- **版本**: 1.0
- **日期**: 2026-01-17
- **测试环境**: Windows本地开发环境

---

## 一、测试前准备

### 1.1 环境要求

#### 必需软件
- Node.js >= 18.0.0
- PostgreSQL >= 15.0
- Redis >= 7.0
- npm >= 8.0.0

#### 可选软件
- Docker Desktop (用于容器化部署)
- Postman/cURL (用于API测试)
- PostgreSQL GUI工具 (pgAdmin, DBeaver等)
- Redis GUI工具 (RedisInsight等)

### 1.2 安装PostgreSQL (本地测试)

#### Windows安装步骤
```bash
# 1. 下载PostgreSQL 15
# 访问: https://www.postgresql.org/download/windows/

# 2. 安装过程中设置:
# - 端口: 5432
# - 超级用户密码: 记住此密码
# - 区域设置: Chinese, China

# 3. 创建数据库用户和数据库
# 打开 SQL Shell (psql)
CREATE USER ipstats WITH PASSWORD 'password';
CREATE DATABASE ip_statistics OWNER ipstats;
GRANT ALL PRIVILEGES ON DATABASE ip_statistics TO ipstats;
```

#### 使用Docker安装PostgreSQL (推荐)
```bash
docker run -d --name postgres \
  -e POSTGRES_USER=ipstats \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=ip_statistics \
  -p 5432:5432 \
  postgres:15
```

### 1.3 安装Redis (本地测试)

#### Windows安装步骤
```bash
# 1. 下载Redis for Windows
# 访问: https://github.com/tporadowski/redis/releases

# 2. 解压并运行
redis-server.exe

# 3. 验证运行
redis-cli ping
# 应返回: PONG
```

#### 使用Docker安装Redis (推荐)
```bash
docker run -d --name redis -p 6379:6379 redis:7
```

### 1.4 初始化项目

```bash
# 1. 进入项目目录
cd D:\claude\tongji

# 2. 安装后端依赖
npm install

# 3. 安装前端依赖
cd client
npm install
cd ..

# 4. 配置环境变量
cp .env.example .env
# 编辑.env文件，确保数据库和Redis配置正确

# 5. 初始化数据库
psql -h localhost -U ipstats -d ip_statistics -f db/schema.sql
# 或者使用pgAdmin导入schema.sql
```

---

## 二、测试流程

### 2.1 单元测试 - 代码结构验证

#### 测试目标
- 验证所有文件是否创建完整
- 检查代码语法错误
- 验证依赖是否正确安装

#### 测试步骤

```bash
# 1. 检查后端文件结构
ls -R

# 2. 验证Node.js语法
node --check server.js
node --check routes/*.js
node --check middleware/*.js
node --check workers/*.js

# 3. 验证前端文件结构
cd client
ls -R src/

# 4. 检查依赖安装
npm list --depth=0
```

#### 预期结果
- 所有文件存在且无语法错误
- 依赖包完整安装
- 无缺失模块错误

---

### 2.2 集成测试 - 数据库连接

#### 测试目标
- 验证PostgreSQL连接
- 验证Redis连接
- 测试数据库表结构

#### 测试步骤

```bash
# 1. 测试PostgreSQL连接
psql -h localhost -U ipstats -d ip_statistics -c "SELECT version();"

# 2. 验证表结构
psql -h localhost -U ipstats -d ip_statistics -c "\dt"

# 3. 检查默认管理员账号
psql -h localhost -U ipstats -d ip_statistics -c "SELECT username, email, role, status FROM users WHERE role='admin';"

# 4. 测试Redis连接
redis-cli ping
redis-cli INFO server
```

#### 预期结果
```
PostgreSQL连接成功，版本信息显示
表清单显示: users, sites, ip_logs, stats_daily
管理员账号存在: admin, admin@example.com, admin, active
Redis返回: PONG
```

---

### 2.3 功能测试 - 后端API

#### 测试目标
- 测试所有API端点
- 验证认证流程
- 测试数据CRUD操作

#### 2.3.1 启动后端服务

```bash
# 终端1: 启动后端主服务
npm run dev

# 终端2: 启动Worker进程
npm run worker

# 验证服务启动
curl http://localhost:3000/health
```

#### 预期输出
```json
{
  "status": "ok",
  "timestamp": "2026-01-17T...",
  "database": "connected",
  "uptime": 5.123
}
```

#### 2.3.2 测试用户注册

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "password": "test123",
    "email": "test@example.com"
  }'
```

#### 预期输出
```json
{
  "message": "注册成功，请等待管理员审批",
  "user": {
    "id": 2,
    "username": "testuser",
    "email": "test@example.com",
    "role": "user",
    "status": "pending",
    "created_at": "2026-01-17T..."
  }
}
```

#### 2.3.3 测试管理员登录

```bash
curl -X POST http://localhost:3000/api/auth/admin/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "admin123"
  }'
```

#### 预期输出
```json
{
  "message": "管理员登录成功",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "username": "admin",
    "email": "admin@example.com",
    "role": "admin"
  }
}
```

#### 2.3.4 测试用户审批

```bash
# 使用上一步获取的token
export TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

curl -X POST http://localhost:3000/api/admin/users/2/approve \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"approved": true}'
```

#### 预期输出
```json
{
  "message": "用户审批通过",
  "user": {
    "id": 2,
    "username": "testuser",
    "email": "test@example.com",
    "status": "active"
  }
}
```

#### 2.3.5 测试用户登录

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "password": "test123"
  }'
```

#### 2.3.6 测试创建站点

```bash
# 使用testuser的token
export USER_TOKEN="..."

curl -X POST http://localhost:3000/api/sites \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $USER_TOKEN" \
  -d '{
    "name": "测试站点",
    "url": "https://test.example.com"
  }'
```

#### 预期输出
```json
{
  "message": "站点创建成功",
  "site": {
    "id": 1,
    "name": "测试站点",
    "url": "https://test.example.com",
    "tracking_code": "A1B2C3D4E5F6G7H8",
    "icon_style": {...},
    "created_at": "2026-01-17T..."
  }
}
```

#### 2.3.7 测试获取站点列表

```bash
curl -X GET http://localhost:3000/api/sites \
  -H "Authorization: Bearer $USER_TOKEN"
```

#### 2.3.8 测试获取追踪代码

```bash
curl -X GET http://localhost:3000/api/sites/1/tracking-code \
  -H "Authorization: Bearer $USER_TOKEN"
```

#### 2.3.9 测试统计数据查询

```bash
# 总体统计
curl -X GET http://localhost:3000/api/stats/1/overview \
  -H "Authorization: Bearer $USER_TOKEN"

# 时间序列
curl -X GET "http://localhost:3000/api/stats/1/timeline?range=7d" \
  -H "Authorization: Bearer $USER_TOKEN"

# 地理位置分布
curl -X GET http://localhost:3000/api/stats/1/locations \
  -H "Authorization: Bearer $USER_TOKEN"

# 实时数据
curl -X GET http://localhost:3000/api/stats/1/realtime \
  -H "Authorization: Bearer $USER_TOKEN"
```

#### 2.3.10 测试管理员功能

```bash
# 获取所有用户
curl -X GET http://localhost:3000/api/admin/users \
  -H "Authorization: Bearer $TOKEN"

# 获取系统信息
curl -X GET http://localhost:3000/api/admin/system \
  -H "Authorization: Bearer $TOKEN"

# 获取所有站点统计
curl -X GET http://localhost:3000/api/admin/sites \
  -H "Authorization: Bearer $TOKEN"
```

---

### 2.4 功能测试 - 前端界面

#### 测试目标
- 验证前端页面渲染
- 测试路由跳转
- 测试用户交互

#### 测试步骤

```bash
# 1. 启动前端开发服务器
cd client
npm run dev

# 2. 浏览器访问
# http://localhost:5173
```

#### 测试用例

| 测试项 | 操作步骤 | 预期结果 |
|--------|---------|---------|
| 登录页面访问 | 访问 http://localhost:5173 | 自动跳转到 /login |
| 用户注册 | 点击"去注册"，填写表单提交 | 显示"注册成功，请等待管理员审批" |
| 用户登录 | 输入用户名密码，点击登录 | 提示"账户待审核" |
| 管理员登录入口 | 点击"管理员入口" | 跳转到 /admin/login |
| 管理员登录 | 输入admin/admin123 | 跳转到 /admin/dashboard |
| 用户审批 | 管理员后台审批用户 | 用户状态变为active |
| 用户登录成功 | 审批后再次登录 | 跳转到 /user/dashboard |
| 站点管理 | 访问站点管理页面 | 显示站点列表 |
| 多语言切换 | 切换中英文 | 界面文字切换 |
| 退出登录 | 点击退出 | 跳转到登录页 |

---

### 2.5 性能测试

#### 测试目标
- 验证Redis缓存机制
- 测试批量写入性能
- 检查数据库查询性能

#### 测试步骤

```bash
# 1. 监控Redis队列长度
redis-cli LLEN IP_LOG_QUEUE

# 2. 查看缓存键
redis-cli KEYS "stats:*"

# 3. 检查Worker日志
# 观察Worker终端输出

# 4. 数据库性能监控
psql -h localhost -U ipstats -d ip_statistics -c "
  SELECT schemaname, tablename, n_live_tup, n_dead_tup
  FROM pg_stat_user_tables;
"
```

#### 压力测试 (可选)

```bash
# 使用Apache Bench模拟并发请求
ab -n 1000 -c 10 http://localhost:3000/health

# 模拟IP追踪请求
for i in {1..1000}; do
  curl "http://localhost:3000/track?siteId=1&code=A1B2C3D4E5F6G7H8" &
done
```

---

### 2.6 安全测试

#### 测试目标
- 验证JWT认证
- 测试权限控制
- 检查SQL注入防护

#### 测试用例

```bash
# 1. 未授权访问测试
curl -X GET http://localhost:3000/api/sites
# 预期: 401 Unauthorized

# 2. 过期token测试
# 使用过期token访问
# 预期: 403 Forbidden

# 3. 跨权限访问测试
# 使用普通用户token访问管理员接口
curl -X GET http://localhost:3000/api/admin/users \
  -H "Authorization: Bearer $USER_TOKEN"
# 预期: 403 需要管理员权限

# 4. SQL注入测试
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin'\'' OR 1=1--",
    "password": "anything"
  }'
# 预期: 登录失败，无SQL注入漏洞
```

---

## 三、测试检查清单

### 3.1 后端测试清单

- [ ] 依赖安装完成
- [ ] 数据库连接成功
- [ ] Redis连接成功
- [ ] 服务器启动成功
- [ ] Worker进程启动成功
- [ ] 用户注册接口正常
- [ ] 用户登录接口正常
- [ ] 管理员登录接口正常
- [ ] 站点CRUD接口正常
- [ ] 统计查询接口正常
- [ ] 管理员功能接口正常
- [ ] JWT认证正常工作
- [ ] 权限控制正常工作
- [ ] IP追踪功能正常
- [ ] Redis缓存正常工作
- [ ] 批量写入正常工作

### 3.2 前端测试清单

- [ ] 依赖安装完成
- [ ] 开发服务器启动成功
- [ ] 登录页面渲染正常
- [ ] 注册页面渲染正常
- [ ] 管理员登录页面正常
- [ ] 用户仪表板正常
- [ ] 管理员仪表板正常
- [ ] 路由跳转正常
- [ ] 路由守卫正常工作
- [ ] API调用正常
- [ ] Token存储和携带正常
- [ ] 多语言切换正常
- [ ] 退出登录正常

### 3.3 集成测试清单

- [ ] 前后端通信正常
- [ ] 完整用户注册流程
- [ ] 完整登录流程
- [ ] 完整站点管理流程
- [ ] 完整统计查询流程
- [ ] 完整管理员审批流程
- [ ] IP追踪完整流程
- [ ] 缓存机制正常
- [ ] 队列机制正常

---

## 四、常见问题排查

### 4.1 数据库连接失败

**症状**: `PostgreSQL数据库连接失败`

**解决方案**:
```bash
# 1. 检查PostgreSQL服务是否运行
# Windows: 服务管理器查看postgresql服务
# Linux: sudo systemctl status postgresql

# 2. 检查端口是否正确
netstat -an | grep 5432

# 3. 检查.env配置
cat .env | grep POSTGRES

# 4. 测试连接
psql -h localhost -U ipstats -d ip_statistics
```

### 4.2 Redis连接失败

**症状**: `Redis客户端错误`

**解决方案**:
```bash
# 1. 检查Redis服务
redis-cli ping

# 2. 检查端口
netstat -an | grep 6379

# 3. 重启Redis
# Windows: 重启redis-server.exe
# Linux: sudo systemctl restart redis
```

### 4.3 端口被占用

**症状**: `Error: listen EADDRINUSE: address already in use :::3000`

**解决方案**:
```bash
# Windows查找占用端口的进程
netstat -ano | findstr :3000
taskkill /PID <进程ID> /F

# Linux查找并杀死进程
lsof -i :3000
kill -9 <PID>
```

### 4.4 依赖安装失败

**症状**: `npm install` 错误

**解决方案**:
```bash
# 清除缓存重新安装
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

### 4.5 前端访问后端跨域

**症状**: CORS错误

**解决方案**:
```bash
# 检查.env中的CORS_ORIGIN配置
# 确保设置为: CORS_ORIGIN=http://localhost:5173
```

---

## 五、测试数据准备

### 5.1 测试用户账号

| 用户名 | 密码 | 角色 | 状态 | 用途 |
|--------|------|------|------|------|
| admin | admin123 | admin | active | 系统管理员（默认） |
| testuser | test123 | user | pending → active | 普通测试用户 |
| testuser2 | test123 | user | pending | 待审批测试 |

### 5.2 测试站点数据

| 站点名称 | URL | 所属用户 | 用途 |
|---------|-----|---------|------|
| 测试站点1 | https://test1.example.com | testuser | 基础功能测试 |
| 测试站点2 | https://test2.example.com | testuser | 多站点测试 |

### 5.3 模拟IP访问数据

```bash
# 使用脚本模拟IP访问
for i in {1..100}; do
  curl "http://localhost:3000/track?siteId=1&code=<TRACKING_CODE>&url=https://test1.example.com/page$i" \
    -H "User-Agent: Mozilla/5.0 Test Browser" &
done
```

---

## 六、测试报告模板

测试完成后，填写以下报告并保存为 `test_report.md`

```markdown
# IP统计系统测试报告

## 测试概要
- 测试日期: YYYY-MM-DD
- 测试人员: [姓名]
- 测试环境: [Windows/Linux/macOS]
- Node.js版本: [版本号]
- PostgreSQL版本: [版本号]
- Redis版本: [版本号]

## 测试结果概览
- 总测试用例数: [数量]
- 通过数: [数量]
- 失败数: [数量]
- 通过率: [百分比]

## 详细测试结果

### 后端API测试
| 接口 | 状态 | 备注 |
|------|------|------|
| 用户注册 | ✅/❌ | |
| 用户登录 | ✅/❌ | |
| 管理员登录 | ✅/❌ | |
| ... | | |

### 前端功能测试
| 功能 | 状态 | 备注 |
|------|------|------|
| 登录页面 | ✅/❌ | |
| 注册页面 | ✅/❌ | |
| ... | | |

### 性能测试结果
- 平均响应时间: [毫秒]
- 并发处理能力: [请求/秒]
- 缓存命中率: [百分比]
- 队列处理速度: [条/秒]

### 发现的问题
1. [问题描述]
   - 严重程度: 高/中/低
   - 复现步骤: [步骤]
   - 建议解决方案: [方案]

### 测试结论
[整体评估和建议]
```

---

## 七、持续集成建议

### 7.1 自动化测试脚本

创建 `test.sh`:
```bash
#!/bin/bash

echo "开始自动化测试..."

# 1. 检查环境
echo "检查Node.js版本..."
node --version

# 2. 检查数据库
echo "检查PostgreSQL连接..."
psql -h localhost -U ipstats -d ip_statistics -c "SELECT 1"

# 3. 检查Redis
echo "检查Redis连接..."
redis-cli ping

# 4. 启动服务
echo "启动后端服务..."
npm run dev &
BACKEND_PID=$!

# 等待服务启动
sleep 5

# 5. 运行API测试
echo "运行API测试..."
curl http://localhost:3000/health

# 6. 清理
kill $BACKEND_PID

echo "测试完成！"
```

### 7.2 定时监控

```bash
# 添加到crontab定时检查服务状态
*/5 * * * * curl -s http://localhost:3000/health || echo "Service down!"
```

---

**文档结束**

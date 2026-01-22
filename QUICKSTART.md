# IP统计系统 - 快速启动指南

## 🚀 5分钟快速启动

本指南帮助您在Windows本地环境快速启动并测试系统。

---

## 📋 前置条件检查

✅ Node.js v24.13.0 已安装
✅ npm 11.6.2 已安装
✅ PostgreSQL 已安装（本地）
✅ 后端依赖已安装
✅ 前端依赖已安装

---

## 🗄️ 步骤1: 配置PostgreSQL数据库

### 方法A: 使用现有PostgreSQL服务

```bash
# 1. 打开命令提示符，连接到PostgreSQL
psql -U postgres

# 2. 创建数据库和用户
CREATE USER ipstats WITH PASSWORD 'password';
CREATE DATABASE ip_statistics OWNER ipstats;
GRANT ALL PRIVILEGES ON DATABASE ip_statistics TO ipstats;

# 3. 退出postgres用户
\q

# 4. 初始化数据库表结构
psql -U ipstats -d ip_statistics -f db/schema.sql

# 如果提示输入密码，输入: password
```

### 方法B: 修改连接配置（如果使用不同的用户）

编辑 `.env` 文件：
```env
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=ip_statistics
POSTGRES_USER=你的用户名
POSTGRES_PASSWORD=你的密码
```

---

## 🔴 步骤2: 安装并启动Redis

### 选项1: 使用Docker（推荐）

```bash
docker run -d --name redis -p 6379:6379 redis:7
```

### 选项2: 下载Windows版Redis

1. 访问: https://github.com/tporadowski/redis/releases
2. 下载最新版本 (例如: Redis-x64-5.0.14.1.zip)
3. 解压到任意目录
4. 运行 `redis-server.exe`

### 验证Redis运行

```bash
# 打开新命令提示符
redis-cli ping
# 应返回: PONG
```

---

## ⚙️ 步骤3: 验证环境变量

检查 `.env` 文件内容：

```bash
type .env
```

应包含以下配置：
```env
NODE_ENV=development
PORT=3000

POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=ip_statistics
POSTGRES_USER=ipstats
POSTGRES_PASSWORD=password

REDIS_HOST=localhost
REDIS_PORT=6379

JWT_SECRET=your_very_long_random_secret_key_change_this_in_production
JWT_EXPIRES_IN=7d

CORS_ORIGIN=http://localhost:5173
```

---

## 🚀 步骤4: 启动服务

### 打开3个命令提示符窗口：

**终端1 - 启动后端服务:**
```bash
cd D:\claude\tongji
npm run dev
```

✅ 看到以下输出表示成功：
```
✅ PostgreSQL数据库连接成功
✅ Redis连接成功
✅ IP统计系统服务器启动成功！
🌐 服务器地址: http://localhost:3000
```

**终端2 - 启动Worker进程:**
```bash
cd D:\claude\tongji
npm run worker
```

✅ 看到以下输出表示成功：
```
✅ Redis连接成功
✅ IP日志批量写入Worker已启动
```

**终端3 - 启动前端服务:**
```bash
cd D:\claude\tongji\client
npm run dev
```

✅ 看到以下输出表示成功：
```
VITE v5.x.x ready in xxx ms
➜ Local:   http://localhost:5173/
```

---

## 🧪 步骤5: 快速功能测试

### 测试1: 健康检查

打开浏览器或使用curl：
```bash
curl http://localhost:3000/health
```

✅ 预期返回:
```json
{
  "status": "ok",
  "timestamp": "2026-01-17T...",
  "database": "connected",
  "uptime": 5.123
}
```

### 测试2: 管理员登录

```bash
curl -X POST http://localhost:3000/api/auth/admin/login -H "Content-Type: application/json" -d "{\"username\":\"admin\",\"password\":\"admin123\"}"
```

✅ 预期返回包含token:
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

**保存这个token，后续测试需要用到！**

### 测试3: 用户注册

```bash
curl -X POST http://localhost:3000/api/auth/register -H "Content-Type: application/json" -d "{\"username\":\"testuser\",\"password\":\"test123\",\"email\":\"test@example.com\"}"
```

✅ 预期返回:
```json
{
  "message": "注册成功，请等待管理员审批",
  "user": {
    "id": 2,
    "username": "testuser",
    "status": "pending"
  }
}
```

### 测试4: 审批用户（需要管理员token）

```bash
# Windows CMD格式（使用上面获取的token）
set TOKEN=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

curl -X POST http://localhost:3000/api/admin/users/2/approve -H "Content-Type: application/json" -H "Authorization: Bearer %TOKEN%" -d "{\"approved\":true}"
```

✅ 预期返回:
```json
{
  "message": "用户审批通过",
  "user": {
    "id": 2,
    "username": "testuser",
    "status": "active"
  }
}
```

### 测试5: 用户登录

```bash
curl -X POST http://localhost:3000/api/auth/login -H "Content-Type: application/json" -d "{\"username\":\"testuser\",\"password\":\"test123\"}"
```

✅ 预期返回包含token（保存用户token）

### 测试6: 创建站点

```bash
# 使用testuser的token
set USER_TOKEN=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

curl -X POST http://localhost:3000/api/sites -H "Content-Type: application/json" -H "Authorization: Bearer %USER_TOKEN%" -d "{\"name\":\"测试站点\",\"url\":\"https://test.example.com\"}"
```

✅ 预期返回:
```json
{
  "message": "站点创建成功",
  "site": {
    "id": 1,
    "name": "测试站点",
    "url": "https://test.example.com",
    "tracking_code": "A1B2C3D4E5F6G7H8"
  }
}
```

### 测试7: 前端界面测试

1. 打开浏览器访问: http://localhost:5173
2. 应自动跳转到登录页面
3. 点击"管理员入口"
4. 使用 `admin` / `admin123` 登录
5. 成功后应跳转到管理员仪表板

---

## 📊 步骤6: 验证数据库数据

```bash
# 连接数据库
psql -U ipstats -d ip_statistics

# 查看所有表
\dt

# 查看用户数据
SELECT id, username, email, role, status FROM users;

# 查看站点数据
SELECT id, name, url, tracking_code FROM sites;

# 退出
\q
```

---

## ✅ 成功标志

如果以上步骤全部通过，您应该看到：

✅ 后端服务运行在 http://localhost:3000
✅ Worker进程正在处理队列
✅ 前端服务运行在 http://localhost:5173
✅ PostgreSQL数据库连接正常
✅ Redis连接正常
✅ 管理员可以登录
✅ 用户可以注册、审批、登录
✅ 可以创建站点

**系统已经可以正常使用！**

---

## 🐛 常见问题排查

### 问题1: PostgreSQL连接失败

**错误信息**: `PostgreSQL数据库连接失败`

**解决方案**:
1. 检查PostgreSQL服务是否运行
2. 验证用户名和密码是否正确
3. 检查数据库是否已创建
4. 验证端口5432是否可访问

```bash
# 测试连接
psql -U ipstats -d ip_statistics -c "SELECT version();"
```

### 问题2: Redis连接失败

**错误信息**: `Redis客户端错误`

**解决方案**:
1. 检查Redis是否运行
2. 测试连接

```bash
redis-cli ping
# 应返回: PONG
```

### 问题3: 端口被占用

**错误信息**: `Error: listen EADDRINUSE`

**解决方案**:
```bash
# 查找占用端口的进程
netstat -ano | findstr :3000

# 结束进程（使用进程ID）
taskkill /PID 进程ID /F
```

### 问题4: 前端无法访问后端

**错误信息**: CORS错误或网络错误

**解决方案**:
1. 检查 `.env` 中的 `CORS_ORIGIN=http://localhost:5173`
2. 确保后端服务正在运行
3. 检查 `client/vite.config.js` 中的proxy配置

### 问题5: 数据库表不存在

**错误信息**: `relation "users" does not exist`

**解决方案**:
```bash
# 重新执行数据库初始化脚本
psql -U ipstats -d ip_statistics -f db/schema.sql
```

---

## 📝 测试API的完整示例

创建一个测试脚本 `api_test.bat`:

```batch
@echo off
echo 测试API接口...

echo.
echo [1] 健康检查
curl http://localhost:3000/health
echo.

echo [2] 管理员登录
curl -X POST http://localhost:3000/api/auth/admin/login -H "Content-Type: application/json" -d "{\"username\":\"admin\",\"password\":\"admin123\"}"
echo.

echo [3] 用户注册
curl -X POST http://localhost:3000/api/auth/register -H "Content-Type: application/json" -d "{\"username\":\"testuser\",\"password\":\"test123\",\"email\":\"test@example.com\"}"
echo.

echo 测试完成！
pause
```

---

## 🎯 下一步

1. ✅ 完成基础功能测试
2. 📊 访问前端界面体验完整流程
3. 🔧 根据需要扩展功能
4. 📦 准备生产环境部署

---

## 📞 获取帮助

- 查看详细测试指南: `TEST_GUIDE.md`
- 查看测试报告: `TEST_REPORT.md`
- 查看项目文档: `README.md`

**祝您使用愉快！** 🎉

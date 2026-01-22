# 🚀 快速解决端口占用问题

## 问题说明

错误信息：`Error: listen EADDRINUSE: address already in use :::3000`

这表示3000端口已经被占用，通常是因为之前的后端服务进程还在运行。

---

## ✅ 解决方案（3种方法）

### 方法1: 使用自动启动脚本（推荐）

我已为您创建了3个启动脚本，会自动检查并关闭占用的端口：

**打开3个CMD窗口，分别运行：**

```bash
# 窗口1: 启动后端（自动清理3000端口）
start_backend.bat

# 窗口2: 启动Worker
start_worker.bat

# 窗口3: 启动前端（自动清理5173端口）
start_frontend.bat
```

### 方法2: 手动关闭占用端口的进程

**步骤1: 查找占用端口的进程**
```bash
netstat -ano | findstr :3000
```

会显示类似：
```
TCP    0.0.0.0:3000    0.0.0.0:0    LISTENING    27052
```

**步骤2: 结束进程**
```bash
taskkill /F /PID 27052
```
（将27052替换为您实际的进程ID）

**步骤3: 验证端口已释放**
```bash
netstat -ano | findstr :3000
```
（如果没有输出，说明端口已释放）

**步骤4: 重新启动服务**
```bash
npm run dev
```

### 方法3: 修改端口号

如果不想关闭现有进程，可以修改使用其他端口。

**修改 `.env` 文件：**
```env
PORT=3001
```

**修改前端代理配置 `client/vite.config.js`：**
```javascript
server: {
  port: 5173,
  proxy: {
    '/api': {
      target: 'http://localhost:3001',  // 改为3001
      changeOrigin: true
    }
  }
}
```

然后重新启动服务。

---

## 🎯 推荐启动流程

### 使用新的启动脚本（最简单）

**1. 打开3个CMD窗口**

**2. 在第1个窗口运行：**
```bash
start_backend.bat
```

**3. 在第2个窗口运行：**
```bash
start_worker.bat
```

**4. 在第3个窗口运行：**
```bash
start_frontend.bat
```

**5. 访问测试**
- 前端：http://localhost:5173
- 后端：http://localhost:3000/health

---

## ✅ 验证服务启动成功

### 后端服务成功标志
```
✅ PostgreSQL数据库连接成功
✅ Redis连接成功
✅ IP统计系统服务器启动成功！
🌐 服务器地址: http://localhost:3000
```

### Worker进程成功标志
```
✅ Redis连接成功
✅ IP日志批量写入Worker已启动
📦 批量大小: 500
⏱️  处理间隔: 1000ms
```

### 前端服务成功标志
```
VITE v5.x.x ready in xxx ms
➜ Local:   http://localhost:5173/
```

---

## 🐛 如果问题仍然存在

### 检查是否有多个Node进程

**查看所有Node进程：**
```bash
tasklist | findstr node
```

**结束所有Node进程：**
```bash
taskkill /F /IM node.exe
```

然后重新启动服务。

### 检查防火墙

确保Windows防火墙允许Node.js访问网络。

### 重启电脑

如果上述方法都不行，重启电脑可以清理所有端口占用。

---

## 📞 快速测试

服务启动后，运行以下命令测试：

```bash
# 测试后端
curl http://localhost:3000/health

# 测试管理员登录
curl -X POST http://localhost:3000/api/auth/admin/login -H "Content-Type: application/json" -d "{\"username\":\"admin\",\"password\":\"admin123\"}"

# 访问前端
在浏览器打开: http://localhost:5173
```

---

## 📝 创建的新文件

我为您创建了以下启动脚本：

- ✅ `start_backend.bat` - 后端启动脚本（自动清理端口）
- ✅ `start_worker.bat` - Worker启动脚本
- ✅ `start_frontend.bat` - 前端启动脚本（自动清理端口）
- ✅ `kill_port_3000.bat` - 手动清理3000端口脚本

**建议使用 `start_*.bat` 系列脚本，它们会自动处理端口占用问题！**

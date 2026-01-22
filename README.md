# IP统计系统

多用户站点IP统计系统，支持用户管理、实时追踪、数据分析和可视化展示。

## 技术栈

**后端:**
- Node.js + Express.js
- PostgreSQL (主数据库)
- Redis (缓存和消息队列)

**前端:**
- Vue.js 3 + Vite
- Pinia (状态管理)
- Vue Router (路由)
- Vue I18n (国际化，默认中文)

## 核心功能

### 普通用户功能
- ✅ 用户注册与登录（需管理员审批）
- ✅ 多站点管理
- ✅ 自定义统计图标样式
- ✅ 获取追踪JS代码
- ✅ 查看站点访问统计
- ✅ 可视化数据仪表板

### 管理员功能
- ✅ 独立管理员登录入口
- ✅ 用户审批管理
- ✅ 开通/关闭用户权限
- ✅ 查看所有用户信息
- ✅ 查看系统服务器信息
- ✅ 管理所有站点统计数据

### 通用功能
- ✅ IP访问自动追踪
- ✅ 地理位置识别
- ✅ 多语言支持（中文/英文）
- ✅ 实时数据更新
- ✅ 异步批量写入（Redis队列）
- ✅ 多级缓存策略

## 快速开始

### 使用Docker Compose（推荐）

1. 克隆项目
```bash
git clone <repository-url>
cd tongji
```

2. 复制环境变量文件
```bash
cp .env.example .env
```

3. 启动所有服务
```bash
docker-compose up -d
```

4. 查看服务状态
```bash
docker-compose ps
```

5. 访问应用
- 前端: http://localhost:5173
- 后端API: http://localhost:3000
- 健康检查: http://localhost:3000/health

6. 默认管理员账号
- 用户名: admin
- 密码: admin123

### 手动安装

#### 1. 安装依赖

```bash
# 后端依赖
npm install

# 前端依赖
cd client
npm install
cd ..
```

#### 2. 启动PostgreSQL

```bash
# 使用Docker启动PostgreSQL
docker run -d --name postgres \
  -e POSTGRES_USER=ipstats \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=ip_statistics \
  -p 5432:5432 \
  postgres:15
```

#### 3. 初始化数据库

```bash
psql -h localhost -U ipstats -d ip_statistics -f db/schema.sql
```

#### 4. 启动Redis

```bash
# 使用Docker启动Redis
docker run -d --name redis -p 6379:6379 redis:7
```

#### 5. 配置环境变量

复制 `.env.example` 到 `.env` 并修改配置

#### 6. 启动服务

```bash
# 终端1: 启动后端
npm run dev

# 终端2: 启动Worker
npm run worker

# 终端3: 启动前端
cd client
npm run dev
```

## 项目结构

```
tongji/
├── config/              # 配置文件
│   ├── database.js      # PostgreSQL连接配置
│   └── redis.js         # Redis配置
├── db/                  # 数据库脚本
│   └── schema.sql       # 数据库表结构
├── middleware/          # 中间件
│   ├── auth.js          # JWT认证
│   └── ipTracker.js     # IP追踪
├── routes/              # 路由
│   ├── auth.js          # 认证路由
│   ├── sites.js         # 站点管理
│   ├── stats.js         # 统计数据
│   └── admin.js         # 管理员功能
├── utils/               # 工具类
│   └── geoip.js         # IP地理位置查询
├── workers/             # Worker进程
│   ├── ipLogWriter.js   # IP日志批量写入
│   └── statsAggregator.js # 每日统计聚合
├── client/              # 前端项目
│   ├── src/
│   │   ├── i18n/        # 国际化
│   │   ├── pages/       # 页面组件
│   │   ├── stores/      # Pinia状态管理
│   │   ├── router/      # 路由配置
│   │   └── services/    # API服务
│   └── package.json
├── server.js            # 主服务器入口
├── package.json         # 后端依赖
├── docker-compose.yml   # Docker编排
└── README.md           # 项目文档
```

## API文档

### 认证

- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `POST /api/auth/admin/login` - 管理员登录

### 站点管理

- `GET /api/sites` - 获取站点列表
- `POST /api/sites` - 创建站点
- `PUT /api/sites/:id` - 更新站点
- `DELETE /api/sites/:id` - 删除站点
- `PUT /api/sites/:id/icon` - 更新图标样式
- `GET /api/sites/:id/tracking-code` - 获取追踪代码

### 统计数据

- `GET /api/stats/:siteId/overview` - 总体统计
- `GET /api/stats/:siteId/timeline?range=7d` - 时间趋势
- `GET /api/stats/:siteId/ips` - IP列表
- `GET /api/stats/:siteId/locations` - 地理分布
- `GET /api/stats/:siteId/realtime` - 实时数据
- `GET /api/stats/:siteId/top-pages` - 热门页面

### 管理员

- `GET /api/admin/users` - 用户列表
- `PUT /api/admin/users/:id` - 修改用户
- `POST /api/admin/users/:id/approve` - 审批用户
- `POST /api/admin/users/:id/toggle-status` - 开通/关闭权限
- `DELETE /api/admin/users/:id` - 删除用户
- `GET /api/admin/system` - 系统信息
- `GET /api/admin/sites` - 所有站点统计

## 环境变量

```env
NODE_ENV=development
PORT=3000

# PostgreSQL
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=ip_statistics
POSTGRES_USER=ipstats
POSTGRES_PASSWORD=password

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d

# Worker
BATCH_SIZE=500
BATCH_INTERVAL=1000

# CORS
CORS_ORIGIN=http://localhost:5173
```

## 性能优化

### Redis缓存策略

- **L1缓存**: 热点数据（TTL: 60秒）
- **L2缓存**: 历史数据（TTL: 5分钟）
- **L3缓存**: 聚合数据（TTL: 1小时）

### PostgreSQL优化

- 表分区: ip_logs按月分区
- 复合索引: (site_id, visit_time)
- 预聚合表: stats_daily

### 异步架构

- Redis消息队列
- 批量写入（500条/批）
- Worker进程独立运行

## 部署

### 生产环境建议

1. 修改默认密码（PostgreSQL、Redis、管理员）
2. 使用强JWT密钥（至少32位）
3. 配置防火墙
4. 启用HTTPS
5. 配置速率限制
6. 定期备份数据库

## 许可证

MIT

## 贡献

欢迎提交Issue和Pull Request！

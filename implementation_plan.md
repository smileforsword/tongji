# 多用户站点IP统计系统实现计划

一个功能完整的IP统计系统，支持多用户管理、实时追踪、数据分析和可视化展示。

## 用户审查要点

> [!IMPORTANT]
> **技术栈选择**
> - **后端**: Node.js + Express.js
> - **主数据库**: PostgreSQL (强大的关系型数据库，支持分区、索引优化)
> - **缓存层**: Redis (高性能缓存、消息队列)
> - **前端**: Vue.js 3 + Vite (现代化的单页应用)
> - **国际化**: Vue I18n (支持中文/英文切换，默认中文)
> - **部署**: Docker + Docker Compose (容器化部署)
>
> **数据库架构优势：**
> - PostgreSQL处理所有持久化数据（用户、站点、IP日志、统计数据）
> - Redis提供多层缓存和消息队列，显著提升性能
> - 表分区策略处理高频IP日志（按月分区）
> - 异步批量写入降低数据库压力
> - stats_daily预聚合表加速常用查询

> [!WARNING]
> **功能范围确认**
> 本计划包含以下核心功能：
> 
> **普通用户系统功能：**
> 1. 用户注册与登录
> 2. 修改统计图标样式
> 3. 输入和管理站点信息
> 4. 获取统计JS代码
> 5. 查看本站点的访问统计数据
> 6. 可视化数据仪表板
> 
> **管理员系统功能：**
> 1. 管理员登录（独立入口）
> 2. 查看和修改所有用户信息
> 3. 开通或关闭用户权限
> 4. 审批用户注册申请
> 5. 查看系统服务器信息
> 6. 管理所有站点统计数据
> 
> **通用功能：**
> 1. IP访问自动追踪
> 2. 统计数据分析（访问量、独立IP、地理位置等）
> 3. 多语言支持（中文/英文切换，默认中文）
> 4. 实时数据更新

## 提议的更改

### 后端服务 (Backend Service)

后端负责IP追踪、数据存储和API接口提供。

#### [NEW] [package.json](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/package.json)
- 项目依赖配置
- 包含 Express、pg (PostgreSQL客户端)、redis、身份验证中间件等
- 关键依赖：express, pg, redis, bcrypt, jsonwebtoken, geoip-lite, cors, dotenv

#### [NEW] [server.js](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/server.js)
- Express服务器主入口
- 配置中间件和路由
- 初始化PostgreSQL和Redis连接池
- IP追踪中间件（自动记录每个请求的IP地址）

#### [NEW] [db/schema.sql](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/db/schema.sql)
- PostgreSQL数据库初始化脚本
- 包含所有表结构、索引、分区、触发器定义
- **users表**: 用户信息（id, username, password_hash, email, role, status, created_at等）
- **sites表**: 站点信息（id, user_id, name, url, tracking_code, icon_style, created_at等）
- **ip_logs表**: IP访问日志（**按月分区**, 包含id, site_id, ip_address, user_agent, visit_time, country, city, latitude, longitude等）
- **stats_daily表**: 每日预聚合统计（site_id, stat_date, total_visits, unique_ips, top_pages等）
- 完整的索引策略（B-Tree索引用于查询，GIN索引用于全文搜索）

#### [NEW] [db/migrations/](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/db/migrations/)
- 数据库迁移脚本目录
- 用于版本控制和渐进式数据库升级

#### [NEW] [routes/auth.js](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/routes/auth.js)
- 用户注册、登录、登出API
- JWT token生成和验证
- 区分普通用户和管理员登录入口

#### [NEW] [routes/admin.js](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/routes/admin.js)
- 管理员专用API
- 端点包括：
  - `/api/admin/users` - 获取所有用户列表
  - `/api/admin/users/:id` - 修改用户信息
  - `/api/admin/users/:id/approve` - 审批用户注册
  - `/api/admin/users/:id/toggle-status` - 开通/关闭用户权限
  - `/api/admin/system` - 获取系统服务器信息
  - `/api/admin/sites` - 获取所有站点统计

#### [NEW] [routes/sites.js](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/routes/sites.js)
- 站点管理API
- 端点包括：
  - `/api/sites` - 获取用户的站点列表
  - `/api/sites/create` - 创建新站点
  - `/api/sites/:id` - 更新站点信息
  - `/api/sites/:id/icon` - 修改统计图标样式
  - `/api/sites/:id/tracking-code` - 获取统计JS代码

#### [NEW] [routes/stats.js](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/routes/stats.js)
- 统计数据查询API（按站点隔离数据）
- 端点包括：
  - `/api/stats/:siteId/overview` - 指定站点的总体统计
  - `/api/stats/:siteId/timeline` - 时间序列数据（按小时/天/月统计）
  - `/api/stats/:siteId/ips` - IP列表及访问详情
  - `/api/stats/:siteId/locations` - 地理位置分布
  - `/api/stats/:siteId/realtime` - 实时在线访客

#### [NEW] [middleware/ipTracker.js](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/middleware/ipTracker.js)
- IP追踪中间件
- 自动记录每个HTTP请求的IP信息
- 处理代理和负载均衡器的真实IP获取
- **异步队列机制**: 将IP访问数据推送到Redis队列，而非直接写入数据库
- 根据站点ID隔离追踪数据
- 地理位置查询（使用geoip-lite本地数据库）

#### [NEW] [middleware/auth.js](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/middleware/auth.js)
- JWT身份验证中间件
- 权限检查（普通用户 vs 管理员）
- 账户状态检查（待审批/已激活/已禁用）

#### [NEW] [utils/geoip.js](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/utils/geoip.js)
- IP地理位置查询工具
- 使用geoip-lite本地数据库（无需外部API调用）
- 返回国家、城市、经纬度等信息

#### [NEW] [workers/ipLogWriter.js](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/workers/ipLogWriter.js)
- **异步批量写入Worker**
- 从Redis队列中消费IP访问数据
- 批量插入PostgreSQL（每批100-500条，或间隔1秒）
- 错误重试机制
- 显著降低数据库写入压力

#### [NEW] [workers/statsAggregator.js](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/workers/statsAggregator.js)
- 每日统计预聚合Worker
- 定时任务（每天凌晨2点执行）
- 将前一天的IP日志聚合到stats_daily表
- 计算总访问量、独立IP数、热门页面等指标

#### [NEW] [config/database.js](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/config/database.js)
- PostgreSQL连接池配置
- 使用pg库创建连接池（最大连接数20）
- 数据库初始化和健康检查

#### [NEW] [config/redis.js](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/config/redis.js)
- Redis客户端配置
- 连接配置（主机、端口、密码）
- 缓存键命名规范
- 队列名称定义（IP_LOG_QUEUE）

---

### Redis缓存策略 (Redis Caching Strategy)

Redis在系统中承担两个关键角色：**消息队列**和**多级缓存**。

#### 消息队列（IP日志异步写入）

**队列名称**: `IP_LOG_QUEUE`

**工作流程**:
1. `ipTracker.js`中间件拦截HTTP请求，提取IP信息
2. 将IP访问数据序列化为JSON并推送到Redis队列（LPUSH）
3. `ipLogWriter.js` Worker从队列尾部消费数据（RPOP）
4. Worker批量插入PostgreSQL（每批100-500条，或间隔1秒）

**优势**:
- 请求处理速度快（不等待数据库写入）
- 降低数据库写入压力（批量插入比单条快10-20倍）
- 即使数据库短暂不可用，数据也不会丢失（队列中缓存）

#### 多级缓存架构

**L1缓存 - 热点数据（TTL: 60秒）**
```
stats:site:{siteId}:overview          # 站点总体统计
stats:site:{siteId}:realtime          # 实时在线访客
stats:site:{siteId}:today             # 今日访问数据
```

**L2缓存 - 历史数据（TTL: 5分钟）**
```
stats:site:{siteId}:timeline:7d       # 最近7天趋势
stats:site:{siteId}:timeline:30d      # 最近30天趋势
stats:site:{siteId}:locations         # 地理位置分布
stats:site:{siteId}:top-pages         # 热门页面
```

**L3缓存 - 聚合数据（TTL: 1小时）**
```
stats:site:{siteId}:monthly:{month}   # 月度统计
stats:site:{siteId}:ip-list           # IP列表缓存
```

**管理员缓存**
```
admin:system:info                      # 服务器信息
admin:users:list                       # 用户列表
admin:sites:all                        # 所有站点统计
```

**缓存更新策略**:
- **被动更新**: 缓存过期后，下次查询时重新从PostgreSQL加载
- **主动失效**: 当数据发生变化时（如新增站点、修改用户），立即删除相关缓存
- **预热机制**: 系统启动时预加载热门站点的统计数据

#### Redis键命名规范

```
{模块}:{资源类型}:{资源ID}:{子资源}:{时间范围}
```

示例:
- `stats:site:123:overview` - 站点123的总体统计
- `stats:site:123:timeline:7d` - 站点123最近7天的时间线
- `admin:system:info` - 管理员系统信息
- `queue:ip-logs` - IP日志队列（实际使用IP_LOG_QUEUE）

---

### PostgreSQL数据库设计详解

#### 核心表结构

**1. users表（用户信息）**
```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'user',  -- 'user' 或 'admin'
    status VARCHAR(20) NOT NULL DEFAULT 'pending',  -- 'pending', 'active', 'disabled'
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_status ON users(status);
```

**2. sites表（站点信息）**
```sql
CREATE TABLE sites (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    url VARCHAR(500) NOT NULL,
    tracking_code VARCHAR(50) UNIQUE NOT NULL,  -- 唯一追踪代码
    icon_style JSONB,  -- 图标样式配置（JSON格式）
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_sites_user_id ON sites(user_id);
CREATE INDEX idx_sites_tracking_code ON sites(tracking_code);
```

**3. ip_logs表（IP访问日志 - 按月分区）**
```sql
CREATE TABLE ip_logs (
    id BIGSERIAL,
    site_id INTEGER NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
    ip_address INET NOT NULL,
    user_agent TEXT,
    url_path VARCHAR(500),
    visit_time TIMESTAMP NOT NULL DEFAULT NOW(),
    country VARCHAR(100),
    city VARCHAR(100),
    latitude DECIMAL(10, 7),
    longitude DECIMAL(10, 7),
    PRIMARY KEY (id, visit_time)
) PARTITION BY RANGE (visit_time);

-- 创建分区索引
CREATE INDEX idx_ip_logs_site_time ON ip_logs(site_id, visit_time DESC);
CREATE INDEX idx_ip_logs_ip ON ip_logs(ip_address);

-- 自动创建月度分区的函数（示例：2026年1月）
CREATE TABLE ip_logs_2026_01 PARTITION OF ip_logs
    FOR VALUES FROM ('2026-01-01') TO ('2026-02-01');
```

**4. stats_daily表（每日预聚合统计）**
```sql
CREATE TABLE stats_daily (
    id SERIAL PRIMARY KEY,
    site_id INTEGER NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
    stat_date DATE NOT NULL,
    total_visits INTEGER NOT NULL DEFAULT 0,
    unique_ips INTEGER NOT NULL DEFAULT 0,
    top_pages JSONB,  -- JSON数组：[{path: "/home", visits: 100}, ...]
    top_countries JSONB,  -- JSON数组：国家访问排名
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(site_id, stat_date)
);

CREATE INDEX idx_stats_daily_site_date ON stats_daily(site_id, stat_date DESC);
```

#### 数据库性能优化特性

1. **表分区**: ip_logs按月分区，查询时只扫描相关分区，速度提升5-10倍
2. **索引优化**: 复合索引 (site_id, visit_time) 加速常见查询
3. **JSONB类型**: 灵活存储配置数据，支持GIN索引进行高效查询
4. **外键约束**: 保证数据完整性，级联删除
5. **预聚合表**: stats_daily表避免实时统计大量日志

---

### 前端仪表板 (Frontend Dashboard)

现代化的Vue.js 3单页应用，提供直观的数据可视化界面，支持多语言切换。

#### [NEW] [client/package.json](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/client/package.json)
- 前端依赖配置
- 包含 Vue 3、Vue Router、Pinia、Vue I18n、Chart.js、Axios等

#### [NEW] [client/index.html](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/client/index.html)
- 应用入口HTML
- SEO优化配置

#### [NEW] [client/src/main.js](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/client/src/main.js)
- Vue应用入口
- Vue Router、Pinia、Vue I18n插件配置

#### [NEW] [client/src/App.vue](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/client/src/App.vue)
- 主应用组件
- 路由视图和全局布局管理
- 语言切换器组件

#### [NEW] [client/src/index.css](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/client/src/index.css)
- 全局样式和设计系统
- 现代化的深色主题设计
- 渐变色、玻璃态效果、动画效果

#### [NEW] [client/src/i18n/index.js](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/client/src/i18n/index.js)
- 国际化配置
- 语言切换逻辑

#### [NEW] [client/src/i18n/locales/zh-CN.json](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/client/src/i18n/locales/zh-CN.json)
- 中文语言包（默认）

#### [NEW] [client/src/i18n/locales/en-US.json](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/client/src/i18n/locales/en-US.json)
- 英文语言包

#### [NEW] [client/src/router/index.js](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/client/src/router/index.js)
- Vue Router配置
- 路由守卫（权限检查）
- 普通用户和管理员路由分离

#### [NEW] [client/src/stores/auth.js](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/client/src/stores/auth.js)
- 用户认证状态管理（Pinia）
- 登录、登出、用户信息管理

#### [NEW] [client/src/stores/site.js](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/client/src/stores/site.js)
- 站点信息状态管理（Pinia）
- 当前选中的站点、站点列表等

---

**普通用户页面：**

#### [NEW] [client/src/pages/user/Login.vue](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/client/src/pages/user/Login.vue)
- 用户登录页面
- 精美的登录表单设计

#### [NEW] [client/src/pages/user/Register.vue](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/client/src/pages/user/Register.vue)
- 用户注册页面
- 注册表单和说明

#### [NEW] [client/src/pages/user/Dashboard.vue](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/client/src/pages/user/Dashboard.vue)
- 用户仪表板页面
- 显示站点统计、图表和关键指标

#### [NEW] [client/src/pages/user/SiteManage.vue](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/client/src/pages/user/SiteManage.vue)
- 站点管理页面
- 添加站点、编辑站点信息、配置图标样式

#### [NEW] [client/src/pages/user/TrackingCode.vue](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/client/src/pages/user/TrackingCode.vue)
- 获取统计JS代码页面
- 显示追踪代码和使用说明

---

**管理员页面：**

#### [NEW] [client/src/pages/admin/Login.vue](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/client/src/pages/admin/Login.vue)
- 管理员登录页面（独立入口）

#### [NEW] [client/src/pages/admin/Dashboard.vue](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/client/src/pages/admin/Dashboard.vue)
- 管理员仪表板
- 系统概览、服务器信息展示

#### [NEW] [client/src/pages/admin/UserManage.vue](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/client/src/pages/admin/UserManage.vue)
- 用户管理页面
- 用户列表、编辑用户信息、开通/关闭权限、审批注册

#### [NEW] [client/src/pages/admin/SiteStats.vue](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/client/src/pages/admin/SiteStats.vue)
- 所有站点统计页面
- 查看所有用户的站点数据

---

**共用组件：**

#### [NEW] [client/src/components/StatCard.vue](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/client/src/components/StatCard.vue)
- 统计数据展示卡片组件
- 显示数字、趋势、变化百分比等

#### [NEW] [client/src/components/TimelineChart.vue](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/client/src/components/TimelineChart.vue)
- 时间序列图表组件
- 使用Chart.js展示访问趋势

#### [NEW] [client/src/components/IPTable.vue](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/client/src/components/IPTable.vue)
- IP列表表格组件
- 显示IP地址、访问次数、最后访问时间、位置等

#### [NEW] [client/src/components/LocationMap.vue](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/client/src/components/LocationMap.vue)
- 地理位置分布可视化
- 使用图表展示访问来源的地理分布

#### [NEW] [client/src/components/LanguageSwitcher.vue](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/client/src/components/LanguageSwitcher.vue)
- 语言切换组件
- 中文/英文切换按钮

#### [NEW] [client/src/services/api.js](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/client/src/services/api.js)
- API调用封装
- Axios配置和请求拦截器

---

### 配置与文档 (Configuration & Documentation)

#### [NEW] [.env.example](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/.env.example)
- 环境变量模板
- **PostgreSQL配置**: DATABASE_URL, POSTGRES_HOST, POSTGRES_PORT, POSTGRES_DB, POSTGRES_USER, POSTGRES_PASSWORD
- **Redis配置**: REDIS_HOST, REDIS_PORT, REDIS_PASSWORD
- **JWT配置**: JWT_SECRET, JWT_EXPIRES_IN
- **服务器配置**: PORT, NODE_ENV
- **Worker配置**: BATCH_SIZE, BATCH_INTERVAL

#### [NEW] [docker-compose.yml](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/docker-compose.yml)
- Docker容器编排配置
- **服务定义**:
  - `postgres`: PostgreSQL 15数据库（持久化卷挂载）
  - `redis`: Redis 7缓存服务器
  - `backend`: Node.js后端应用
  - `worker`: 异步批量写入Worker
  - `frontend`: Vue.js前端应用（Nginx托管）
- 网络配置和服务依赖关系
- 健康检查配置

#### [NEW] [Dockerfile](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/Dockerfile)
- 后端应用Docker镜像构建
- 多阶段构建优化镜像大小
- 生产环境优化

#### [NEW] [client/Dockerfile](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/client/Dockerfile)
- 前端应用Docker镜像构建
- Nginx配置用于生产部署

#### [NEW] [README.md](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/README.md)
- 项目说明文档
- 快速开始指南（Docker Compose一键部署）
- 手动安装和运行指南
- API文档
- 数据库架构说明
- Redis缓存策略说明
- 性能优化建议

#### [NEW] [.gitignore](file:///C:/Users/Administrator/.gemini/antigravity/scratch/ip-stats-system/.gitignore)
- Git忽略文件配置
- 排除 node_modules、.env、docker卷数据等

## 验证计划

### 自动化测试

1. **使用Docker Compose快速启动（推荐）**
   ```bash
   # 一键启动所有服务（PostgreSQL、Redis、后端、Worker、前端）
   docker-compose up -d

   # 查看服务状态
   docker-compose ps

   # 查看日志
   docker-compose logs -f backend
   docker-compose logs -f worker

   # 停止所有服务
   docker-compose down
   ```

2. **手动启动服务（开发环境）**
   ```bash
   # 1. 启动PostgreSQL（使用Docker）
   docker run -d --name postgres \
     -e POSTGRES_USER=ipstats \
     -e POSTGRES_PASSWORD=password \
     -e POSTGRES_DB=ip_statistics \
     -p 5432:5432 \
     postgres:15

   # 2. 初始化数据库表结构
   psql -h localhost -U ipstats -d ip_statistics -f db/schema.sql

   # 3. 启动Redis（使用Docker）
   docker run -d --name redis -p 6379:6379 redis:7

   # 4. 安装后端依赖并启动
   npm install
   npm run dev

   # 5. 启动异步Worker（新终端）
   node workers/ipLogWriter.js

   # 6. 启动前端（新终端）
   cd client
   npm install
   npm run dev
   ```

3. **后端API测试**
   ```bash
   # 测试普通用户注册
   curl -X POST http://localhost:3000/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{"username":"testuser","password":"test123","email":"test@example.com"}'

   # 测试管理员登录
   curl -X POST http://localhost:3000/api/admin/login \
     -H "Content-Type: application/json" \
     -d '{"username":"admin","password":"admin123"}'

   # 测试获取站点列表（需要先登录获取token）
   curl -X GET http://localhost:3000/api/sites \
     -H "Authorization: Bearer YOUR_JWT_TOKEN"
   ```

4. **数据库验证**
   ```bash
   # 连接PostgreSQL数据库
   psql -h localhost -U ipstats -d ip_statistics

   # 查询用户表
   SELECT id, username, email, role, status FROM users;

   # 查询站点表
   SELECT id, user_id, name, url FROM sites;

   # 查询IP日志分区
   SELECT schemaname, tablename FROM pg_tables WHERE tablename LIKE 'ip_logs_%';

   # 查看某个站点的访问统计
   SELECT COUNT(*) as total_visits, COUNT(DISTINCT ip_address) as unique_ips
   FROM ip_logs
   WHERE site_id = 1 AND visit_time >= NOW() - INTERVAL '7 days';
   ```

5. **Redis验证**
   ```bash
   # 连接Redis
   redis-cli

   # 查看IP日志队列长度
   LLEN IP_LOG_QUEUE

   # 查看缓存的统计数据
   KEYS stats:*

   # 查看某个站点的缓存
   GET stats:site:1:overview
   ```

6. **前端应用测试**
   ```bash
   # 访问前端应用
   # 打开浏览器访问: http://localhost:5173

   # 构建生产版本
   cd client
   npm run build

   # 预览生产构建
   npm run preview
   ```

7. **IP追踪测试**
   - 在浏览器中访问不同页面
   - 验证IP是否被推送到Redis队列
   - 检查Worker是否从队列中消费并批量写入PostgreSQL
   - 查询ip_logs表验证数据正确性
   - 验证多站点数据隔离（不同siteId的数据独立）

4. **多语言测试**
   - 切换中文/英文界面
   - 验证所有文本正确翻译
   - 测试语言偏好保存

### 手动验证

1. **普通用户流程**
   - 用户注册（进入待审批状态）
   - 等待管理员审批
   - 登录系统
   - 创建站点并配置信息
   - 修改统计图标样式
   - 获取追踪JS代码并集成到网站
   - 查看站点统计数据

2. **管理员流程**
   - 使用管理员账号登录（独立入口）
   - 查看待审批用户列表
   - 审批用户注册
   - 修改用户权限（开通/关闭）
   - 查看系统服务器信息
   - 浏览所有站点统计数据

3. **仪表板功能**
   - 检查各项统计数据显示是否正确
   - 验证图表渲染和交互
   - 测试数据过滤和排序功能
   - 验证实时数据更新

4. **多用户和多站点场景**
   - 创建多个用户账户
   - 每个用户创建多个站点
   - 验证每个用户只能看到自己的站点数据
   - 验证管理员可以查看所有数据
   - 测试站点间数据隔离

5. **多语言功能**
   - 测试中英文切换
   - 验证各页面文本翻译完整性
   - 测试语言偏好持久化

6. **性能测试**
   - 模拟大量访问请求
   - 检查数据库查询性能
   - 验证前端响应速度
   - 测试多站点并发统计

## 核心功能特性

### 📊 统计功能
- **总体概览**: 总访问量、独立IP数、今日访问、本周访问（按站点）
- **时间分析**: 按小时/天/周/月的访问趋势
- **IP详情**: IP地址列表、访问频率、首次/最后访问时间
- **地理分布**: 访问来源的国家和城市统计
- **实时监控**: 当前在线访客数、实时访问动态
- **多站点管理**: 支持用户管理多个网站的统计

### � 用户系统
**普通用户功能：**
- 用户注册（待审批机制）
- 登录认证
- 站点创建和管理
- 统计图标自定义
- 追踪代码生成
- 站点数据查看

**管理员功能：**
- 独立管理员登录入口
- 用户审批管理
- 用户权限控制（开通/关闭）
- 系统信息查看
- 全局站点统计查看
- 用户信息编辑

### 🌍 多语言支持
- 默认中文界面
- 英文语言包支持
- 一键切换语言
- 语言偏好保存

### 🔐 安全特性
- JWT身份验证
- 密码加密存储（bcrypt）
- 用户审批机制
- 角色权限控制
- 账户状态管理
- CORS配置
- 速率限制（防止滥用）

### 🎨 UI/UX特性
- 现代化深色主题设计
- 响应式布局（支持移动端）
- 平滑动画和过渡效果
- 实时数据更新
- 交互式图表和数据可视化
- 多语言界面（中文/英文）

### 🚀 技术亮点
- **RESTful API设计**: 清晰的资源导向架构
- **PostgreSQL高性能特性**:
  - 表分区（按月分区处理海量IP日志）
  - 复合索引优化查询性能
  - JSONB类型灵活存储配置
  - 外键约束保证数据完整性
- **Redis异步架构**:
  - 消息队列实现IP日志异步批量写入
  - 三级缓存策略（热点数据/历史数据/聚合数据）
  - 缓存预热和主动失效机制
- **预聚合优化**: stats_daily表预计算每日统计，避免实时扫描大量日志
- **异步Worker**: 独立的批量写入进程，降低主服务压力
- **Vue 3 Composition API**: 组件逻辑复用和代码组织
- **Pinia状态管理**: 轻量级、类型安全的状态管理
- **Vue Router路由管理**: SPA路由和权限守卫
- **Vue I18n国际化**: 中英文双语支持
- **组件化架构**: 可复用的UI组件库
- **多站点数据隔离**: 严格的用户和站点级别数据隔离
- **Docker容器化部署**: 一键启动所有服务，环境一致性
- **环境变量配置管理**: 灵活的配置管理

---

## 性能与扩展性

### 性能指标（预期）

基于PostgreSQL + Redis架构，系统预期性能如下：

| 指标 | 单机配置 | 说明 |
|------|---------|------|
| **请求吞吐量** | 5,000-10,000 请求/秒 | IP追踪异步写入，不阻塞主线程 |
| **数据库写入** | 500-1,000 条/秒 | 批量插入优化 |
| **Redis队列处理** | 10,000+ 条/秒 | 内存操作极快 |
| **统计查询响应** | 50-200ms | 使用缓存+预聚合 |
| **并发用户** | 1,000+ | 连接池+异步处理 |

**单机配置参考**: 4核CPU, 8GB RAM, SSD存储

### 扩展路径

**阶段1: 小规模（< 10个站点，< 10万/天访问）**
- 单机PostgreSQL + Redis
- 无需特殊优化
- 使用Docker Compose部署

**阶段2: 中等规模（10-100个站点，10万-100万/天访问）**
- PostgreSQL启用表分区
- Redis缓存全面启用
- stats_daily预聚合表
- 监控慢查询并优化索引

**阶段3: 大规模（> 100个站点，> 100万/天访问）**
- PostgreSQL主从复制（读写分离）
- Redis集群或哨兵模式
- 多个Worker实例处理队列
- CDN加速前端资源
- 考虑使用Nginx负载均衡

### 监控和维护

**关键监控指标**:
1. Redis队列长度（`LLEN IP_LOG_QUEUE`）
   - 正常：< 1000
   - 警告：> 5000（Worker处理能力不足）
2. PostgreSQL连接数
   - 最大连接数：100（默认）
   - 正常使用：< 20
3. 数据库查询性能
   - 慢查询日志（> 500ms）
4. 缓存命中率
   - 理想：> 80%

**日常维护**:
- 每月创建新的ip_logs分区
- 定期删除旧分区（如保留12个月数据）
- 监控磁盘空间
- 定期备份PostgreSQL数据库

---

## 部署建议

### 开发环境
使用Docker Compose一键启动：
```bash
docker-compose up -d
```

### 生产环境

**推荐架构**:
```
[Nginx] → [Node.js Backend] → [PostgreSQL]
                           → [Redis]
                           → [Worker进程]
```

**环境变量配置**（`.env`）:
```bash
NODE_ENV=production
PORT=3000

# PostgreSQL
DATABASE_URL=postgresql://user:password@postgres:5432/ip_statistics
POSTGRES_HOST=postgres
POSTGRES_PORT=5432
POSTGRES_DB=ip_statistics
POSTGRES_USER=ipstats
POSTGRES_PASSWORD=your_secure_password

# Redis
REDIS_HOST=redis
REDIS_PORT=6379
REDIS_PASSWORD=your_redis_password

# JWT
JWT_SECRET=your_very_long_random_secret_key_here
JWT_EXPIRES_IN=7d

# Worker配置
BATCH_SIZE=500
BATCH_INTERVAL=1000
```

**安全建议**:
1. 修改默认密码（PostgreSQL、Redis）
2. 使用强JWT密钥（至少32位随机字符）
3. 配置防火墙，仅开放必要端口
4. 定期更新依赖包（`npm audit fix`）
5. 启用HTTPS（使用Let's Encrypt免费证书）
6. 配置速率限制（express-rate-limit）

---

## 下一步行动

完成计划审查后，按照以下步骤实施：

1. **初始化项目结构**
   ```bash
   mkdir ip-stats-system && cd ip-stats-system
   npm init -y
   mkdir -p db/migrations workers middleware routes config utils client
   ```

2. **安装后端依赖**
   ```bash
   npm install express pg redis bcrypt jsonwebtoken geoip-lite cors dotenv
   npm install --save-dev nodemon
   ```

3. **创建数据库架构**
   - 编写 `db/schema.sql`
   - 使用Docker启动PostgreSQL
   - 执行SQL脚本初始化表结构

4. **实现核心功能**（按优先级）
   - P0: 用户认证系统（注册、登录、JWT）
   - P0: 站点管理API
   - P0: IP追踪中间件 + Redis队列
   - P0: 批量写入Worker
   - P1: 统计查询API + Redis缓存
   - P1: 管理员功能
   - P2: 前端仪表板
   - P2: 多语言支持

5. **测试和优化**
   - 功能测试
   - 性能测试（模拟高并发）
   - 安全测试
   - 监控部署

---

**实现计划版本**: v2.0 (PostgreSQL + Redis架构)
**最后更新**: 2026-01-17

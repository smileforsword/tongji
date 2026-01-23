-- IP统计系统数据库架构
-- PostgreSQL 15+

-- 创建数据库扩展
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- 1. 用户表 (users)
-- ============================================
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'user',  -- 'user' 或 'admin'
    status VARCHAR(20) NOT NULL DEFAULT 'pending',  -- 'pending', 'active', 'disabled'
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- 用户表索引
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_status ON users(status);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- 用户表触发器：自动更新 updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER users_updated_at_trigger
BEFORE UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- 2. 站点表 (sites)
-- ============================================
CREATE TABLE IF NOT EXISTS sites (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    url VARCHAR(500) NOT NULL,
    tracking_code VARCHAR(50) UNIQUE NOT NULL,  -- 唯一追踪代码
    icon_style JSONB DEFAULT '{"type": "default", "color": "#4F46E5", "size": "medium"}',  -- 图标样式配置
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- 站点表索引
CREATE INDEX IF NOT EXISTS idx_sites_user_id ON sites(user_id);
CREATE INDEX IF NOT EXISTS idx_sites_tracking_code ON sites(tracking_code);

-- 站点表触发器：自动更新 updated_at
CREATE TRIGGER sites_updated_at_trigger
BEFORE UPDATE ON sites
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- 3. IP访问日志表 (ip_logs) - 按月分区
-- ============================================
CREATE TABLE IF NOT EXISTS ip_logs (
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
    referrer_url TEXT,
    entry_url TEXT,
    visitor_id VARCHAR(64),
    session_id VARCHAR(64),
    is_new_visitor BOOLEAN DEFAULT FALSE,
    browser VARCHAR(100),
    PRIMARY KEY (id, visit_time)
) PARTITION BY RANGE (visit_time);

-- 创建2026年1月到12月的分区
CREATE TABLE IF NOT EXISTS ip_logs_2026_01 PARTITION OF ip_logs
    FOR VALUES FROM ('2026-01-01') TO ('2026-02-01');

CREATE TABLE IF NOT EXISTS ip_logs_2026_02 PARTITION OF ip_logs
    FOR VALUES FROM ('2026-02-01') TO ('2026-03-01');

CREATE TABLE IF NOT EXISTS ip_logs_2026_03 PARTITION OF ip_logs
    FOR VALUES FROM ('2026-03-01') TO ('2026-04-01');

CREATE TABLE IF NOT EXISTS ip_logs_2026_04 PARTITION OF ip_logs
    FOR VALUES FROM ('2026-04-01') TO ('2026-05-01');

CREATE TABLE IF NOT EXISTS ip_logs_2026_05 PARTITION OF ip_logs
    FOR VALUES FROM ('2026-05-01') TO ('2026-06-01');

CREATE TABLE IF NOT EXISTS ip_logs_2026_06 PARTITION OF ip_logs
    FOR VALUES FROM ('2026-06-01') TO ('2026-07-01');

CREATE TABLE IF NOT EXISTS ip_logs_2026_07 PARTITION OF ip_logs
    FOR VALUES FROM ('2026-07-01') TO ('2026-08-01');

CREATE TABLE IF NOT EXISTS ip_logs_2026_08 PARTITION OF ip_logs
    FOR VALUES FROM ('2026-08-01') TO ('2026-09-01');

CREATE TABLE IF NOT EXISTS ip_logs_2026_09 PARTITION OF ip_logs
    FOR VALUES FROM ('2026-09-01') TO ('2026-10-01');

CREATE TABLE IF NOT EXISTS ip_logs_2026_10 PARTITION OF ip_logs
    FOR VALUES FROM ('2026-10-01') TO ('2026-11-01');

CREATE TABLE IF NOT EXISTS ip_logs_2026_11 PARTITION OF ip_logs
    FOR VALUES FROM ('2026-11-01') TO ('2026-12-01');

CREATE TABLE IF NOT EXISTS ip_logs_2026_12 PARTITION OF ip_logs
    FOR VALUES FROM ('2026-12-01') TO ('2027-01-01');

-- IP日志表索引
CREATE INDEX IF NOT EXISTS idx_ip_logs_site_time ON ip_logs(site_id, visit_time DESC);
CREATE INDEX IF NOT EXISTS idx_ip_logs_ip ON ip_logs(ip_address);
CREATE INDEX IF NOT EXISTS idx_ip_logs_site_ip ON ip_logs(site_id, ip_address);

-- ============================================
-- 4. 每日预聚合统计表 (stats_daily)
-- ============================================
CREATE TABLE IF NOT EXISTS stats_daily (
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

-- 每日统计表索引
CREATE INDEX IF NOT EXISTS idx_stats_daily_site_date ON stats_daily(site_id, stat_date DESC);

-- ============================================
-- 5. 创建默认管理员账号
-- ============================================
-- 密码: admin123 (使用bcrypt加密，这里是预生成的hash)
-- 注意：生产环境中应该修改此密码
INSERT INTO users (username, password_hash, email, role, status)
VALUES ('admin', '$2b$10$vI8aWBnW3fID.ZQ4/zo1G.q1lRps.9cGLcZEiGDMVr5yUP1KUOYTa', 'admin@example.com', 'admin', 'active')
ON CONFLICT (username) DO NOTHING;

-- ============================================
-- 6. 辅助函数：生成唯一追踪代码
-- ============================================
CREATE OR REPLACE FUNCTION generate_tracking_code()
RETURNS TEXT AS $$
DECLARE
    new_code TEXT;
    code_exists BOOLEAN;
BEGIN
    LOOP
        -- 生成16位随机字符串
        new_code := UPPER(substring(md5(random()::text || clock_timestamp()::text) from 1 for 16));

        -- 检查是否已存在
        SELECT EXISTS(SELECT 1 FROM sites WHERE tracking_code = new_code) INTO code_exists;

        -- 如果不存在，退出循环
        IF NOT code_exists THEN
            EXIT;
        END IF;
    END LOOP;

    RETURN new_code;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- 7. 视图：站点统计概览
-- ============================================
CREATE OR REPLACE VIEW v_site_stats_overview AS
SELECT
    s.id AS site_id,
    s.name AS site_name,
    s.url AS site_url,
    u.username AS owner_username,
    COUNT(DISTINCT il.ip_address) AS total_unique_ips,
    COUNT(il.id) AS total_visits,
    COUNT(DISTINCT CASE
        WHEN il.visit_time >= CURRENT_DATE THEN il.ip_address
    END) AS today_unique_ips,
    COUNT(CASE
        WHEN il.visit_time >= CURRENT_DATE THEN il.id
    END) AS today_visits,
    MAX(il.visit_time) AS last_visit_time,
    s.created_at AS site_created_at
FROM sites s
LEFT JOIN users u ON s.user_id = u.id
LEFT JOIN ip_logs il ON s.id = il.site_id
GROUP BY s.id, s.name, s.url, u.username, s.created_at;

-- ============================================
-- 8. 数据库初始化完成
-- ============================================
-- 显示表结构信息
SELECT
    table_name,
    table_type
FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;

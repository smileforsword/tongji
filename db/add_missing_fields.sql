-- 为 ip_logs 表添加缺失的字段
-- 这些字段在代码中被使用但数据库中不存在

-- 添加 referrer_url 字段 (来源URL)
ALTER TABLE ip_logs ADD COLUMN IF NOT EXISTS referrer_url TEXT;

-- 添加 entry_url 字段 (入口URL)
ALTER TABLE ip_logs ADD COLUMN IF NOT EXISTS entry_url TEXT;

-- 添加 visitor_id 字段 (访客唯一标识)
ALTER TABLE ip_logs ADD COLUMN IF NOT EXISTS visitor_id VARCHAR(64);

-- 添加 session_id 字段 (会话标识)
ALTER TABLE ip_logs ADD COLUMN IF NOT EXISTS session_id VARCHAR(64);

-- 添加 is_new_visitor 字段 (是否新访客)
ALTER TABLE ip_logs ADD COLUMN IF NOT EXISTS is_new_visitor BOOLEAN DEFAULT FALSE;

-- 添加 browser 字段 (浏览器类型)
ALTER TABLE ip_logs ADD COLUMN IF NOT EXISTS browser VARCHAR(100);

-- 验证字段已添加
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'ip_logs'
ORDER BY ordinal_position;

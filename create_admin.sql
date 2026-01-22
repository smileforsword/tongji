-- 删除可能存在的旧管理员账号
DELETE FROM users WHERE username = 'admin';

-- 插入新的管理员账号
-- 密码: admin123
-- bcrypt hash (10 rounds): $2b$10$vI8aWBnW3fID.ZQ4/zo1G.q1lRps.9cGLcZEiGDMVr5yUP1KUOYTa
INSERT INTO users (username, password_hash, email, role, status, created_at)
VALUES (
    'admin',
    '$2b$10$vI8aWBnW3fID.ZQ4/zo1G.q1lRps.9cGLcZEiGDMVr5yUP1KUOYTa',
    'admin@example.com',
    'admin',
    'active',
    NOW()
);

-- 验证插入结果
SELECT id, username, email, role, status FROM users WHERE username = 'admin';

-- 检查是否有管理员账号
SELECT id, username, email, role, status, created_at
FROM users
WHERE role = 'admin';

-- 如果没有管理员，查看所有用户
SELECT id, username, email, role, status
FROM users;

-- 查看表结构
\d users

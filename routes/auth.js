const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { query } = require('../config/database');
const { delCache, CACHE_KEYS } = require('../config/redis');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

/**
 * POST /api/auth/register
 * 用户注册（需要管理员审批）
 */
router.post('/register', async (req, res) => {
  try {
    const { username, password, email } = req.body;

    // 验证输入
    if (!username || !password || !email) {
      return res.status(400).json({ error: '请提供用户名、密码和邮箱' });
    }

    // 验证邮箱格式
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: '邮箱格式不正确' });
    }

    // 验证密码长度
    if (password.length < 6) {
      return res.status(400).json({ error: '密码长度至少6位' });
    }

    // 检查用户名是否已存在
    const existingUser = await query(
      'SELECT id FROM users WHERE username = $1',
      [username]
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({ error: '用户名已存在' });
    }

    // 检查邮箱是否已存在
    const existingEmail = await query(
      'SELECT id FROM users WHERE email = $1',
      [email]
    );

    if (existingEmail.rows.length > 0) {
      return res.status(409).json({ error: '邮箱已被注册' });
    }

    // 加密密码
    const passwordHash = await bcrypt.hash(password, 10);

    // 创建用户（状态为pending，等待管理员审批）
    const result = await query(
      `INSERT INTO users (username, password_hash, email, role, status)
       VALUES ($1, $2, $3, 'user', 'pending')
       RETURNING id, username, email, role, status, created_at`,
      [username, passwordHash, email]
    );

    await delCache(CACHE_KEYS.adminUsersList());

    res.status(201).json({
      message: '注册成功，请等待管理员审批',
      user: result.rows[0],
    });
  } catch (error) {
    console.error('注册错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

/**
 * POST /api/auth/login
 * 普通用户登录
 */
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    // 验证输入
    if (!username || !password) {
      return res.status(400).json({ error: '请提供用户名和密码' });
    }

    // 查询用户
    const result = await query(
      'SELECT id, username, email, password_hash, role, status FROM users WHERE username = $1',
      [username]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: '用户名或密码错误' });
    }

    const user = result.rows[0];

    // 检查用户角色（普通用户登录不允许管理员账号）
    if (user.role === 'admin') {
      return res.status(403).json({ error: '管理员请使用管理员登录入口' });
    }

    // 检查账户状态
    if (user.status === 'pending') {
      return res.status(403).json({ error: '账户待审核，请等待管理员审批' });
    }

    if (user.status === 'disabled') {
      return res.status(403).json({ error: '账户已被禁用' });
    }

    // 验证密码
    const passwordMatch = await bcrypt.compare(password, user.password_hash);

    if (!passwordMatch) {
      return res.status(401).json({ error: '用户名或密码错误' });
    }

    // 生成JWT token
    const token = jwt.sign(
      { userId: user.id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    res.json({
      message: '登录成功',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('登录错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

/**
 * POST /api/auth/admin/login
 * 管理员登录（独立入口）
 */
router.post('/admin/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    // 验证输入
    if (!username || !password) {
      return res.status(400).json({ error: '请提供用户名和密码' });
    }

    // 查询管理员用户
    const result = await query(
      'SELECT id, username, email, password_hash, role, status FROM users WHERE username = $1 AND role = $2',
      [username, 'admin']
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: '用户名或密码错误' });
    }

    const admin = result.rows[0];

    // 检查账户状态
    if (admin.status === 'disabled') {
      return res.status(403).json({ error: '账户已被禁用' });
    }

    // 验证密码
    const passwordMatch = await bcrypt.compare(password, admin.password_hash);

    if (!passwordMatch) {
      return res.status(401).json({ error: '用户名或密码错误' });
    }

    // 生成JWT token
    const token = jwt.sign(
      { userId: admin.id, username: admin.username, role: admin.role },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    res.json({
      message: '管理员登录成功',
      token,
      user: {
        id: admin.id,
        username: admin.username,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    console.error('管理员登录错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

module.exports = router;

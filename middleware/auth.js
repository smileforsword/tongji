const jwt = require('jsonwebtoken');
const { query } = require('../config/database');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_key';

/**
 * JWT认证中间件
 * 验证请求头中的JWT token
 */
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({ error: '未提供认证令牌' });
    }

    // 验证token
    jwt.verify(token, JWT_SECRET, async (err, decoded) => {
      if (err) {
        return res.status(403).json({ error: '无效的认证令牌' });
      }

      // 查询用户信息
      const result = await query(
        'SELECT id, username, email, role, status FROM users WHERE id = $1',
        [decoded.userId]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: '用户不存在' });
      }

      const user = result.rows[0];

      // 检查用户状态
      if (user.status === 'disabled') {
        return res.status(403).json({ error: '账户已被禁用' });
      }

      if (user.status === 'pending') {
        return res.status(403).json({ error: '账户待审核' });
      }

      // 将用户信息附加到请求对象
      req.user = user;
      next();
    });
  } catch (error) {
    console.error('认证错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};

/**
 * 管理员权限检查中间件
 * 必须在authenticateToken之后使用
 */
const requireAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: '未认证' });
  }

  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: '需要管理员权限' });
  }

  next();
};

/**
 * 普通用户权限检查中间件
 * 必须在authenticateToken之后使用
 */
const requireUser = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: '未认证' });
  }

  if (req.user.role !== 'user' && req.user.role !== 'admin') {
    return res.status(403).json({ error: '权限不足' });
  }

  next();
};

/**
 * 站点所有权验证中间件
 * 验证用户是否拥有指定的站点（管理员例外）
 */
const verifySiteOwnership = async (req, res, next) => {
  try {
    const siteId = req.params.siteId || req.params.id;
    const userId = req.user.id;

    // 管理员可以访问所有站点
    if (req.user.role === 'admin') {
      return next();
    }

    // 查询站点所有权
    const result = await query(
      'SELECT id FROM sites WHERE id = $1 AND user_id = $2',
      [siteId, userId]
    );

    if (result.rows.length === 0) {
      return res.status(403).json({ error: '无权访问此站点' });
    }

    next();
  } catch (error) {
    console.error('站点所有权验证错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};

module.exports = {
  authenticateToken,
  requireAdmin,
  requireUser,
  verifySiteOwnership,
};

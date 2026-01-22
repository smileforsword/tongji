const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const { query } = require('../config/database');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { getCache, setCache, delCache, CACHE_KEYS, CACHE_TTL } = require('../config/redis');
const os = require('os');

/**
 * GET /api/admin/users
 * 获取所有用户列表
 */
router.get('/users', authenticateToken, requireAdmin, async (req, res) => {
  try {
    // 尝试从缓存获取
    const cacheKey = CACHE_KEYS.adminUsersList();
    const cached = await getCache(cacheKey);
    if (cached) {
      return res.json(cached);
    }

    const result = await query(
      `SELECT id, username, email, role, status, created_at, updated_at
       FROM users
       ORDER BY created_at DESC`
    );

    const users = result.rows;

    // 缓存结果
    await setCache(cacheKey, { users }, CACHE_TTL.ADMIN);

    res.json({ users });
  } catch (error) {
    console.error('获取用户列表错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

/**
 * PUT /api/admin/users/:id
 * 修改用户信息
 */
router.put('/users/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { username, email, password } = req.body;

    // 构建更新字段
    const updates = [];
    const values = [];
    let paramIndex = 1;

    if (username) {
      updates.push(`username = $${paramIndex++}`);
      values.push(username);
    }

    if (email) {
      updates.push(`email = $${paramIndex++}`);
      values.push(email);
    }

    if (password) {
      const passwordHash = await bcrypt.hash(password, 10);
      updates.push(`password_hash = $${paramIndex++}`);
      values.push(passwordHash);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: '没有提供要更新的字段' });
    }

    updates.push(`updated_at = NOW()`);
    values.push(id);

    // 执行更新
    const result = await query(
      `UPDATE users
       SET ${updates.join(', ')}
       WHERE id = $${paramIndex}
       RETURNING id, username, email, role, status, updated_at`,
      values
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: '用户不存在' });
    }

    // 清除缓存
    await delCache(CACHE_KEYS.adminUsersList());

    res.json({
      message: '用户信息更新成功',
      user: result.rows[0],
    });
  } catch (error) {
    console.error('更新用户信息错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

/**
 * POST /api/admin/users/:id/approve
 * 审批用户注册
 */
router.post('/users/:id/approve', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { approved } = req.body; // true: 通过, false: 拒绝

    if (typeof approved !== 'boolean') {
      return res.status(400).json({ error: '请指定审批结果' });
    }

    if (approved) {
      // 通过审批，将状态改为active
      const result = await query(
        `UPDATE users
         SET status = 'active', updated_at = NOW()
         WHERE id = $1 AND status = 'pending'
         RETURNING id, username, email, status`,
        [id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: '用户不存在或状态不是待审批' });
      }

      // 清除缓存
      await delCache(CACHE_KEYS.adminUsersList());

      res.json({
        message: '用户审批通过',
        user: result.rows[0],
      });
    } else {
      // 拒绝审批，删除用户
      const result = await query(
        'DELETE FROM users WHERE id = $1 AND status = $2 RETURNING username',
        [id, 'pending']
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: '用户不存在或状态不是待审批' });
      }

      // 清除缓存
      await delCache(CACHE_KEYS.adminUsersList());

      res.json({
        message: '用户审批拒绝，已删除',
      });
    }
  } catch (error) {
    console.error('审批用户错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

/**
 * POST /api/admin/users/:id/toggle-status
 * 开通/关闭用户权限
 */
router.post('/users/:id/toggle-status', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    // 获取当前状态
    const currentUser = await query(
      'SELECT status FROM users WHERE id = $1',
      [id]
    );

    if (currentUser.rows.length === 0) {
      return res.status(404).json({ error: '用户不存在' });
    }

    const currentStatus = currentUser.rows[0].status;

    // 切换状态
    let newStatus;
    if (currentStatus === 'active') {
      newStatus = 'disabled';
    } else if (currentStatus === 'disabled') {
      newStatus = 'active';
    } else {
      return res.status(400).json({ error: '待审批用户无法切换状态' });
    }

    // 更新状态
    const result = await query(
      `UPDATE users
       SET status = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING id, username, status`,
      [newStatus, id]
    );

    // 清除缓存
    await delCache(CACHE_KEYS.adminUsersList());

    res.json({
      message: `用户已${newStatus === 'active' ? '开通' : '关闭'}`,
      user: result.rows[0],
    });
  } catch (error) {
    console.error('切换用户状态错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

/**
 * GET /api/admin/system
 * 获取系统服务器信息
 */
router.get('/system', authenticateToken, requireAdmin, async (req, res) => {
  try {
    // 尝试从缓存获取
    const cacheKey = CACHE_KEYS.adminSystemInfo();
    const cached = await getCache(cacheKey);
    if (cached) {
      return res.json(cached);
    }

    // 系统信息
    const systemInfo = {
      platform: os.platform(),
      arch: os.arch(),
      cpus: os.cpus().length,
      totalMemory: Math.round(os.totalmem() / 1024 / 1024 / 1024 * 100) / 100, // GB
      freeMemory: Math.round(os.freemem() / 1024 / 1024 / 1024 * 100) / 100, // GB
      uptime: Math.round(os.uptime() / 3600 * 100) / 100, // hours
      nodeVersion: process.version,
    };

    // 数据库统计
    const dbStats = await query(`
      SELECT
        (SELECT COUNT(*) FROM users) as total_users,
        (SELECT COUNT(*) FROM users WHERE status = 'active') as active_users,
        (SELECT COUNT(*) FROM users WHERE status = 'pending') as pending_users,
        (SELECT COUNT(*) FROM sites) as total_sites,
        (SELECT COUNT(*) FROM ip_logs) as total_logs
    `);

    const info = {
      system: systemInfo,
      database: {
        totalUsers: parseInt(dbStats.rows[0].total_users),
        activeUsers: parseInt(dbStats.rows[0].active_users),
        pendingUsers: parseInt(dbStats.rows[0].pending_users),
        totalSites: parseInt(dbStats.rows[0].total_sites),
        totalLogs: parseInt(dbStats.rows[0].total_logs),
      },
    };

    // 缓存结果
    await setCache(cacheKey, info, CACHE_TTL.ADMIN);

    res.json(info);
  } catch (error) {
    console.error('获取系统信息错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

/**
 * GET /api/admin/sites
 * 获取所有站点统计
 */
router.get('/sites', authenticateToken, requireAdmin, async (req, res) => {
  try {
    // 尝试从缓存获取
    const cacheKey = CACHE_KEYS.adminSitesAll();
    const cached = await getCache(cacheKey);
    if (cached) {
      return res.json(cached);
    }

    // 查询所有站点及其统计
    const result = await query(`
      SELECT
        s.id,
        s.name,
        s.url,
        s.tracking_code,
        s.created_at,
        u.username as owner_username,
        u.email as owner_email,
        COUNT(DISTINCT il.ip_address) as unique_ips,
        COUNT(il.id) as total_visits,
        MAX(il.visit_time) as last_visit
      FROM sites s
      LEFT JOIN users u ON s.user_id = u.id
      LEFT JOIN ip_logs il ON s.id = il.site_id
      GROUP BY s.id, s.name, s.url, s.tracking_code, s.created_at, u.username, u.email
      ORDER BY total_visits DESC
    `);

    const sites = result.rows.map(row => ({
      id: row.id,
      name: row.name,
      url: row.url,
      trackingCode: row.tracking_code,
      createdAt: row.created_at,
      ownerUsername: row.owner_username,
      ownerEmail: row.owner_email,
      uniqueIps: parseInt(row.unique_ips || 0),
      totalVisits: parseInt(row.total_visits || 0),
      lastVisit: row.last_visit,
    }));

    // 缓存结果
    await setCache(cacheKey, { sites }, CACHE_TTL.ADMIN);

    res.json({ sites });
  } catch (error) {
    console.error('获取所有站点统计错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

/**
 * DELETE /api/admin/users/:id
 * 删除用户（管理员权限）
 */
router.delete('/users/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    // 防止删除自己
    if (parseInt(id) === req.user.id) {
      return res.status(400).json({ error: '不能删除自己的账号' });
    }

    // 删除用户（级联删除相关站点和数据）
    const result = await query(
      'DELETE FROM users WHERE id = $1 RETURNING username',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: '用户不存在' });
    }

    // 清除缓存
    await delCache(CACHE_KEYS.adminUsersList());
    await delCache(CACHE_KEYS.adminSitesAll());

    res.json({
      message: '用户删除成功',
    });
  } catch (error) {
    console.error('删除用户错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

module.exports = router;

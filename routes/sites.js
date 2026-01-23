const express = require('express');
const router = express.Router();
const { query } = require('../config/database');
const { authenticateToken, requireUser } = require('../middleware/auth');
const { delCachePattern } = require('../config/redis');
const crypto = require('crypto');

/**
 * GET /api/sites
 * 获取当前用户的站点列表
 */
router.get('/', authenticateToken, requireUser, async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await query(
      `SELECT id, name, url, tracking_code, icon_style, created_at, updated_at
       FROM sites
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [userId]
    );

    res.json({
      sites: result.rows,
    });
  } catch (error) {
    console.error('获取站点列表错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

/**
 * POST /api/sites
 * 创建新站点
 */
router.post('/', authenticateToken, requireUser, async (req, res) => {
  try {
    const { name, url } = req.body;
    const userId = req.user.id;

    // 验证输入
    if (!name || !url) {
      return res.status(400).json({ error: '请提供站点名称和URL' });
    }

    // 生成唯一追踪代码
    const trackingCode = crypto.randomBytes(8).toString('hex').toUpperCase();

    // 默认图标样式
    const iconStyle = {
      type: 'default',
      color: '#4F46E5',
      size: 'medium',
    };

    // 创建站点
    const result = await query(
      `INSERT INTO sites (user_id, name, url, tracking_code, icon_style)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, url, tracking_code, icon_style, created_at`,
      [userId, name, url, trackingCode, JSON.stringify(iconStyle)]
    );

    res.status(201).json({
      message: '站点创建成功',
      site: result.rows[0],
    });
  } catch (error) {
    console.error('创建站点错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

/**
 * PUT /api/sites/:id
 * 更新站点信息
 */
router.put('/:id', authenticateToken, requireUser, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, url } = req.body;
    const userId = req.user.id;

    // 验证站点所有权
    const siteCheck = await query(
      'SELECT id FROM sites WHERE id = $1 AND user_id = $2',
      [id, userId]
    );

    if (siteCheck.rows.length === 0) {
      return res.status(403).json({ error: '无权访问此站点' });
    }

    // 更新站点
    const result = await query(
      `UPDATE sites
       SET name = COALESCE($1, name),
           url = COALESCE($2, url),
           updated_at = NOW()
       WHERE id = $3
       RETURNING id, name, url, tracking_code, icon_style, updated_at`,
      [name, url, id]
    );

    // 清除相关缓存
    await delCachePattern(`stats:site:${id}:*`);

    res.json({
      message: '站点更新成功',
      site: result.rows[0],
    });
  } catch (error) {
    console.error('更新站点错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

/**
 * DELETE /api/sites/:id
 * 删除站点
 */
router.delete('/:id', authenticateToken, requireUser, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // 验证站点所有权
    const siteCheck = await query(
      'SELECT id FROM sites WHERE id = $1 AND user_id = $2',
      [id, userId]
    );

    if (siteCheck.rows.length === 0) {
      return res.status(403).json({ error: '无权访问此站点' });
    }

    // 删除站点（级联删除相关数据）
    await query('DELETE FROM sites WHERE id = $1', [id]);

    // 清除相关缓存
    await delCachePattern(`stats:site:${id}:*`);

    res.json({
      message: '站点删除成功',
    });
  } catch (error) {
    console.error('删除站点错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

/**
 * PUT /api/sites/:id/icon
 * 修改统计图标样式
 */
router.put('/:id/icon', authenticateToken, requireUser, async (req, res) => {
  try {
    const { id } = req.params;
    const { type, color, size } = req.body;
    const userId = req.user.id;

    // 验证站点所有权
    const siteCheck = await query(
      'SELECT id FROM sites WHERE id = $1 AND user_id = $2',
      [id, userId]
    );

    if (siteCheck.rows.length === 0) {
      return res.status(403).json({ error: '无权访问此站点' });
    }

    // 构建图标样式对象
    const iconStyle = {
      type: type || 'default',
      color: color || '#4F46E5',
      size: size || 'medium',
    };

    // 更新图标样式
    const result = await query(
      `UPDATE sites
       SET icon_style = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING id, icon_style`,
      [JSON.stringify(iconStyle), id]
    );

    res.json({
      message: '图标样式更新成功',
      iconStyle: result.rows[0].icon_style,
    });
  } catch (error) {
    console.error('更新图标样式错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

/**
 * GET /api/sites/:id/tracking-code
 * 获取统计JS代码
 */
router.get('/:id/tracking-code', authenticateToken, requireUser, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // 验证站点所有权
    const result = await query(
      'SELECT tracking_code, icon_style FROM sites WHERE id = $1 AND user_id = $2',
      [id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(403).json({ error: '无权访问此站点' });
    }

    const { tracking_code, icon_style } = result.rows[0];
    const serverUrl = process.env.SERVER_URL || 'http://localhost:3000';
    const iconType = icon_style?.type || 'dot';
    const iconColor = icon_style?.color || '#4F46E5';
    const iconSize = icon_style?.size || 'medium';

    // 生成追踪代码（JS文件 + 图片兜底）
    const trackingScript = `<!-- IP统计追踪代码 -->
<script async
  src="${serverUrl}/track.js?siteId=${id}&code=${tracking_code}"
  data-icon-type="${iconType}"
  data-icon-color="${iconColor}"
  data-icon-size="${iconSize}"
></script>
<noscript>
  <img src="${serverUrl}/track?siteId=${id}&code=${tracking_code}" alt="" width="1" height="1" />
</noscript>`;

    res.json({
      trackingCode: tracking_code,
      trackingScript: trackingScript,
      instructions: '将上述代码复制到您的网站HTML中，放在</body>标签之前',
    });
  } catch (error) {
    console.error('获取追踪代码错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

module.exports = router;

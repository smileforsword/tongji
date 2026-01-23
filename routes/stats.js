const express = require('express');
const router = express.Router();
const { query } = require('../config/database');
const { authenticateToken, verifySiteOwnership } = require('../middleware/auth');
const { getCache, setCache, CACHE_KEYS, CACHE_TTL } = require('../config/redis');

/**
 * GET /api/stats/:siteId/overview
 * 获取站点总体统计
 */
router.get('/:siteId/overview', authenticateToken, verifySiteOwnership, async (req, res) => {
  try {
    const { siteId } = req.params;

    // 尝试从缓存获取
    const cacheKey = CACHE_KEYS.siteOverview(siteId);
    const cached = await getCache(cacheKey);
    if (cached) {
      return res.json(cached);
    }

    // 总访问量和独立IP数
    const totalResult = await query(
      `SELECT
        COUNT(*) as total_visits,
        COUNT(DISTINCT ip_address) as unique_ips
       FROM ip_logs
       WHERE site_id = $1`,
      [siteId]
    );

    // 今日访问量和独立IP数
    const todayResult = await query(
      `SELECT
        COUNT(*) as today_visits,
        COUNT(DISTINCT ip_address) as today_unique_ips
       FROM ip_logs
       WHERE site_id = $1 AND visit_time >= CURRENT_DATE`,
      [siteId]
    );

    // 本周访问量
    const weekResult = await query(
      `SELECT COUNT(*) as week_visits
       FROM ip_logs
       WHERE site_id = $1 AND visit_time >= CURRENT_DATE - INTERVAL '7 days'`,
      [siteId]
    );

    // 本月访问量
    const monthResult = await query(
      `SELECT COUNT(*) as month_visits
       FROM ip_logs
       WHERE site_id = $1 AND visit_time >= CURRENT_DATE - INTERVAL '30 days'`,
      [siteId]
    );

    const newVisitorResult = await query(
      `SELECT COUNT(*) as new_visitors
       FROM ip_logs
       WHERE site_id = $1 AND is_new_visitor = true`,
      [siteId]
    );

    const avgDurationResult = await query(
      `SELECT AVG(duration) as avg_duration FROM (
        SELECT
          session_id,
          EXTRACT(EPOCH FROM (MAX(visit_time) - MIN(visit_time))) as duration
        FROM ip_logs
        WHERE site_id = $1 AND session_id IS NOT NULL
        GROUP BY session_id
      ) as session_durations`,
      [siteId]
    );

    const overview = {
      totalVisits: parseInt(totalResult.rows[0].total_visits),
      uniqueIps: parseInt(totalResult.rows[0].unique_ips),
      todayVisits: parseInt(todayResult.rows[0].today_visits),
      todayUniqueIps: parseInt(todayResult.rows[0].today_unique_ips),
      weekVisits: parseInt(weekResult.rows[0].week_visits),
      monthVisits: parseInt(monthResult.rows[0].month_visits),
      newVisitors: parseInt(newVisitorResult.rows[0].new_visitors),
      avgVisitDuration: avgDurationResult.rows[0].avg_duration
        ? Math.round(parseFloat(avgDurationResult.rows[0].avg_duration))
        : 0,
    };

    // 缓存结果
    await setCache(cacheKey, overview, CACHE_TTL.L1_HOT);

    res.json(overview);
  } catch (error) {
    console.error('获取总体统计错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

/**
 * GET /api/stats/:siteId/timeline
 * 获取时间序列数据
 * 查询参数: range (7d, 30d, 90d)
 */
router.get('/:siteId/timeline', authenticateToken, verifySiteOwnership, async (req, res) => {
  try {
    const { siteId } = req.params;
    const { range = '7d' } = req.query;

    // 尝试从缓存获取
    const cacheKey = CACHE_KEYS.siteTimeline(siteId, range);
    const cached = await getCache(cacheKey);
    if (cached) {
      return res.json(cached);
    }

    // 根据范围确定间隔
    let interval;
    let days;
    switch (range) {
      case '7d':
        interval = '1 day';
        days = 7;
        break;
      case '30d':
        interval = '1 day';
        days = 30;
        break;
      case '90d':
        interval = '1 day';
        days = 90;
        break;
      default:
        interval = '1 day';
        days = 7;
    }

    // 查询时间序列数据
    const result = await query(
      `SELECT
        DATE(visit_time) as date,
        COUNT(*) as visits,
        COUNT(DISTINCT ip_address) as unique_ips
       FROM ip_logs
       WHERE site_id = $1 AND visit_time >= CURRENT_DATE - INTERVAL '${days} days'
       GROUP BY DATE(visit_time)
       ORDER BY date ASC`,
      [siteId]
    );

    const timeline = result.rows.map(row => ({
      date: row.date,
      visits: parseInt(row.visits),
      uniqueIps: parseInt(row.unique_ips),
    }));

    // 缓存结果
    await setCache(cacheKey, timeline, CACHE_TTL.L2_HISTORICAL);

    res.json(timeline);
  } catch (error) {
    console.error('获取时间序列数据错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

/**
 * GET /api/stats/:siteId/ips
 * 获取IP列表及访问详情
 */
router.get('/:siteId/ips', authenticateToken, verifySiteOwnership, async (req, res) => {
  try {
    const { siteId } = req.params;
    const { limit = 100 } = req.query;

    // 查询IP列表
    const result = await query(
      `WITH ip_stats AS (
        SELECT
          ip_address,
          COUNT(*) AS visit_count,
          MAX(visit_time) AS last_visit,
          MIN(visit_time) AS first_visit,
          MAX(country) FILTER (WHERE country IS NOT NULL) AS country,
          MAX(city) FILTER (WHERE city IS NOT NULL) AS city
        FROM ip_logs
        WHERE site_id = $1
        GROUP BY ip_address
        ORDER BY visit_count DESC
        LIMIT $2
      ),
      latest_logs AS (
        SELECT DISTINCT ON (ip_address)
          ip_address,
          referrer_url,
          entry_url,
          browser,
          is_new_visitor
        FROM ip_logs
        WHERE site_id = $1
        ORDER BY ip_address, visit_time DESC
      ),
      avg_durations AS (
        SELECT ip_address, AVG(duration) AS avg_duration
        FROM (
          SELECT
            ip_address,
            session_id,
            EXTRACT(EPOCH FROM (MAX(visit_time) - MIN(visit_time))) AS duration
          FROM ip_logs
          WHERE site_id = $1 AND session_id IS NOT NULL
          GROUP BY ip_address, session_id
        ) AS sessions
        GROUP BY ip_address
      )
      SELECT
        s.ip_address,
        s.visit_count,
        s.last_visit,
        s.first_visit,
        s.country,
        s.city,
        l.referrer_url,
        l.entry_url,
        l.browser,
        l.is_new_visitor,
        d.avg_duration
      FROM ip_stats s
      LEFT JOIN latest_logs l ON l.ip_address = s.ip_address
      LEFT JOIN avg_durations d ON d.ip_address = s.ip_address
      ORDER BY s.visit_count DESC`,
      [siteId, limit]
    );

    const ips = result.rows.map(row => ({
      ipAddress: row.ip_address,
      visitCount: parseInt(row.visit_count),
      lastVisit: row.last_visit,
      firstVisit: row.first_visit,
      country: row.country,
      city: row.city,
      referrerUrl: row.referrer_url,
      entryUrl: row.entry_url,
      browser: row.browser,
      isNewVisitor: row.is_new_visitor,
      avgVisitDuration: row.avg_duration ? Math.round(parseFloat(row.avg_duration)) : 0,
    }));

    res.json(ips);
  } catch (error) {
    console.error('获取IP列表错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

/**
 * GET /api/stats/:siteId/ips/:ip
 * 获取指定IP的详情
 */
router.get('/:siteId/ips/:ip', authenticateToken, verifySiteOwnership, async (req, res) => {
  try {
    const { siteId } = req.params;
    const ip = decodeURIComponent(req.params.ip);

    const result = await query(
      `WITH ip_stats AS (
        SELECT
          ip_address,
          COUNT(*) AS visit_count,
          MAX(visit_time) AS last_visit,
          MIN(visit_time) AS first_visit,
          MAX(country) FILTER (WHERE country IS NOT NULL) AS country,
          MAX(city) FILTER (WHERE city IS NOT NULL) AS city
        FROM ip_logs
        WHERE site_id = $1 AND ip_address::text = $2
        GROUP BY ip_address
      ),
      latest_log AS (
        SELECT referrer_url, entry_url, browser, is_new_visitor
        FROM ip_logs
        WHERE site_id = $1 AND ip_address::text = $2
        ORDER BY visit_time DESC
        LIMIT 1
      ),
      avg_duration AS (
        SELECT AVG(duration) AS avg_duration
        FROM (
          SELECT
            session_id,
            EXTRACT(EPOCH FROM (MAX(visit_time) - MIN(visit_time))) AS duration
          FROM ip_logs
          WHERE site_id = $1 AND ip_address::text = $2 AND session_id IS NOT NULL
          GROUP BY session_id
        ) AS sessions
      )
      SELECT
        s.ip_address,
        s.visit_count,
        s.last_visit,
        s.first_visit,
        s.country,
        s.city,
        l.referrer_url,
        l.entry_url,
        l.browser,
        l.is_new_visitor,
        d.avg_duration
      FROM ip_stats s
      LEFT JOIN latest_log l ON true
      LEFT JOIN avg_duration d ON true`,
      [siteId, ip]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'IP not found' });
    }

    const row = result.rows[0];
    res.json({
      ipAddress: row.ip_address,
      visitCount: parseInt(row.visit_count),
      lastVisit: row.last_visit,
      firstVisit: row.first_visit,
      country: row.country,
      city: row.city,
      referrerUrl: row.referrer_url,
      entryUrl: row.entry_url,
      browser: row.browser,
      isNewVisitor: row.is_new_visitor,
      avgVisitDuration: row.avg_duration ? Math.round(parseFloat(row.avg_duration)) : 0,
    });
  } catch (error) {
    console.error('获取IP详情错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

/**
 * GET /api/stats/:siteId/sources
 * 获取来源页面统计
 */
router.get('/:siteId/sources', authenticateToken, verifySiteOwnership, async (req, res) => {
  try {
    const { siteId } = req.params;
    const { limit = 10 } = req.query;

    const result = await query(
      `SELECT
        COALESCE(NULLIF(referrer_url, ''), 'Direct / None') AS source,
        COUNT(*) AS visit_count,
        COUNT(DISTINCT ip_address) AS unique_ips
       FROM ip_logs
       WHERE site_id = $1
       GROUP BY COALESCE(NULLIF(referrer_url, ''), 'Direct / None')
       ORDER BY visit_count DESC
       LIMIT $2`,
      [siteId, limit]
    );

    res.json(result.rows.map(row => ({
      source: row.source,
      visitCount: parseInt(row.visit_count),
      uniqueIps: parseInt(row.unique_ips),
    })));
  } catch (error) {
    console.error('获取来源统计错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

/**
 * GET /api/stats/:siteId/browsers
 * 获取浏览器分布
 */
router.get('/:siteId/browsers', authenticateToken, verifySiteOwnership, async (req, res) => {
  try {
    const { siteId } = req.params;
    const { limit = 10 } = req.query;

    const result = await query(
      `SELECT
        COALESCE(NULLIF(browser, ''), 'Unknown') AS browser,
        COUNT(*) AS visit_count,
        COUNT(DISTINCT ip_address) AS unique_ips
       FROM ip_logs
       WHERE site_id = $1
       GROUP BY COALESCE(NULLIF(browser, ''), 'Unknown')
       ORDER BY visit_count DESC
       LIMIT $2`,
      [siteId, limit]
    );

    res.json(result.rows.map(row => ({
      browser: row.browser,
      visitCount: parseInt(row.visit_count),
      uniqueIps: parseInt(row.unique_ips),
    })));
  } catch (error) {
    console.error('获取浏览器分布错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

/**
 * GET /api/stats/:siteId/locations
 * 获取地理位置分布
 */
router.get('/:siteId/locations', authenticateToken, verifySiteOwnership, async (req, res) => {
  try {
    const { siteId } = req.params;

    // 尝试从缓存获取
    const cacheKey = CACHE_KEYS.siteLocations(siteId);
    const cached = await getCache(cacheKey);
    if (cached) {
      return res.json(cached);
    }

    // 查询国家分布
    const countryResult = await query(
      `SELECT
        country,
        COUNT(*) as visit_count,
        COUNT(DISTINCT ip_address) as unique_ips
       FROM ip_logs
       WHERE site_id = $1
       GROUP BY country
       ORDER BY visit_count DESC
       LIMIT 20`,
      [siteId]
    );

    // 查询城市分布
    const cityResult = await query(
      `SELECT
        city,
        country,
        COUNT(*) as visit_count
       FROM ip_logs
       WHERE site_id = $1 AND city IS NOT NULL
       GROUP BY city, country
       ORDER BY visit_count DESC
       LIMIT 20`,
      [siteId]
    );

    const locations = {
      countries: countryResult.rows.map(row => ({
        country: row.country,
        visitCount: parseInt(row.visit_count),
        uniqueIps: parseInt(row.unique_ips),
      })),
      cities: cityResult.rows.map(row => ({
        city: row.city,
        country: row.country,
        visitCount: parseInt(row.visit_count),
      })),
    };

    // 缓存结果
    await setCache(cacheKey, locations, CACHE_TTL.L2_HISTORICAL);

    res.json(locations);
  } catch (error) {
    console.error('获取地理位置分布错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

/**
 * GET /api/stats/:siteId/realtime
 * 获取实时在线访客（最近5分钟）
 */
router.get('/:siteId/realtime', authenticateToken, verifySiteOwnership, async (req, res) => {
  try {
    const { siteId } = req.params;

    // 尝试从缓存获取
    const cacheKey = CACHE_KEYS.siteRealtime(siteId);
    const cached = await getCache(cacheKey);
    if (cached) {
      return res.json(cached);
    }

    // 查询最近5分钟的访客
    const result = await query(
      `SELECT
        COUNT(DISTINCT ip_address) as online_visitors,
        COUNT(*) as recent_visits
       FROM ip_logs
       WHERE site_id = $1 AND visit_time >= NOW() - INTERVAL '5 minutes'`,
      [siteId]
    );

    const realtime = {
      onlineVisitors: parseInt(result.rows[0].online_visitors),
      recentVisits: parseInt(result.rows[0].recent_visits),
    };

    // 缓存结果（TTL短）
    await setCache(cacheKey, realtime, 30); // 30秒

    res.json(realtime);
  } catch (error) {
    console.error('获取实时数据错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

/**
 * GET /api/stats/:siteId/top-pages
 * 获取热门页面
 */
router.get('/:siteId/top-pages', authenticateToken, verifySiteOwnership, async (req, res) => {
  try {
    const { siteId } = req.params;
    const { limit = 20 } = req.query;

    // 查询热门页面
    const result = await query(
      `SELECT
        url_path,
        COUNT(*) as visit_count,
        COUNT(DISTINCT ip_address) as unique_visitors
       FROM ip_logs
       WHERE site_id = $1 AND url_path IS NOT NULL
       GROUP BY url_path
       ORDER BY visit_count DESC
       LIMIT $2`,
      [siteId, limit]
    );

    const topPages = result.rows.map(row => ({
      urlPath: row.url_path,
      visitCount: parseInt(row.visit_count),
      uniqueVisitors: parseInt(row.unique_visitors),
    }));

    res.json(topPages);
  } catch (error) {
    console.error('获取热门页面错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

module.exports = router;

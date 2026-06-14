const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const { testConnection } = require('./config/database');
const { connectRedis } = require('./config/redis');
const ipTrackerMiddleware = require('./middleware/ipTracker');
const { validateTrackingCode, buildLogData, enqueueTrackingLog } = require('./utils/tracking');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// ============================================
// 中间件配置
// ============================================

// CORS配置
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true,
}));

// JSON解析
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// IP追踪中间件（记录所有请求）
app.use(ipTrackerMiddleware);

// 速率限制（防止滥用）
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15分钟
  max: 200, // 限制每个IP最多200个请求（原来100，增加2倍）
  message: '请求过于频繁，请稍后再试',
});
app.use('/api/', limiter);

// ============================================
// 路由配置
// ============================================

// 认证路由
const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);

// 站点管理路由
const sitesRoutes = require('./routes/sites');
app.use('/api/sites', sitesRoutes);

// 统计数据路由
const statsRoutes = require('./routes/stats');
app.use('/api/stats', statsRoutes);

// 管理员路由
const adminRoutes = require('./routes/admin');
app.use('/api/admin', adminRoutes);

// ============================================
// 追踪端点（用于前端统计代码）
// ============================================

// GET /track.js - 返回追踪脚本
app.get('/track.js', (req, res) => {
  const { siteId, code } = req.query;
  const serverUrl = process.env.SERVER_URL || `http://localhost:${PORT}`;

  res.set('Content-Type', 'application/javascript');
  res.set('Access-Control-Allow-Origin', '*');

  if (!siteId || !code) {
    return res.send('(function(){})();');
  }

  const script = `(function(){
  var siteId = '${siteId}';
  var trackingCode = '${code}';
  var serverUrl = '${serverUrl}';

  if (!siteId || !trackingCode) return;

  var scriptEl = document.currentScript;
  if (!scriptEl) {
    var scripts = document.getElementsByTagName('script');
    scriptEl = scripts[scripts.length - 1];
  }

  var iconType = scriptEl && scriptEl.dataset ? scriptEl.dataset.iconType : 'dot';
  var iconColor = scriptEl && scriptEl.dataset ? scriptEl.dataset.iconColor : '#4F46E5';
  var iconSize = scriptEl && scriptEl.dataset ? scriptEl.dataset.iconSize : 'medium';
  var showIcon = scriptEl && scriptEl.dataset ? scriptEl.dataset.showIcon !== 'false' : true;

  var visitorKey = 'ipstats_visitor_' + siteId;
  var sessionKey = 'ipstats_session_' + siteId;
  var entryKey = 'ipstats_entry_' + siteId;

  var visitorId = localStorage.getItem(visitorKey);
  if (!visitorId) {
    if (window.crypto && window.crypto.randomUUID) {
      visitorId = window.crypto.randomUUID();
    } else {
      visitorId = String(Date.now()) + String(Math.random()).slice(2);
    }
    localStorage.setItem(visitorKey, visitorId);
  }

  var sessionId = sessionStorage.getItem(sessionKey);
  if (!sessionId) {
    if (window.crypto && window.crypto.randomUUID) {
      sessionId = window.crypto.randomUUID();
    } else {
      sessionId = String(Date.now()) + String(Math.random()).slice(2);
    }
    sessionStorage.setItem(sessionKey, sessionId);
    sessionStorage.setItem(entryKey, window.location.href);
  }

  var entryUrl = sessionStorage.getItem(entryKey) || window.location.href;

  var payload = {
    siteId: siteId,
    code: trackingCode,
    pageUrl: window.location.href,
    referrer: document.referrer || '',
    entryUrl: entryUrl,
    visitorId: visitorId,
    sessionId: sessionId,
    userAgent: navigator.userAgent
  };

  var body = JSON.stringify(payload);
  if (navigator.sendBeacon) {
    navigator.sendBeacon(serverUrl + '/track/collect', new Blob([body], { type: 'application/json' }));
  } else {
    fetch(serverUrl + '/track/collect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
      body: body
    }).catch(function(){});
  }

  if (!showIcon) return;

  var badgeId = 'ipstats-badge-' + siteId;
  if (document.getElementById(badgeId)) return;

  var sizeMap = { small: 18, medium: 24, large: 32 };
  var sizePx = sizeMap[iconSize] || 24;
  var badge = document.createElement('div');
  badge.id = badgeId;
  badge.style.position = 'fixed';
  badge.style.right = '16px';
  badge.style.bottom = '16px';
  badge.style.width = sizePx + 'px';
  badge.style.height = sizePx + 'px';
  badge.style.zIndex = '2147483647';
  badge.style.pointerEvents = 'none';
  badge.style.opacity = '0.85';

  var svg = '';
  if (iconType === 'ring') {
    badge.style.border = '2px solid ' + iconColor;
    badge.style.borderRadius = '999px';
  } else if (iconType === 'spark') {
    svg = '<svg width="' + sizePx + '" height="' + sizePx + '" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M12 2l2.2 6.2L20 10l-5.8 1.8L12 18l-2.2-6.2L4 10l5.8-1.8L12 2z" fill="' + iconColor + '"/>' +
      '</svg>';
  } else if (iconType === 'bars') {
    svg = '<svg width="' + sizePx + '" height="' + sizePx + '" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<rect x="3" y="10" width="4" height="11" fill="' + iconColor + '"/>' +
      '<rect x="10" y="6" width="4" height="15" fill="' + iconColor + '"/>' +
      '<rect x="17" y="3" width="4" height="18" fill="' + iconColor + '"/>' +
      '</svg>';
  } else {
    badge.style.background = iconColor;
    badge.style.borderRadius = '999px';
  }

  if (svg) {
    badge.innerHTML = svg;
  }

  document.body.appendChild(badge);
})();`;

  res.send(script);
});

// OPTIONS /track/collect - CORS preflight
app.options('/track/collect', (req, res) => {
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type');
  res.status(204).end();
});

// POST /track/collect - 接收追踪数据
app.post('/track/collect', async (req, res) => {
  res.set('Access-Control-Allow-Origin', '*');
  try {
    const payload = req.body || {};
    const siteId = parseInt(payload.siteId, 10);
    const code = payload.code;

    if (!siteId || !code) {
      return res.status(400).json({ error: 'invalid payload' });
    }

    const valid = await validateTrackingCode(siteId, code);
    if (!valid) {
      return res.status(403).json({ error: 'invalid tracking code' });
    }

    const logData = await buildLogData(req, payload);
    if (logData) {
      await enqueueTrackingLog(logData);
    }

    res.status(204).end();
  } catch (error) {
    console.error('追踪数据接收错误:', error);
    res.status(500).json({ error: 'server error' });
  }
});

// GET /track - 接收前端统计请求
app.get('/track', (req, res) => {
  // IP追踪中间件会自动处理
  // 返回1x1透明像素图片
  const pixel = Buffer.from(
    'R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
    'base64'
  );
  res.set('Content-Type', 'image/gif');
  res.send(pixel);
});

// ============================================
// 健康检查端点
// ============================================

app.get('/health', async (req, res) => {
  try {
    // 检查数据库连接
    const dbConnected = await testConnection();

    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      database: dbConnected ? 'connected' : 'disconnected',
      uptime: process.uptime(),
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message,
    });
  }
});

// ============================================
// 404处理
// ============================================

app.use((req, res) => {
  res.status(404).json({ error: '请求的资源不存在' });
});

// ============================================
// 错误处理
// ============================================

app.use((err, req, res, next) => {
  console.error('服务器错误:', err);
  res.status(500).json({
    error: '服务器内部错误',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
});

// ============================================
// 启动服务器
// ============================================

const startServer = async () => {
  try {
    console.log('🚀 IP统计系统启动中...');

    // 测试数据库连接
    console.log('📊 连接PostgreSQL数据库...');
    const dbConnected = await testConnection();
    if (!dbConnected) {
      throw new Error('数据库连接失败');
    }

    // 连接Redis
    console.log('🔴 连接Redis...');
    const redisConnected = await connectRedis();
    if (!redisConnected) {
      throw new Error('Redis连接失败');
    }

    // 启动HTTP服务器
    app.listen(PORT, () => {
      console.log('');
      console.log('✅ ========================================');
      console.log('✅  IP统计系统服务器启动成功！');
      console.log('✅ ========================================');
      console.log(`🌐  服务器地址: http://localhost:${PORT}`);
      console.log(`📊  健康检查: http://localhost:${PORT}/health`);
      console.log(`🔧  环境: ${process.env.NODE_ENV || 'development'}`);
      console.log('✅ ========================================');
      console.log('');
    });

  } catch (error) {
    console.error('❌ 服务器启动失败:', error.message);
    process.exit(1);
  }
};

// 优雅退出处理
process.on('SIGINT', () => {
  console.log('\n⚠️  收到退出信号...');
  console.log('👋 服务器已关闭');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n⚠️  收到终止信号...');
  console.log('👋 服务器已关闭');
  process.exit(0);
});

// 启动服务器
startServer();

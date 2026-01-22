const { pushToQueue, QUEUE_NAMES } = require('../config/redis');
const { lookupIP } = require('../utils/geoip');

/**
 * IP追踪中间件
 * 自动记录每个HTTP请求的IP信息并推送到Redis队列
 */
const ipTrackerMiddleware = async (req, res, next) => {
  try {
    // 获取真实IP地址（处理代理和负载均衡器）
    const ipAddress =
      req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
      req.headers['x-real-ip'] ||
      req.connection.remoteAddress ||
      req.socket.remoteAddress ||
      req.ip;

    // 获取User Agent
    const userAgent = req.headers['user-agent'] || 'Unknown';

    // 获取请求路径
    const urlPath = req.originalUrl || req.url;

    // 获取站点ID（从查询参数或路由参数中）
    const siteId = req.query.siteId || req.params.siteId || null;

    // 只追踪带有siteId的请求（排除API请求）
    if (siteId && !urlPath.startsWith('/api/')) {
      // 查询IP地理位置
      const geoData = lookupIP(ipAddress);

      // 构建IP日志数据
      const logData = {
        siteId: parseInt(siteId),
        ipAddress: ipAddress,
        userAgent: userAgent,
        urlPath: urlPath,
        visitTime: new Date().toISOString(),
        country: geoData.country,
        city: geoData.city,
        latitude: geoData.latitude,
        longitude: geoData.longitude,
      };

      // 推送到Redis队列（异步，不等待结果）
      pushToQueue(QUEUE_NAMES.IP_LOG_QUEUE, logData).catch((err) => {
        console.error('推送IP日志到队列失败:', err.message);
      });
    }

    // 继续处理请求
    next();
  } catch (error) {
    console.error('IP追踪中间件错误:', error);
    // 即使追踪失败，也继续处理请求
    next();
  }
};

module.exports = ipTrackerMiddleware;

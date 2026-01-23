const { buildLogData, enqueueTrackingLog, validateTrackingCode } = require('../utils/tracking');

/**
 * IP追踪中间件
 * 自动记录每个HTTP请求的IP信息并推送到Redis队列
 */
const ipTrackerMiddleware = async (req, res, next) => {
  try {
    const urlPath = req.path || req.originalUrl || req.url;

    if (urlPath === '/track.js' || urlPath === '/track/collect') {
      return next();
    }

    if (urlPath !== '/track') {
      return next();
    }

    const code = req.query.code;
    if (!code) {
      return next();
    }

    const isValid = await validateTrackingCode(req.query.siteId, code);
    if (!isValid) {
      return next();
    }

    const logData = await buildLogData(req);
    if (logData) {
      enqueueTrackingLog(logData).catch((err) => {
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

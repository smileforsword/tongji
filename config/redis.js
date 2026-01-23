const redis = require('redis');
require('dotenv').config();

// Redis客户端配置
const redisClient = redis.createClient({
  socket: {
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379,
  },
  password: process.env.REDIS_PASSWORD || undefined,
  database: 0,
});

// Redis错误处理
redisClient.on('error', (err) => {
  console.error('❌ Redis客户端错误:', err);
});

redisClient.on('connect', () => {
  console.log('✅ Redis连接成功');
});

redisClient.on('ready', () => {
  console.log('✅ Redis准备就绪');
});

// 连接到Redis
const connectRedis = async () => {
  try {
    await redisClient.connect();
    return true;
  } catch (err) {
    console.error('❌ Redis连接失败:', err.message);
    return false;
  }
};

// Redis队列名称
const QUEUE_NAMES = {
  IP_LOG_QUEUE: 'IP_LOG_QUEUE',
};

// Redis缓存键命名规范
const CACHE_KEYS = {
  // 站点统计缓存
  siteOverview: (siteId) => `stats:site:${siteId}:overview`,
  siteRealtime: (siteId) => `stats:site:${siteId}:realtime`,
  siteToday: (siteId) => `stats:site:${siteId}:today`,
  siteTimeline: (siteId, range) => `stats:site:${siteId}:timeline:${range}`,
  siteLocations: (siteId) => `stats:site:${siteId}:locations`,
  siteTopPages: (siteId) => `stats:site:${siteId}:top-pages`,
  siteMonthly: (siteId, month) => `stats:site:${siteId}:monthly:${month}`,
  siteIpList: (siteId) => `stats:site:${siteId}:ip-list`,

  // 管理员缓存
  adminSystemInfo: () => 'admin:system:info',
  adminUsersList: () => 'admin:users:list',
  adminSitesAll: () => 'admin:sites:all',
};

// TTL配置（秒）
const CACHE_TTL = {
  L1_HOT: 60,           // 热点数据：60秒
  L2_HISTORICAL: 300,    // 历史数据：5分钟
  L3_AGGREGATED: 3600,   // 聚合数据：1小时
  ADMIN: 300,            // 管理员数据：5分钟
};

const VISITOR_SET_TTL = 60 * 60 * 24 * 365; // 1 year

// 辅助函数：推送到队列
const pushToQueue = async (queueName, data) => {
  try {
    await redisClient.lPush(queueName, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error('推送到队列失败:', error.message);
    return false;
  }
};

// 辅助函数：从队列弹出
const popFromQueue = async (queueName) => {
  try {
    const data = await redisClient.rPop(queueName);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('从队列弹出失败:', error.message);
    return null;
  }
};

// 辅助函数：获取队列长度
const getQueueLength = async (queueName) => {
  try {
    return await redisClient.lLen(queueName);
  } catch (error) {
    console.error('获取队列长度失败:', error.message);
    return 0;
  }
};

// 辅助函数：设置缓存
const setCache = async (key, value, ttl = CACHE_TTL.L2_HISTORICAL) => {
  try {
    await redisClient.setEx(key, ttl, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error('设置缓存失败:', error.message);
    return false;
  }
};

// 辅助函数：获取缓存
const getCache = async (key) => {
  try {
    const data = await redisClient.get(key);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('获取缓存失败:', error.message);
    return null;
  }
};

// 辅助函数：删除缓存
const delCache = async (key) => {
  try {
    await redisClient.del(key);
    return true;
  } catch (error) {
    console.error('删除缓存失败:', error.message);
    return false;
  }
};

// 辅助函数：批量删除缓存（通配符）
const delCachePattern = async (pattern) => {
  try {
    const keys = await redisClient.keys(pattern);
    if (keys.length > 0) {
      await redisClient.del(keys);
    }
    return true;
  } catch (error) {
    console.error('批量删除缓存失败:', error.message);
    return false;
  }
};

const markVisitorSeen = async (siteId, visitorId) => {
  if (!siteId || !visitorId) return false;

  const key = `visitors:site:${siteId}`;
  try {
    const added = await redisClient.sAdd(key, visitorId);
    await redisClient.expire(key, VISITOR_SET_TTL);
    return added === 1;
  } catch (error) {
    console.error('标记访客失败:', error.message);
    return false;
  }
};

module.exports = {
  redisClient,
  connectRedis,
  QUEUE_NAMES,
  CACHE_KEYS,
  CACHE_TTL,
  pushToQueue,
  popFromQueue,
  getQueueLength,
  setCache,
  getCache,
  delCache,
  delCachePattern,
  markVisitorSeen,
};

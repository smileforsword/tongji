const { connectRedis, popFromQueue, getQueueLength, QUEUE_NAMES } = require('../config/redis');
const { query } = require('../config/database');
require('dotenv').config();

const BATCH_SIZE = parseInt(process.env.BATCH_SIZE) || 500;
const BATCH_INTERVAL = parseInt(process.env.BATCH_INTERVAL) || 1000; // ms

/**
 * IP日志批量写入Worker
 * 从Redis队列中消费IP访问数据，批量插入PostgreSQL
 */

let isProcessing = false;
let batchBuffer = [];

/**
 * 批量插入IP日志到数据库
 */
const batchInsertLogs = async (logs) => {
  if (logs.length === 0) return;

  try {
    // 构建批量插入SQL
    const values = [];
    const placeholders = [];

    logs.forEach((log, index) => {
      const offset = index * 15;
      placeholders.push(
        `($${offset + 1}, $${offset + 2}, $${offset + 3}, $${offset + 4}, $${offset + 5}, $${offset + 6}, $${offset + 7}, $${offset + 8}, $${offset + 9}, $${offset + 10}, $${offset + 11}, $${offset + 12}, $${offset + 13}, $${offset + 14}, $${offset + 15})`
      );

      values.push(
        log.siteId,
        log.ipAddress,
        log.userAgent,
        log.urlPath,
        log.visitTime,
        log.country,
        log.city,
        log.latitude,
        log.longitude,
        log.referrerUrl,
        log.entryUrl,
        log.visitorId,
        log.sessionId,
        log.isNewVisitor,
        log.browser
      );
    });

    const sql = `
      INSERT INTO ip_logs (site_id, ip_address, user_agent, url_path, visit_time, country, city, latitude, longitude, referrer_url, entry_url, visitor_id, session_id, is_new_visitor, browser)
      VALUES ${placeholders.join(', ')}
    `;

    await query(sql, values);

    console.log(`✅ 成功批量插入 ${logs.length} 条IP日志`);
  } catch (error) {
    console.error('❌ 批量插入IP日志失败:', error.message);

    // 失败重试：逐条插入
    for (const log of logs) {
      try {
        await query(
          `INSERT INTO ip_logs (site_id, ip_address, user_agent, url_path, visit_time, country, city, latitude, longitude, referrer_url, entry_url, visitor_id, session_id, is_new_visitor, browser)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)`,
          [
            log.siteId,
            log.ipAddress,
            log.userAgent,
            log.urlPath,
            log.visitTime,
            log.country,
            log.city,
            log.latitude,
            log.longitude,
            log.referrerUrl,
            log.entryUrl,
            log.visitorId,
            log.sessionId,
            log.isNewVisitor,
            log.browser,
          ]
        );
      } catch (singleError) {
        console.error('❌ 单条插入失败:', singleError.message, log);
      }
    }
  }
};

/**
 * 处理队列中的IP日志
 */
const processQueue = async () => {
  if (isProcessing) return;

  isProcessing = true;

  try {
    // 检查队列长度
    const queueLength = await getQueueLength(QUEUE_NAMES.IP_LOG_QUEUE);

    if (queueLength > 0) {
      console.log(`📊 队列中有 ${queueLength} 条待处理的IP日志`);
    }

    // 从队列中弹出数据
    while (batchBuffer.length < BATCH_SIZE) {
      const logData = await popFromQueue(QUEUE_NAMES.IP_LOG_QUEUE);

      if (!logData) break; // 队列为空

      batchBuffer.push(logData);
    }

    // 如果缓冲区有数据，批量插入
    if (batchBuffer.length > 0) {
      await batchInsertLogs(batchBuffer);
      batchBuffer = []; // 清空缓冲区
    }
  } catch (error) {
    console.error('❌ 处理队列错误:', error.message);
  } finally {
    isProcessing = false;
  }
};

/**
 * 启动Worker
 */
const startWorker = async () => {
  console.log('🚀 IP日志批量写入Worker启动中...');

  // 连接Redis
  const connected = await connectRedis();
  if (!connected) {
    console.error('❌ Redis连接失败，Worker无法启动');
    process.exit(1);
  }

  console.log('✅ IP日志批量写入Worker已启动');
  console.log(`📦 批量大小: ${BATCH_SIZE}`);
  console.log(`⏱️  处理间隔: ${BATCH_INTERVAL}ms`);

  // 定时处理队列
  setInterval(processQueue, BATCH_INTERVAL);

  // 立即处理一次
  processQueue();
};

// 优雅退出处理
process.on('SIGINT', async () => {
  console.log('\n⚠️  收到退出信号，正在处理剩余数据...');

  // 处理缓冲区中剩余的数据
  if (batchBuffer.length > 0) {
    await batchInsertLogs(batchBuffer);
    console.log('✅ 剩余数据已处理完成');
  }

  console.log('👋 Worker已退出');
  process.exit(0);
});

// 启动Worker
startWorker();

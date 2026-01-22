const { Pool } = require('pg');
require('dotenv').config();

// PostgreSQL连接池配置
const pool = new Pool({
  host: process.env.POSTGRES_HOST || 'localhost',
  port: process.env.POSTGRES_PORT || 5432,
  database: process.env.POSTGRES_DB || 'ip_statistics',
  user: process.env.POSTGRES_USER || 'ipstats',
  password: process.env.POSTGRES_PASSWORD || 'password',
  max: 20, // 最大连接数
  idleTimeoutMillis: 30000, // 空闲连接超时时间
  connectionTimeoutMillis: 2000, // 连接超时时间
});

// 连接池错误处理
pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
  process.exit(-1);
});

// 测试数据库连接
const testConnection = async () => {
  try {
    const client = await pool.connect();
    const result = await client.query('SELECT NOW()');
    console.log('✅ PostgreSQL数据库连接成功:', result.rows[0].now);
    client.release();
    return true;
  } catch (err) {
    console.error('❌ PostgreSQL数据库连接失败:', err.message);
    return false;
  }
};

// 执行查询的辅助函数
const query = async (text, params) => {
  const start = Date.now();
  try {
    const res = await pool.query(text, params);
    const duration = Date.now() - start;

    // 记录慢查询（超过500ms）
    if (duration > 500) {
      console.warn(`⚠️ 慢查询 (${duration}ms):`, text);
    }

    return res;
  } catch (error) {
    console.error('数据库查询错误:', error.message);
    throw error;
  }
};

// 获取客户端连接（用于事务）
const getClient = async () => {
  return await pool.connect();
};

module.exports = {
  pool,
  query,
  getClient,
  testConnection,
};

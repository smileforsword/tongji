const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.POSTGRES_HOST,
  port: process.env.POSTGRES_PORT,
  database: process.env.POSTGRES_DB,
  user: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD,
});

async function checkSchema() {
  const client = await pool.connect();

  try {
    // 查询ip_logs表的列信息
    const result = await client.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'ip_logs'
      ORDER BY ordinal_position
    `);

    console.log('📋 ip_logs 表字段结构:\n');
    result.rows.forEach(row => {
      console.log(`   ${row.column_name.padEnd(20)} ${row.data_type.padEnd(30)} ${row.is_nullable === 'YES' ? '(可空)' : '(必填)'}`);
    });

  } catch (error) {
    console.error('❌ 查询失败:', error.message);
  } finally {
    client.release();
    await pool.end();
  }
}

checkSchema();

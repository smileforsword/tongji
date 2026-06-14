const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.POSTGRES_HOST,
  port: process.env.POSTGRES_PORT,
  database: process.env.POSTGRES_DB,
  user: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD,
});

async function checkCountryData() {
  const client = await pool.connect();

  try {
    console.log('🔍 检查国家数据...\n');

    // 检查站点2的国家数据
    const result = await client.query(`
      SELECT
        country,
        COUNT(*) as count,
        STRING_AGG(DISTINCT city, ', ') as cities
      FROM ip_logs
      WHERE site_id = 2
      GROUP BY country
      ORDER BY count DESC
    `);

    console.log('📊 当前数据库中的国家统计:\n');
    if (result.rows.length === 0) {
      console.log('❌ 没有任何国家数据！');
    } else {
      result.rows.forEach((row, index) => {
        console.log(`${index + 1}. ${row.country || '(空)'}: ${row.count}条记录, 城市: ${row.cities}`);
      });
    }

    console.log('\n📝 检查空国家字段的记录数:');
    const nullCount = await client.query(`
      SELECT COUNT(*) as count
      FROM ip_logs
      WHERE site_id = 2 AND (country IS NULL OR country = '')
    `);
    console.log(`   空值记录: ${nullCount.rows[0].count} 条`);

  } catch (error) {
    console.error('❌ 查询失败:', error.message);
  } finally {
    client.release();
    await pool.end();
  }
}

checkCountryData();

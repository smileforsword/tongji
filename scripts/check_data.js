const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.POSTGRES_HOST,
  port: process.env.POSTGRES_PORT,
  database: process.env.POSTGRES_DB,
  user: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD,
});

async function checkData() {
  const client = await pool.connect();

  try {
    console.log('🔍 检查数据库数据...\n');

    // 1. 检查test用户
    const userResult = await client.query(
      "SELECT id, username, email, role, status FROM users WHERE username = 'test'"
    );
    console.log('👤 Test用户信息:');
    console.log(userResult.rows[0]);
    console.log();

    if (userResult.rows.length === 0) {
      console.log('❌ test用户不存在！');
      return;
    }

    const userId = userResult.rows[0].id;

    // 2. 检查站点
    const siteResult = await client.query(
      'SELECT id, user_id, name, url, tracking_code FROM sites WHERE user_id = $1',
      [userId]
    );
    console.log('🌐 Test用户的站点:');
    siteResult.rows.forEach(site => {
      console.log(`   站点ID: ${site.id}, 名称: ${site.name}, 追踪码: ${site.tracking_code}`);
    });
    console.log();

    if (siteResult.rows.length === 0) {
      console.log('❌ test用户没有关联的站点！');
      return;
    }

    const siteId = siteResult.rows[0].id;

    // 3. 检查IP日志
    const logResult = await client.query(
      'SELECT COUNT(*) as total, MIN(visit_time) as earliest, MAX(visit_time) as latest FROM ip_logs WHERE site_id = $1',
      [siteId]
    );
    console.log('📊 IP访问日志:');
    console.log(`   总记录数: ${logResult.rows[0].total}`);
    console.log(`   最早访问: ${logResult.rows[0].earliest}`);
    console.log(`   最新访问: ${logResult.rows[0].latest}`);
    console.log();

    // 4. 查看最近5条记录
    const recentLogs = await client.query(
      `SELECT ip_address, country, city, visit_time
       FROM ip_logs
       WHERE site_id = $1
       ORDER BY visit_time DESC
       LIMIT 5`,
      [siteId]
    );
    console.log('📝 最近5条访问记录:');
    recentLogs.rows.forEach((log, index) => {
      console.log(`   ${index + 1}. ${log.ip_address} - ${log.country}, ${log.city} - ${log.visit_time}`);
    });
    console.log();

    // 5. 按国家统计
    const countryStats = await client.query(
      `SELECT country, COUNT(*) as count
       FROM ip_logs
       WHERE site_id = $1
       GROUP BY country
       ORDER BY count DESC
       LIMIT 5`,
      [siteId]
    );
    console.log('🌍 国家访问统计:');
    countryStats.rows.forEach((stat, index) => {
      console.log(`   ${index + 1}. ${stat.country}: ${stat.count} 次`);
    });

  } catch (error) {
    console.error('❌ 查询失败:', error.message);
  } finally {
    client.release();
    await pool.end();
  }
}

checkData();

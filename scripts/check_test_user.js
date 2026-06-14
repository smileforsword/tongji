const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.POSTGRES_HOST,
  port: process.env.POSTGRES_PORT,
  database: process.env.POSTGRES_DB,
  user: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD,
});

async function checkUser() {
  const client = await pool.connect();

  try {
    console.log('🔍 检查test用户信息...\n');

    const result = await client.query(
      "SELECT id, username, email, role, status FROM users WHERE username = 'test'"
    );

    if (result.rows.length === 0) {
      console.log('❌ test用户不存在！');
    } else {
      const user = result.rows[0];
      console.log('✅ test用户信息:');
      console.log(`   ID: ${user.id}`);
      console.log(`   用户名: ${user.username}`);
      console.log(`   邮箱: ${user.email}`);
      console.log(`   角色: ${user.role}`);
      console.log(`   状态: ${user.status}`);
      console.log();

      if (user.status !== 'active') {
        console.log('⚠️  警告: 用户状态不是active，无法登录！');
        console.log('   需要将状态改为active');
      }
    }

  } catch (error) {
    console.error('❌ 查询失败:', error.message);
  } finally {
    client.release();
    await pool.end();
  }
}

checkUser();

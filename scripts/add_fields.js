const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.POSTGRES_HOST,
  port: process.env.POSTGRES_PORT,
  database: process.env.POSTGRES_DB,
  user: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD,
});

async function addMissingFields() {
  const client = await pool.connect();

  try {
    console.log('🔧 开始添加缺失的字段到 ip_logs 表...\n');

    // 添加字段
    const fields = [
      { name: 'referrer_url', type: 'TEXT', description: '来源URL' },
      { name: 'entry_url', type: 'TEXT', description: '入口URL' },
      { name: 'visitor_id', type: 'VARCHAR(64)', description: '访客唯一标识' },
      { name: 'session_id', type: 'VARCHAR(64)', description: '会话标识' },
      { name: 'is_new_visitor', type: 'BOOLEAN DEFAULT FALSE', description: '是否新访客' },
      { name: 'browser', type: 'VARCHAR(100)', description: '浏览器类型' }
    ];

    for (const field of fields) {
      try {
        await client.query(
          `ALTER TABLE ip_logs ADD COLUMN IF NOT EXISTS ${field.name} ${field.type}`
        );
        console.log(`✅ 添加字段: ${field.name.padEnd(20)} (${field.description})`);
      } catch (error) {
        console.log(`⚠️  字段 ${field.name} 可能已存在或添加失败: ${error.message}`);
      }
    }

    console.log('\n📋 验证表结构...\n');

    // 验证字段
    const result = await client.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'ip_logs'
      ORDER BY ordinal_position
    `);

    console.log('当前 ip_logs 表字段列表:');
    result.rows.forEach(row => {
      console.log(`   ${row.column_name.padEnd(20)} ${row.data_type.padEnd(30)} ${row.is_nullable === 'YES' ? '(可空)' : '(必填)'}`);
    });

    console.log('\n✅ 字段添加完成！');

  } catch (error) {
    console.error('❌ 添加字段时出错:', error.message);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

addMissingFields();

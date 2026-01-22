const { query } = require('./config/database');
const bcrypt = require('bcrypt');

async function createAdminUser() {
  try {
    console.log('🔧 正在创建管理员账号...\n');

    // 检查是否已存在admin用户
    console.log('📊 检查现有管理员账号...');
    const checkResult = await query(
      "SELECT id, username, email, role, status FROM users WHERE username = 'admin'"
    );

    if (checkResult.rows.length > 0) {
      console.log('⚠️  管理员账号已存在:');
      console.log(checkResult.rows[0]);
      console.log('\n正在删除旧账号...');
      await query("DELETE FROM users WHERE username = 'admin'");
      console.log('✅ 旧账号已删除\n');
    }

    // 生成密码hash
    console.log('🔐 生成密码hash...');
    const password = 'admin123';
    const passwordHash = await bcrypt.hash(password, 10);
    console.log(`密码: ${password}`);
    console.log(`Hash: ${passwordHash}\n`);

    // 插入新的管理员账号
    console.log('➕ 创建新管理员账号...');
    const result = await query(
      `INSERT INTO users (username, password_hash, email, role, status, created_at)
       VALUES ($1, $2, $3, $4, $5, NOW())
       RETURNING id, username, email, role, status, created_at`,
      ['admin', passwordHash, 'admin@example.com', 'admin', 'active']
    );

    console.log('✅ 管理员账号创建成功！\n');
    console.log('账号信息:');
    console.log(result.rows[0]);
    console.log('\n登录凭据:');
    console.log('  用户名: admin');
    console.log('  密码: admin123');
    console.log('\n现在可以使用以下命令测试登录:');
    console.log('  curl -X POST http://localhost:3000/api/auth/admin/login -H "Content-Type: application/json" -d "{\\"username\\":\\"admin\\",\\"password\\":\\"admin123\\"}"');

    process.exit(0);
  } catch (error) {
    console.error('❌ 创建管理员账号失败:', error.message);
    console.error(error);
    process.exit(1);
  }
}

createAdminUser();

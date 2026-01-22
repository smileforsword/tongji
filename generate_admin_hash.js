const bcrypt = require('bcrypt');

async function createPasswordHash() {
  const password = 'admin123';
  const hash = await bcrypt.hash(password, 10);

  console.log('密码: admin123');
  console.log('Hash:', hash);
  console.log('');
  console.log('SQL插入语句:');
  console.log(`INSERT INTO users (username, password_hash, email, role, status) VALUES ('admin', '${hash}', 'admin@example.com', 'admin', 'active');`);
}

createPasswordHash().catch(console.error);

const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.POSTGRES_HOST,
  port: process.env.POSTGRES_PORT,
  database: process.env.POSTGRES_DB,
  user: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD,
});

// 不同国家和城市的测试数据
const locations = [
  { country: 'China', city: 'Beijing', ip: '123.125.114.144', lat: 39.9042, lon: 116.4074 },
  { country: 'China', city: 'Shanghai', ip: '114.80.166.30', lat: 31.2304, lon: 121.4737 },
  { country: 'China', city: 'Guangzhou', ip: '113.108.239.255', lat: 23.1291, lon: 113.2644 },
  { country: 'China', city: 'Shenzhen', ip: '119.147.146.99', lat: 22.5431, lon: 114.0579 },
  { country: 'China', city: 'Hangzhou', ip: '115.236.163.198', lat: 30.2741, lon: 120.1551 },
  { country: 'China', city: 'Chengdu', ip: '118.113.106.66', lat: 30.5728, lon: 104.0668 },

  { country: 'United States', city: 'New York', ip: '192.168.1.100', lat: 40.7128, lon: -74.0060 },
  { country: 'United States', city: 'Los Angeles', ip: '192.168.1.101', lat: 34.0522, lon: -118.2437 },
  { country: 'United States', city: 'Chicago', ip: '192.168.1.102', lat: 41.8781, lon: -87.6298 },
  { country: 'United States', city: 'San Francisco', ip: '192.168.1.103', lat: 37.7749, lon: -122.4194 },

  { country: 'United Kingdom', city: 'London', ip: '81.2.69.142', lat: 51.5074, lon: -0.1278 },
  { country: 'United Kingdom', city: 'Manchester', ip: '81.2.69.143', lat: 53.4808, lon: -2.2426 },

  { country: 'Japan', city: 'Tokyo', ip: '133.205.82.159', lat: 35.6762, lon: 139.6503 },
  { country: 'Japan', city: 'Osaka', ip: '133.205.82.160', lat: 34.6937, lon: 135.5023 },
  { country: 'Japan', city: 'Kyoto', ip: '133.205.82.161', lat: 35.0116, lon: 135.7681 },

  { country: 'Germany', city: 'Berlin', ip: '46.114.1.50', lat: 52.5200, lon: 13.4050 },
  { country: 'Germany', city: 'Munich', ip: '46.114.1.51', lat: 48.1351, lon: 11.5820 },

  { country: 'France', city: 'Paris', ip: '79.88.51.20', lat: 48.8566, lon: 2.3522 },
  { country: 'France', city: 'Lyon', ip: '79.88.51.21', lat: 45.7640, lon: 4.8357 },

  { country: 'Singapore', city: 'Singapore', ip: '182.55.146.8', lat: 1.3521, lon: 103.8198 },

  { country: 'Australia', city: 'Sydney', ip: '1.120.145.87', lat: -33.8688, lon: 151.2093 },
  { country: 'Australia', city: 'Melbourne', ip: '1.120.145.88', lat: -37.8136, lon: 144.9631 },

  { country: 'Canada', city: 'Toronto', ip: '142.55.32.122', lat: 43.6532, lon: -79.3832 },
  { country: 'Canada', city: 'Vancouver', ip: '142.55.32.123', lat: 49.2827, lon: -123.1207 },

  { country: 'South Korea', city: 'Seoul', ip: '121.162.53.211', lat: 37.5665, lon: 126.9780 },
  { country: 'South Korea', city: 'Busan', ip: '121.162.53.212', lat: 35.1796, lon: 129.0756 },

  { country: 'India', city: 'Mumbai', ip: '103.21.127.100', lat: 19.0760, lon: 72.8777 },
  { country: 'India', city: 'Delhi', ip: '103.21.127.101', lat: 28.7041, lon: 77.1025 },
  { country: 'India', city: 'Bangalore', ip: '103.21.127.102', lat: 12.9716, lon: 77.5946 },

  { country: 'Brazil', city: 'São Paulo', ip: '189.112.25.10', lat: -23.5505, lon: -46.6333 },
  { country: 'Brazil', city: 'Rio de Janeiro', ip: '189.112.25.11', lat: -22.9068, lon: -43.1729 },
];

// 常见浏览器User-Agent
const userAgents = [
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Safari/605.1.15',
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Mobile/15E148 Safari/604.1',
  'Mozilla/5.0 (iPad; CPU OS 17_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Mobile/15E148 Safari/604.1',
  'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.6099.144 Mobile Safari/537.36',
];

// 常见页面路径
const urlPaths = [
  '/',
  '/about',
  '/products',
  '/services',
  '/contact',
  '/blog',
  '/blog/article-1',
  '/blog/article-2',
  '/pricing',
  '/features',
  '/documentation',
  '/support',
];

// 浏览器名称
const browsers = ['Chrome', 'Firefox', 'Safari', 'Edge', 'Opera'];

// 生成随机日期（过去7天内）
function randomDate() {
  const now = new Date();
  const pastDays = Math.floor(Math.random() * 7);
  const pastHours = Math.floor(Math.random() * 24);
  const pastMinutes = Math.floor(Math.random() * 60);

  const date = new Date(now);
  date.setDate(date.getDate() - pastDays);
  date.setHours(date.getHours() - pastHours);
  date.setMinutes(date.getMinutes() - pastMinutes);

  return date;
}

// 生成随机访客ID
function generateVisitorId() {
  return 'visitor_' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

// 生成随机会话ID
function generateSessionId() {
  return 'session_' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

async function generateTestData() {
  const client = await pool.connect();

  try {
    console.log('🚀 开始生成测试数据...\n');

    // 1. 检查是否存在test用户
    const userResult = await client.query(
      "SELECT id FROM users WHERE username = 'test'"
    );

    let testUserId;

    if (userResult.rows.length === 0) {
      // 创建test用户（密码: test123）
      const bcrypt = require('bcrypt');
      const passwordHash = await bcrypt.hash('test123', 10);

      const insertUserResult = await client.query(
        `INSERT INTO users (username, password_hash, email, role, status)
         VALUES ('test', $1, 'test@example.com', 'user', 'active')
         RETURNING id`,
        [passwordHash]
      );
      testUserId = insertUserResult.rows[0].id;
      console.log(`✅ 创建test用户成功 (ID: ${testUserId})`);
    } else {
      testUserId = userResult.rows[0].id;
      console.log(`✅ 找到现有test用户 (ID: ${testUserId})`);
    }

    // 2. 检查是否存在test用户的站点
    const siteResult = await client.query(
      'SELECT id, tracking_code FROM sites WHERE user_id = $1 LIMIT 1',
      [testUserId]
    );

    let testSiteId;

    if (siteResult.rows.length === 0) {
      // 创建测试站点
      const trackingCode = Math.random().toString(36).substring(2, 18).toUpperCase();
      const insertSiteResult = await client.query(
        `INSERT INTO sites (user_id, name, url, tracking_code)
         VALUES ($1, 'Test Website', 'https://test.example.com', $2)
         RETURNING id`,
        [testUserId, trackingCode]
      );
      testSiteId = insertSiteResult.rows[0].id;
      console.log(`✅ 创建测试站点成功 (ID: ${testSiteId}, 追踪码: ${trackingCode})`);
    } else {
      testSiteId = siteResult.rows[0].id;
      console.log(`✅ 找到现有测试站点 (ID: ${testSiteId})`);
    }

    // 3. 生成100条IP访问日志
    console.log('\n📊 开始插入IP访问日志...');

    let insertCount = 0;
    const totalLogs = 100;

    for (let i = 0; i < totalLogs; i++) {
      const location = locations[Math.floor(Math.random() * locations.length)];
      const userAgent = userAgents[Math.floor(Math.random() * userAgents.length)];
      const urlPath = urlPaths[Math.floor(Math.random() * urlPaths.length)];
      const visitTime = randomDate();

      await client.query(
        `INSERT INTO ip_logs
         (site_id, ip_address, user_agent, url_path, visit_time, country, city, latitude, longitude)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [
          testSiteId,
          location.ip,
          userAgent,
          urlPath,
          visitTime,
          location.country,
          location.city,
          location.lat,
          location.lon
        ]
      );

      insertCount++;

      if (insertCount % 20 === 0) {
        console.log(`   已插入 ${insertCount}/${totalLogs} 条记录...`);
      }
    }

    console.log(`\n✅ 成功插入 ${insertCount} 条IP访问日志`);

    // 4. 统计结果
    const statsResult = await client.query(
      `SELECT
         COUNT(*) as total_visits,
         COUNT(DISTINCT ip_address) as unique_ips,
         COUNT(DISTINCT country) as countries,
         COUNT(DISTINCT city) as cities
       FROM ip_logs
       WHERE site_id = $1`,
      [testSiteId]
    );

    const stats = statsResult.rows[0];

    console.log('\n📈 数据统计:');
    console.log(`   总访问量: ${stats.total_visits}`);
    console.log(`   独立IP数: ${stats.unique_ips}`);
    console.log(`   国家数量: ${stats.countries}`);
    console.log(`   城市数量: ${stats.cities}`);

    // 5. 按国家统计
    const countryStats = await client.query(
      `SELECT country, COUNT(*) as visits
       FROM ip_logs
       WHERE site_id = $1
       GROUP BY country
       ORDER BY visits DESC
       LIMIT 10`,
      [testSiteId]
    );

    console.log('\n🌍 访问量前10的国家:');
    countryStats.rows.forEach((row, index) => {
      console.log(`   ${index + 1}. ${row.country}: ${row.visits} 次访问`);
    });

    console.log('\n🎉 测试数据生成完成！');
    console.log('\n💡 登录信息:');
    console.log('   用户名: test');
    console.log('   密码: test123');
    console.log('   站点ID:', testSiteId);

  } catch (error) {
    console.error('❌ 生成测试数据时出错:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

// 运行脚本
generateTestData().catch(console.error);

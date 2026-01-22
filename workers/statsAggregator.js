const { query } = require('../config/database');
require('dotenv').config();

/**
 * 每日统计预聚合Worker
 * 定时任务：每天凌晨2点执行，将前一天的IP日志聚合到stats_daily表
 */

/**
 * 聚合指定日期的统计数据
 */
const aggregateStatsForDate = async (date) => {
  try {
    console.log(`📊 开始聚合 ${date} 的统计数据...`);

    // 查询所有站点
    const sitesResult = await query('SELECT id FROM sites');
    const sites = sitesResult.rows;

    let successCount = 0;
    let errorCount = 0;

    for (const site of sites) {
      try {
        // 查询该站点当天的统计数据
        const statsResult = await query(
          `SELECT
            $1::date as stat_date,
            $2 as site_id,
            COUNT(*) as total_visits,
            COUNT(DISTINCT ip_address) as unique_ips
           FROM ip_logs
           WHERE site_id = $2 AND DATE(visit_time) = $1::date`,
          [date, site.id]
        );

        const stats = statsResult.rows[0];

        // 如果当天没有访问，跳过
        if (parseInt(stats.total_visits) === 0) {
          continue;
        }

        // 查询热门页面
        const topPagesResult = await query(
          `SELECT url_path, COUNT(*) as visits
           FROM ip_logs
           WHERE site_id = $1 AND DATE(visit_time) = $2::date AND url_path IS NOT NULL
           GROUP BY url_path
           ORDER BY visits DESC
           LIMIT 10`,
          [site.id, date]
        );

        const topPages = topPagesResult.rows;

        // 查询访问国家分布
        const topCountriesResult = await query(
          `SELECT country, COUNT(*) as visits
           FROM ip_logs
           WHERE site_id = $1 AND DATE(visit_time) = $2::date
           GROUP BY country
           ORDER BY visits DESC
           LIMIT 10`,
          [site.id, date]
        );

        const topCountries = topCountriesResult.rows;

        // 插入或更新stats_daily表
        await query(
          `INSERT INTO stats_daily (site_id, stat_date, total_visits, unique_ips, top_pages, top_countries)
           VALUES ($1, $2, $3, $4, $5, $6)
           ON CONFLICT (site_id, stat_date)
           DO UPDATE SET
             total_visits = EXCLUDED.total_visits,
             unique_ips = EXCLUDED.unique_ips,
             top_pages = EXCLUDED.top_pages,
             top_countries = EXCLUDED.top_countries`,
          [
            site.id,
            date,
            stats.total_visits,
            stats.unique_ips,
            JSON.stringify(topPages),
            JSON.stringify(topCountries),
          ]
        );

        successCount++;
      } catch (siteError) {
        console.error(`❌ 聚合站点 ${site.id} 的数据失败:`, siteError.message);
        errorCount++;
      }
    }

    console.log(`✅ ${date} 统计聚合完成: 成功 ${successCount} 个站点, 失败 ${errorCount} 个站点`);
  } catch (error) {
    console.error('❌ 统计聚合失败:', error.message);
  }
};

/**
 * 运行聚合任务
 */
const runAggregation = async () => {
  // 聚合前一天的数据
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const dateStr = yesterday.toISOString().split('T')[0];

  await aggregateStatsForDate(dateStr);
};

/**
 * 启动定时任务
 */
const startScheduler = () => {
  console.log('🚀 每日统计聚合Worker启动中...');
  console.log('⏰ 将在每天凌晨2点执行统计聚合');

  // 计算下次执行时间（凌晨2点）
  const scheduleNextRun = () => {
    const now = new Date();
    const nextRun = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + 1,
      2, // 凌晨2点
      0,
      0
    );

    const delay = nextRun - now;

    console.log(`⏰ 下次聚合时间: ${nextRun.toLocaleString()}`);

    setTimeout(async () => {
      await runAggregation();
      scheduleNextRun(); // 安排下次运行
    }, delay);
  };

  scheduleNextRun();

  // 可选：立即执行一次（用于测试）
  if (process.argv.includes('--now')) {
    console.log('⚡ 立即执行一次聚合任务...');
    runAggregation();
  }
};

// 优雅退出处理
process.on('SIGINT', () => {
  console.log('\n👋 每日统计聚合Worker已退出');
  process.exit(0);
});

// 启动定时任务
startScheduler();

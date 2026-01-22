<template>
  <div class="dashboard-container">
    <div class="container">
      <div class="header">
        <h1>{{ $t('dashboard.welcome') }}</h1>
        <div class="header-actions">
          <select v-model="selectedSiteId" @change="loadStats" class="site-selector">
            <option value="">{{ $t('tracking.selectSite') }}</option>
            <option v-for="site in sites" :key="site.id" :value="site.id">
              {{ site.name }}
            </option>
          </select>
        </div>
      </div>

      <div v-if="loading" class="loading">{{ $t('common.loading') }}</div>

      <div v-else-if="!selectedSiteId" class="no-site">
        <div class="empty-state">
          <div class="empty-title">还没有选择站点</div>
          <div class="empty-desc">先创建站点并安装追踪代码，开始采集访问数据。</div>
          <div class="empty-actions">
            <router-link to="/user/sites" class="btn btn-primary">
              {{ $t('sites.addSite') }}
            </router-link>
            <router-link to="/user/tracking" class="btn btn-secondary">
              获取追踪代码
            </router-link>
          </div>
        </div>
      </div>

      <div v-else class="stats-content">
        <!-- 统计卡片 -->
        <div class="stats-cards">
          <div class="stat-card">
            <div class="stat-icon">📊</div>
            <div class="stat-info">
              <div class="stat-value">{{ overview.totalVisits || 0 }}</div>
              <div class="stat-label">{{ $t('dashboard.totalVisits') }}</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">👥</div>
            <div class="stat-info">
              <div class="stat-value">{{ overview.uniqueIps || 0 }}</div>
              <div class="stat-label">{{ $t('dashboard.uniqueIps') }}</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">📅</div>
            <div class="stat-info">
              <div class="stat-value">{{ overview.todayVisits || 0 }}</div>
              <div class="stat-label">{{ $t('dashboard.todayVisits') }}</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">🔥</div>
            <div class="stat-info">
              <div class="stat-value">{{ realtime.onlineVisitors || 0 }}</div>
              <div class="stat-label">{{ $t('dashboard.realtimeVisitors') }}</div>
            </div>
          </div>
        </div>

        <!-- 时间趋势图 -->
        <div class="chart-section">
          <div class="section-header">
            <h2>{{ $t('dashboard.timeline') }}</h2>
            <div class="range-selector">
              <button
                v-for="range in timeRanges"
                :key="range.value"
                @click="changeTimeRange(range.value)"
                :class="{ active: selectedRange === range.value }"
                class="range-btn"
              >
                {{ range.label }}
              </button>
            </div>
          </div>
          <div class="chart-container">
            <canvas ref="timelineChart"></canvas>
          </div>
        </div>

        <!-- 地理分布 -->
        <div class="location-section">
          <h2>{{ $t('dashboard.locations') }}</h2>
          <div class="location-grid">
            <div class="location-column">
              <h3>{{ $t('stats.country') }}</h3>
              <div class="location-list">
                <div
                  v-for="loc in locations.countries"
                  :key="loc.country"
                  class="location-item"
                >
                  <span class="location-name">{{ loc.country || 'Unknown' }}</span>
                  <span class="location-count">{{ loc.visitCount }}</span>
                </div>
                <div v-if="locations.countries.length === 0" class="no-data">
                  暂无数据
                </div>
              </div>
            </div>
            <div class="location-column">
              <h3>{{ $t('stats.city') }}</h3>
              <div class="location-list">
                <div
                  v-for="loc in locations.cities"
                  :key="loc.city"
                  class="location-item"
                >
                  <span class="location-name">{{ loc.city || 'Unknown' }}</span>
                  <span class="location-count">{{ loc.visitCount }}</span>
                </div>
                <div v-if="locations.cities.length === 0" class="no-data">
                  暂无数据
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 热门页面 -->
        <div class="pages-section">
          <h2>{{ $t('dashboard.topPages') }}</h2>
          <div class="pages-table">
            <table>
              <thead>
                <tr>
                  <th>{{ $t('stats.urlPath') }}</th>
                  <th>{{ $t('stats.visitCount') }}</th>
                  <th>{{ $t('stats.uniqueVisitors') }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="page in topPages" :key="page.urlPath">
                  <td class="url-cell">{{ page.urlPath }}</td>
                  <td>{{ page.visitCount }}</td>
                  <td>{{ page.uniqueVisitors }}</td>
                </tr>
                <tr v-if="topPages.length === 0">
                  <td colspan="3" class="no-data">暂无数据</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { sitesAPI, statsAPI } from '@/services/api'
import { Chart, registerables } from 'chart.js'

Chart.register(...registerables)

const loading = ref(true)
const sites = ref([])
const selectedSiteId = ref('')
const overview = ref({})
const realtime = ref({})
const timeline = ref([])
const locations = ref({ countries: [], cities: [] })
const topPages = ref([])
const selectedRange = ref('7d')
const timelineChart = ref(null)
let chartInstance = null

const timeRanges = [
  { value: '7d', label: '7天' },
  { value: '30d', label: '30天' },
  { value: '90d', label: '90天' }
]

let realtimeInterval = null

const loadSites = async () => {
  try {
    const data = await sitesAPI.getAll()
    sites.value = data.sites || []
    if (sites.value.length > 0) {
      selectedSiteId.value = sites.value[0].id
      await loadStats()
    }
  } catch (error) {
    console.error('加载站点失败:', error)
  } finally {
    loading.value = false
  }
}

const loadStats = async () => {
  if (!selectedSiteId.value) return

  loading.value = true
  try {
    // 加载所有统计数据
    const [overviewData, timelineData, locationsData, pagesData, realtimeData] = await Promise.all([
      statsAPI.getOverview(selectedSiteId.value),
      statsAPI.getTimeline(selectedSiteId.value, selectedRange.value),
      statsAPI.getLocations(selectedSiteId.value),
      statsAPI.getTopPages(selectedSiteId.value, 10),
      statsAPI.getRealtime(selectedSiteId.value)
    ])

    overview.value = overviewData
    timeline.value = timelineData
    locations.value = locationsData
    topPages.value = pagesData
    realtime.value = realtimeData

    // 渲染图表
    renderChart()
  } catch (error) {
    console.error('加载统计数据失败:', error)
  } finally {
    loading.value = false
  }
}

const changeTimeRange = async (range) => {
  selectedRange.value = range
  try {
    const timelineData = await statsAPI.getTimeline(selectedSiteId.value, range)
    timeline.value = timelineData
    renderChart()
  } catch (error) {
    console.error('加载时间序列数据失败:', error)
  }
}

const renderChart = () => {
  if (!timelineChart.value) return

  // 销毁旧图表
  if (chartInstance) {
    chartInstance.destroy()
  }

  const ctx = timelineChart.value.getContext('2d')

  chartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: timeline.value.map(item => item.date),
      datasets: [
        {
          label: '访问量',
          data: timeline.value.map(item => item.visits),
          borderColor: 'rgb(56, 189, 248)',
          backgroundColor: 'rgba(56, 189, 248, 0.15)',
          tension: 0.4,
          fill: true
        },
        {
          label: '独立IP',
          data: timeline.value.map(item => item.uniqueIps),
          borderColor: 'rgb(34, 197, 94)',
          backgroundColor: 'rgba(34, 197, 94, 0.12)',
          tension: 0.4,
          fill: true
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: true,
          position: 'top',
          labels: {
            color: '#e5e7eb'
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            color: '#9ca3af'
          },
          grid: {
            color: 'rgba(255, 255, 255, 0.1)'
          }
        },
        x: {
          ticks: {
            color: '#9ca3af'
          },
          grid: {
            color: 'rgba(255, 255, 255, 0.1)'
          }
        }
      }
    }
  })
}

const loadRealtime = async () => {
  if (!selectedSiteId.value) return
  try {
    const data = await statsAPI.getRealtime(selectedSiteId.value)
    realtime.value = data
  } catch (error) {
    console.error('加载实时数据失败:', error)
  }
}

onMounted(() => {
  loadSites()
  // 每30秒更新实时数据
  realtimeInterval = setInterval(loadRealtime, 30000)
})

onUnmounted(() => {
  if (chartInstance) {
    chartInstance.destroy()
  }
  if (realtimeInterval) {
    clearInterval(realtimeInterval)
  }
})
</script>

<style scoped>
.dashboard-container {
  padding: 0;
}

.container {
  max-width: 1400px;
  margin: 0 auto;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
}

.header h1 {
  color: var(--text);
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 15px;
  align-items: center;
}

.site-selector {
  padding: 10px 15px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  color: white;
  font-size: 14px;
  cursor: pointer;
  min-width: 200px;
}

.site-selector option {
  background: #1f2937;
  color: white;
}

.loading {
  text-align: center;
  padding: 50px;
  color: var(--muted);
  font-size: 18px;
}

.no-site {
  padding: 60px 20px;
}

.no-site p {
  font-size: 18px;
  margin-bottom: 20px;
}

.stats-content {
  animation: fadeIn 0.5s ease-in;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.stat-card {
  background: var(--panel);
  border: 1px solid var(--panel-border);
  border-radius: 12px;
  padding: 24px;
  display: flex;
  align-items: center;
  gap: 20px;
  transition: all 0.3s ease;
}

.stat-card:hover {
  background: rgba(255, 255, 255, 0.08);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.stat-icon {
  font-size: 40px;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 32px;
  font-weight: bold;
  color: var(--text);
  margin-bottom: 5px;
}

.stat-label {
  font-size: 14px;
  color: var(--muted);
}

.chart-section {
  background: var(--panel);
  border: 1px solid var(--panel-border);
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 30px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section-header h2 {
  color: var(--text);
  margin: 0;
  font-size: 20px;
}

.range-selector {
  display: flex;
  gap: 10px;
}

.range-btn {
  padding: 8px 16px;
  background: rgba(15, 23, 42, 0.5);
  border: 1px solid rgba(148, 163, 184, 0.2);
  border-radius: 6px;
  color: var(--muted);
  cursor: pointer;
  transition: all 0.3s;
}

.range-btn:hover {
  background: rgba(255, 255, 255, 0.15);
}

.range-btn.active {
  background: var(--accent);
  border-color: var(--accent);
  color: #0b1120;
}

.chart-container {
  height: 300px;
  position: relative;
}

.location-section {
  background: var(--panel);
  border: 1px solid var(--panel-border);
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 30px;
}

.location-section h2 {
  color: var(--text);
  margin: 0 0 20px 0;
  font-size: 20px;
}

.location-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 30px;
}

.location-column h3 {
  color: var(--muted);
  font-size: 16px;
  margin: 0 0 15px 0;
}

.location-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.location-item {
  display: flex;
  justify-content: space-between;
  padding: 12px;
  background: rgba(15, 23, 42, 0.45);
  border-radius: 8px;
  transition: background 0.2s;
}

.location-item:hover {
  background: rgba(255, 255, 255, 0.08);
}

.location-name {
  color: var(--text);
}

.location-count {
  color: var(--accent);
  font-weight: bold;
}

.pages-section {
  background: var(--panel);
  border: 1px solid var(--panel-border);
  border-radius: 12px;
  padding: 24px;
}

.pages-section h2 {
  color: var(--text);
  margin: 0 0 20px 0;
  font-size: 20px;
}

.pages-table {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
}

thead tr {
  border-bottom: 2px solid rgba(255, 255, 255, 0.1);
}

th {
  padding: 12px;
  text-align: left;
  color: #9ca3af;
  font-weight: 600;
  font-size: 14px;
}

td {
  padding: 12px;
  color: var(--text);
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.url-cell {
  max-width: 400px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.no-data {
  text-align: center;
  padding: 30px;
  color: var(--muted);
}

.btn {
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s;
}

.btn-primary {
  background: var(--accent);
  color: #0b1120;
  text-decoration: none;
  display: inline-block;
}

.btn-primary:hover {
  background: var(--accent-strong);
}

.btn-danger {
  background: var(--danger);
  color: #0b1120;
}

.btn-danger:hover {
  background: #e11d48;
}
</style>

<template>
  <div class="site-detail-container">
    <div class="container">
      <div class="header">
        <div>
          <h1>站点统计详情</h1>
          <p class="muted">
            {{ siteInfo.name || '未知站点' }} · {{ siteInfo.url || '-' }}
          </p>
          <p class="muted" v-if="siteInfo.ownerUsername">
            所有者: {{ siteInfo.ownerUsername }} ({{ siteInfo.ownerEmail }})
          </p>
        </div>
        <button class="ghost-btn" @click="goBack">返回列表</button>
      </div>

      <div v-if="loading" class="loading">{{ $t('common.loading') }}</div>

      <div v-else class="content">
        <div class="stats-overview">
          <div class="stat-card">
            <div class="stat-icon icon-violet"><AppIcon name="trending" :size="24" /></div>
            <div class="stat-info">
              <div class="stat-value">{{ formatNumber(overview.totalVisits) }}</div>
              <div class="stat-label">{{ $t('dashboard.totalVisits') }}</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon icon-cyan"><AppIcon name="compass" :size="24" /></div>
            <div class="stat-info">
              <div class="stat-value">{{ formatNumber(overview.uniqueIps) }}</div>
              <div class="stat-label">{{ $t('dashboard.uniqueIps') }}</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon icon-green"><AppIcon name="clock" :size="24" /></div>
            <div class="stat-info">
              <div class="stat-value">{{ formatNumber(realtime.onlineVisitors) }}</div>
              <div class="stat-label">{{ $t('dashboard.realtimeVisitors') }}</div>
            </div>
          </div>
        </div>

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

        <div class="grid">
          <div class="panel">
            <h3>{{ $t('stats.locations') }}</h3>
            <div class="location-grid">
              <div>
                <h4>{{ $t('stats.country') }}</h4>
                <div v-for="loc in locations.countries" :key="loc.country" class="row">
                  <span>{{ loc.country || 'Unknown' }}</span>
                  <span>{{ formatNumber(loc.visitCount) }}</span>
                </div>
                <div v-if="locations.countries.length === 0" class="muted">暂无数据</div>
              </div>
              <div>
                <h4>{{ $t('stats.city') }}</h4>
                <div v-for="loc in locations.cities" :key="loc.city" class="row">
                  <span>{{ loc.city || 'Unknown' }}</span>
                  <span>{{ formatNumber(loc.visitCount) }}</span>
                </div>
                <div v-if="locations.cities.length === 0" class="muted">暂无数据</div>
              </div>
            </div>
          </div>

          <div class="panel">
            <h3>{{ $t('dashboard.topPages') }}</h3>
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
                  <td>{{ formatNumber(page.visitCount) }}</td>
                  <td>{{ formatNumber(page.uniqueVisitors) }}</td>
                </tr>
                <tr v-if="topPages.length === 0">
                  <td colspan="3" class="muted">暂无数据</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="panel">
          <div class="panel-header">
            <h3>{{ $t('stats.ipList') }}</h3>
            <select v-model="ipLimit" @change="loadIps" class="limit-selector">
              <option v-for="item in ipLimitOptions" :key="item" :value="item">
                {{ item }} 条
              </option>
            </select>
          </div>
          <table>
            <thead>
              <tr>
                <th>{{ $t('stats.ipAddress') }}</th>
                <th>{{ $t('stats.visitCount') }}</th>
                <th>{{ $t('stats.lastVisit') }}</th>
                <th>{{ $t('stats.firstVisit') }}</th>
                <th>{{ $t('stats.country') }}</th>
                <th>{{ $t('stats.city') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in ips" :key="item.ipAddress">
                <td class="mono">{{ item.ipAddress }}</td>
                <td>{{ formatNumber(item.visitCount) }}</td>
                <td>{{ formatDateTime(item.lastVisit) }}</td>
                <td>{{ formatDateTime(item.firstVisit) }}</td>
                <td>{{ item.country || '-' }}</td>
                <td>{{ item.city || '-' }}</td>
              </tr>
              <tr v-if="ips.length === 0">
                <td colspan="6" class="muted">暂无数据</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { adminAPI, statsAPI } from '@/services/api'
import { Chart, registerables } from 'chart.js'
import AppIcon from '@/components/AppIcon.vue'

Chart.register(...registerables)

const route = useRoute()
const router = useRouter()
const loading = ref(true)
const siteInfo = ref({})
const overview = ref({})
const realtime = ref({})
const timeline = ref([])
const locations = ref({ countries: [], cities: [] })
const topPages = ref([])
const ips = ref([])
const selectedRange = ref('7d')
const timelineChart = ref(null)
let chartInstance = null

const ipLimit = ref(100)
const ipLimitOptions = [50, 100, 200, 500]

const timeRanges = [
  { value: '7d', label: '7天' },
  { value: '30d', label: '30天' },
  { value: '90d', label: '90天' }
]

const siteId = () => route.params.id

const loadSiteInfo = async () => {
  const data = await adminAPI.getAllSites()
  siteInfo.value = (data.sites || []).find((item) => String(item.id) === String(siteId())) || {}
}

const loadStats = async () => {
  const [overviewData, timelineData, locationsData, pagesData, realtimeData, ipData] = await Promise.all([
    statsAPI.getOverview(siteId()),
    statsAPI.getTimeline(siteId(), selectedRange.value),
    statsAPI.getLocations(siteId()),
    statsAPI.getTopPages(siteId(), 10),
    statsAPI.getRealtime(siteId()),
    statsAPI.getIPs(siteId(), ipLimit.value)
  ])
  overview.value = overviewData
  timeline.value = timelineData
  locations.value = locationsData
  topPages.value = pagesData
  realtime.value = realtimeData
  ips.value = ipData || []
  renderChart()
}

const changeTimeRange = async (range) => {
  selectedRange.value = range
  const timelineData = await statsAPI.getTimeline(siteId(), range)
  timeline.value = timelineData
  renderChart()
}

const loadIps = async () => {
  ips.value = await statsAPI.getIPs(siteId(), ipLimit.value)
}

const renderChart = () => {
  if (!timelineChart.value) return
  if (chartInstance) {
    chartInstance.destroy()
  }
  const ctx = timelineChart.value.getContext('2d')
  chartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: timeline.value.map((item) => item.date),
      datasets: [
        {
          label: '访问量',
          data: timeline.value.map((item) => item.visits),
          borderColor: 'rgb(251, 146, 60)',
          backgroundColor: 'rgba(251, 146, 60, 0.18)',
          tension: 0.35,
          fill: true
        }
      ]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          display: false
        }
      },
      scales: {
        x: {
          grid: { color: 'rgba(255, 255, 255, 0.06)' },
          ticks: { color: '#cbd5f5' }
        },
        y: {
          grid: { color: 'rgba(255, 255, 255, 0.06)' },
          ticks: { color: '#cbd5f5' }
        }
      }
    }
  })
}

onUnmounted(() => {
  if (chartInstance) {
    chartInstance.destroy()
  }
})

const goBack = () => {
  router.push('/admin/sites')
}

const formatNumber = (value) => {
  if (value === null || value === undefined) return '0'
  return Number(value).toLocaleString('zh-CN')
}

const formatDateTime = (value) => {
  if (!value) return '-'
  return new Date(value).toLocaleString('zh-CN')
}

onMounted(async () => {
  loading.value = true
  try {
    await loadSiteInfo()
    await loadStats()
  } catch (error) {
    console.error('加载站点详情失败:', error)
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.site-detail-container {
  padding: 0;
}

.container {
  max-width: 1600px;
  margin: 0 auto;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 20px;
  margin-bottom: 28px;
}

.header h1 {
  margin: 0;
}

.muted {
  color: var(--muted);
  margin: 6px 0 0;
}

.loading {
  text-align: center;
  padding: 50px 0;
  color: var(--muted);
}

.content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.stats-overview {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
}

.stat-card {
  background: var(--panel);
  border: 1px solid var(--panel-border);
  border-radius: 12px;
  padding: 18px;
  display: flex;
  gap: 14px;
  align-items: center;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-md);
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.icon-green { background: rgba(34, 197, 94, 0.16); color: #86efac; }
.icon-cyan { background: rgba(56, 189, 248, 0.16); color: #7dd3fc; }
.icon-violet { background: rgba(139, 92, 246, 0.16); color: #c4b5fd; }

.stat-value {
  font-size: 26px;
  font-weight: 700;
}

.stat-label {
  color: var(--muted);
  font-size: 13px;
}

.chart-section {
  background: var(--panel);
  border: 1px solid var(--panel-border);
  border-radius: 14px;
  padding: 20px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.range-selector {
  display: flex;
  gap: 8px;
}

.range-btn {
  background: rgba(251, 146, 60, 0.15);
  border: 1px solid rgba(251, 146, 60, 0.4);
  color: #ffedd5;
  padding: 6px 12px;
  border-radius: 999px;
  cursor: pointer;
  font-size: 12px;
}

.range-btn.active {
  background: rgba(251, 146, 60, 0.35);
}

.chart-container {
  height: 320px;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 20px;
}

.panel {
  background: var(--panel);
  border: 1px solid var(--panel-border);
  border-radius: 14px;
  padding: 18px;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.location-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.row {
  display: flex;
  justify-content: space-between;
  padding: 6px 0;
  border-bottom: 1px dashed rgba(255, 255, 255, 0.06);
}

table {
  width: 100%;
  border-collapse: collapse;
}

th,
td {
  padding: 10px 8px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  text-align: left;
}

th {
  color: var(--muted);
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.4px;
}

.mono {
  font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
}

.url-cell {
  max-width: 280px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.limit-selector {
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: #e5e7eb;
  padding: 6px 10px;
  border-radius: 10px;
}

.ghost-btn {
  padding: 8px 14px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: transparent;
  color: #f8fafc;
  cursor: pointer;
}
  
@media (max-width: 960px) {
  .header {
    flex-direction: column;
    align-items: flex-start;
  }
  .location-grid {
    grid-template-columns: 1fr;
  }
}
</style>

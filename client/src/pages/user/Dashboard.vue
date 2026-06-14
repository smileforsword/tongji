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
            <div class="stat-icon icon-violet"><AppIcon name="chart" :size="24" /></div>
            <div class="stat-info">
              <div class="stat-value">{{ overview.totalVisits || 0 }}</div>
              <div class="stat-label">{{ $t('dashboard.totalVisits') }}</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon icon-blue"><AppIcon name="users" :size="24" /></div>
            <div class="stat-info">
              <div class="stat-value">{{ overview.uniqueIps || 0 }}</div>
              <div class="stat-label">{{ $t('dashboard.uniqueIps') }}</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon icon-cyan"><AppIcon name="activity" :size="24" /></div>
            <div class="stat-info">
              <div class="stat-value">{{ overview.todayVisits || 0 }}</div>
              <div class="stat-label">{{ $t('dashboard.todayVisits') }}</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon icon-green"><AppIcon name="trending" :size="24" /></div>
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

        <div class="insights-grid">
          <div class="panel">
            <h2>主要来源</h2>
            <div class="list">
              <div v-for="item in sources" :key="item.source" class="list-row">
                <span class="list-label">{{ item.source }}</span>
                <span class="list-value">{{ formatNumber(item.visitCount) }}</span>
              </div>
              <div v-if="sources.length === 0" class="no-data">暂无数据</div>
            </div>
          </div>

          <div class="panel">
            <h2>{{ $t('dashboard.topPages') }}</h2>
            <div class="list">
              <div v-for="page in topPages" :key="page.urlPath" class="list-row">
                <span class="list-label">{{ page.urlPath }}</span>
                <span class="list-value">{{ formatNumber(page.visitCount) }}</span>
              </div>
              <div v-if="topPages.length === 0" class="no-data">暂无数据</div>
            </div>
          </div>

          <div class="panel">
            <div class="panel-header">
              <h2>{{ $t('dashboard.locations') }}</h2>
            </div>
            <div class="map-container">
              <div ref="worldMapRef" class="world-map"></div>
              <div v-if="locations.countries.length === 0" class="map-empty">暂无国家数据</div>
            </div>
          </div>

          <div class="panel">
            <h2>浏览器</h2>
            <div class="list">
              <div v-for="item in browsers" :key="item.browser" class="list-row">
                <span class="list-label">{{ item.browser }}</span>
                <span class="list-value">{{ formatNumber(item.visitCount) }}</span>
              </div>
              <div v-if="browsers.length === 0" class="no-data">暂无数据</div>
            </div>
          </div>
        </div>

        <div class="ip-detail-section">
          <div class="section-header">
            <h2>IP详细信息</h2>
            <span class="muted">点击IP可查看侧边栏详情</span>
          </div>
          <div class="ip-table">
            <table>
              <thead>
                <tr>
                  <th>{{ $t('stats.ipAddress') }}</th>
                  <th>访问时间</th>
                  <th>来源页面</th>
                  <th>入口页面</th>
                  <th>新访客</th>
                  <th>平均访问时间</th>
                  <th>浏览量(PV)</th>
                  <th>浏览器</th>
                  <th>{{ $t('stats.city') }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="item in ipList" :key="item.ipAddress" @click="openIpDetail(item.ipAddress)">
                  <td class="mono">{{ item.ipAddress }}</td>
                  <td>{{ formatDateTime(item.lastVisit) }}</td>
                  <td class="ellipsis">{{ item.referrerUrl || '-' }}</td>
                  <td class="ellipsis">{{ item.entryUrl || '-' }}</td>
                  <td>{{ item.isNewVisitor ? '是' : '否' }}</td>
                  <td>{{ formatDuration(item.avgVisitDuration) }}</td>
                  <td>{{ formatNumber(item.visitCount) }}</td>
                  <td>{{ item.browser || '-' }}</td>
                  <td>{{ item.city || '-' }}</td>
                </tr>
                <tr v-if="ipList.length === 0">
                  <td colspan="9" class="no-data">暂无数据</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div v-if="ipDetail" class="sidebar-overlay" @click="closeIpDetail"></div>
  <aside v-if="ipDetail" class="ip-sidebar">
    <div class="sidebar-header">
      <h3>IP详情</h3>
      <button class="ghost-btn" @click="closeIpDetail">关闭</button>
    </div>
    <div class="sidebar-content">
      <div class="detail-row"><span>IP地址</span><span class="mono">{{ ipDetail.ipAddress }}</span></div>
      <div class="detail-row"><span>访问时间</span><span>{{ formatDateTime(ipDetail.lastVisit) }}</span></div>
      <div class="detail-row"><span>首次访问</span><span>{{ formatDateTime(ipDetail.firstVisit) }}</span></div>
      <div class="detail-row"><span>来源页面</span><span class="ellipsis">{{ ipDetail.referrerUrl || '-' }}</span></div>
      <div class="detail-row"><span>入口页面</span><span class="ellipsis">{{ ipDetail.entryUrl || '-' }}</span></div>
      <div class="detail-row"><span>新访客</span><span>{{ ipDetail.isNewVisitor ? '是' : '否' }}</span></div>
      <div class="detail-row"><span>平均访问时间</span><span>{{ formatDuration(ipDetail.avgVisitDuration) }}</span></div>
      <div class="detail-row"><span>浏览量(PV)</span><span>{{ formatNumber(ipDetail.visitCount) }}</span></div>
      <div class="detail-row"><span>浏览器</span><span>{{ ipDetail.browser || '-' }}</span></div>
      <div class="detail-row"><span>城市</span><span>{{ ipDetail.city || '-' }}</span></div>
      <div class="detail-row"><span>国家</span><span>{{ ipDetail.country || '-' }}</span></div>
    </div>
  </aside>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { sitesAPI, statsAPI } from '@/services/api'
import { Chart, registerables } from 'chart.js'
import * as echarts from 'echarts'
import { feature } from 'topojson-client'
import worldTopoJson from 'world-atlas/countries-50m.json'
import AppIcon from '@/components/AppIcon.vue'

Chart.register(...registerables)

// 国家名映射表：geoip 返回 ISO 代码或英文名，统一桥接到
// world-atlas 地图英文名（mapName）与前端展示中文名（cn）。
// mapName 必须与 world-atlas/countries-110m 的 properties.name 完全一致。
const COUNTRY_MAP = {
  CN: { mapName: 'China', cn: '中国' },
  US: { mapName: 'United States of America', cn: '美国' },
  JP: { mapName: 'Japan', cn: '日本' },
  GB: { mapName: 'United Kingdom', cn: '英国' },
  DE: { mapName: 'Germany', cn: '德国' },
  FR: { mapName: 'France', cn: '法国' },
  KR: { mapName: 'South Korea', cn: '韩国' },
  KP: { mapName: 'North Korea', cn: '朝鲜' },
  RU: { mapName: 'Russia', cn: '俄罗斯' },
  IN: { mapName: 'India', cn: '印度' },
  CA: { mapName: 'Canada', cn: '加拿大' },
  AU: { mapName: 'Australia', cn: '澳大利亚' },
  BR: { mapName: 'Brazil', cn: '巴西' },
  IT: { mapName: 'Italy', cn: '意大利' },
  ES: { mapName: 'Spain', cn: '西班牙' },
  NL: { mapName: 'Netherlands', cn: '荷兰' },
  SE: { mapName: 'Sweden', cn: '瑞典' },
  SG: { mapName: 'Singapore', cn: '新加坡' },
  TW: { mapName: 'Taiwan', cn: '台湾' },
  MX: { mapName: 'Mexico', cn: '墨西哥' },
  ZA: { mapName: 'South Africa', cn: '南非' },
  TR: { mapName: 'Turkey', cn: '土耳其' },
  AR: { mapName: 'Argentina', cn: '阿根廷' },
  TH: { mapName: 'Thailand', cn: '泰国' },
  VN: { mapName: 'Vietnam', cn: '越南' },
  ID: { mapName: 'Indonesia', cn: '印度尼西亚' },
  MY: { mapName: 'Malaysia', cn: '马来西亚' },
  PH: { mapName: 'Philippines', cn: '菲律宾' },
  NZ: { mapName: 'New Zealand', cn: '新西兰' },
  CH: { mapName: 'Switzerland', cn: '瑞士' },
  BE: { mapName: 'Belgium', cn: '比利时' },
  AT: { mapName: 'Austria', cn: '奥地利' },
  NO: { mapName: 'Norway', cn: '挪威' },
  DK: { mapName: 'Denmark', cn: '丹麦' },
  FI: { mapName: 'Finland', cn: '芬兰' },
  PL: { mapName: 'Poland', cn: '波兰' },
  PT: { mapName: 'Portugal', cn: '葡萄牙' },
  GR: { mapName: 'Greece', cn: '希腊' },
  EG: { mapName: 'Egypt', cn: '埃及' },
  IL: { mapName: 'Israel', cn: '以色列' },
  SA: { mapName: 'Saudi Arabia', cn: '沙特阿拉伯' },
  AE: { mapName: 'United Arab Emirates', cn: '阿联酋' },
  PK: { mapName: 'Pakistan', cn: '巴基斯坦' },
  BD: { mapName: 'Bangladesh', cn: '孟加拉国' },
  UA: { mapName: 'Ukraine', cn: '乌克兰' },
  IR: { mapName: 'Iran', cn: '伊朗' },
  IE: { mapName: 'Ireland', cn: '爱尔兰' }
}

// 兼容测试数据中存的是英文全名（如 'United States'）的情况：
// 把英文名也指向同一条映射记录。
const NAME_ALIAS = {
  'United States': 'US',
  'United States of America': 'US',
  Korea: 'KR',
  'Russian Federation': 'RU'
}

// 把数据库 country 字段（ISO 代码 / 英文名）解析为映射记录
const resolveCountry = (raw) => {
  if (!raw || raw === 'Local' || raw === 'Unknown') return null
  if (COUNTRY_MAP[raw]) return COUNTRY_MAP[raw]
  const code = NAME_ALIAS[raw]
  if (code && COUNTRY_MAP[code]) return COUNTRY_MAP[code]
  // raw 本身可能已是地图英文名，遍历查一次
  const hit = Object.values(COUNTRY_MAP).find((c) => c.mapName === raw)
  return hit || null
}

// 地图英文名 → 中文名，用于 tooltip 展示
const MAP_NAME_TO_CN = Object.values(COUNTRY_MAP).reduce((acc, c) => {
  acc[c.mapName] = c.cn
  return acc
}, {})

// 把横跨 ±180° 反子午线的多边形环按经线切成两段，避免 ECharts
// 平面渲染时产生横贯全图的裂痕（俄罗斯、斐济等）。
const splitRingAtAntimeridian = (ring) => {
  const segments = []
  let current = [ring[0]]
  for (let i = 1; i < ring.length; i++) {
    const [prevLon, prevLat] = ring[i - 1]
    const [lon, lat] = ring[i]
    if (Math.abs(lon - prevLon) > 180) {
      // 发生跳变：在边界处插值断开
      const dir = prevLon > 0 ? 1 : -1
      const boundary = 180 * dir
      const otherBoundary = -boundary
      const span = 360 - Math.abs(lon - prevLon)
      const t = (boundary - prevLon) / ((lon + 360 * dir) - prevLon)
      const latAtBoundary = prevLat + (lat - prevLat) * t
      current.push([boundary, latAtBoundary])
      segments.push(current)
      current = [[otherBoundary, latAtBoundary], [lon, lat]]
    } else {
      current.push([lon, lat])
    }
  }
  segments.push(current)
  return segments
}

const fixAntimeridian = (geoJson) => {
  for (const feat of geoJson.features) {
    const geom = feat.geometry
    if (!geom) continue
    const polygons = geom.type === 'MultiPolygon' ? geom.coordinates : [geom.coordinates]
    const fixedPolygons = []
    let changed = false
    for (const poly of polygons) {
      const outer = poly[0]
      const crosses = outer.some((pt, i) => i > 0 && Math.abs(pt[0] - outer[i - 1][0]) > 180)
      if (crosses) {
        changed = true
        for (const seg of splitRingAtAntimeridian(outer)) {
          fixedPolygons.push([seg])
        }
      } else {
        fixedPolygons.push(poly)
      }
    }
    if (changed) {
      feat.geometry = { type: 'MultiPolygon', coordinates: fixedPolygons }
    }
  }
  return geoJson
}

// 注册世界地图（本地数据，仅注册一次）
let worldMapRegistered = false
const registerWorldMap = () => {
  if (worldMapRegistered) return
  const geoJson = feature(worldTopoJson, worldTopoJson.objects.countries)
  fixAntimeridian(geoJson)
  echarts.registerMap('world', geoJson)
  worldMapRegistered = true
}

const loading = ref(true)
const sites = ref([])
const selectedSiteId = ref('')
const overview = ref({})
const realtime = ref({})
const timeline = ref([])
const locations = ref({ countries: [], cities: [] })
const topPages = ref([])
const sources = ref([])
const browsers = ref([])
const ipList = ref([])
const ipDetail = ref(null)
const selectedRange = ref('7d')
const timelineChart = ref(null)
const worldMapRef = ref(null)
let chartInstance = null
let worldMapInstance = null

const timeRanges = [
  { value: '7d', label: '7天' },
  { value: '30d', label: '30天' },
  { value: '90d', label: '90天' }
]

let realtimeInterval = null
const handleResize = () => {
  if (worldMapInstance) {
    worldMapInstance.resize()
  }
}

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
    const [overviewData, timelineData, locationsData, pagesData, realtimeData, sourcesData, browsersData, ipsData] = await Promise.all([
      statsAPI.getOverview(selectedSiteId.value),
      statsAPI.getTimeline(selectedSiteId.value, selectedRange.value),
      statsAPI.getLocations(selectedSiteId.value),
      statsAPI.getTopPages(selectedSiteId.value, 10),
      statsAPI.getRealtime(selectedSiteId.value),
      statsAPI.getSources(selectedSiteId.value, 10),
      statsAPI.getBrowsers(selectedSiteId.value, 10),
      statsAPI.getIPs(selectedSiteId.value, 20)
    ])

    overview.value = overviewData
    timeline.value = timelineData
    locations.value = locationsData
    topPages.value = pagesData
    realtime.value = realtimeData
    sources.value = sourcesData
    browsers.value = browsersData
    ipList.value = ipsData

    // 渲染图表
    renderChart()
    await nextTick()
    renderWorldMap()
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

const renderWorldMap = () => {
  if (!worldMapRef.value) return

  registerWorldMap()

  if (!worldMapInstance) {
    worldMapInstance = echarts.init(worldMapRef.value, null, { renderer: 'canvas' })
  }

  worldMapInstance.clear()

  // 把数据库国家（ISO 代码 / 英文名）聚合到地图英文名上
  const aggregated = new Map()
  for (const item of locations.value.countries || []) {
    const info = resolveCountry(item.country)
    if (!info) continue
    aggregated.set(info.mapName, (aggregated.get(info.mapName) || 0) + (item.visitCount || 0))
  }
  const data = Array.from(aggregated, ([name, value]) => ({ name, value }))

  const maxValue = data.reduce((max, item) => Math.max(max, item.value), 0) || 1

  worldMapInstance.setOption({
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      renderMode: 'html',
      confine: true,
      formatter: (params) => {
        if (!params.name) return ''
        const cn = MAP_NAME_TO_CN[params.name] || params.name
        return `${cn}<br/>访问: ${params.value || 0}`
      }
    },
    visualMap: {
      min: 1,
      max: maxValue,
      show: false,
      inRange: {
        color: ['#dbeafe', '#93c5fd', '#2563eb']
      },
      outOfRange: {
        color: ['#e2e8f0']
      }
    },
    series: [
      {
        type: 'map',
        map: 'world',
        roam: false,
        animation: false,
        silent: false,
        zoom: 1.15,
        center: [0, 0],
        emphasis: {
          disabled: false,
          itemStyle: {
            areaColor: '#60a5fa',
            borderColor: '#94a3b8',
            borderWidth: 0.5
          },
          label: { show: false }
        },
        select: { disabled: true },
        selectedMode: false,
        itemStyle: {
          areaColor: '#e2e8f0',
          borderColor: '#94a3b8',
          borderWidth: 0.5,
          borderType: 'solid'
        },
        label: { show: false },
        data
      }
    ]
  })

  requestAnimationFrame(() => {
    if (worldMapInstance) {
      worldMapInstance.resize()
    }
  })
  setTimeout(() => {
    if (worldMapInstance) {
      worldMapInstance.resize()
    }
  }, 200)
}

const openIpDetail = async (ip) => {
  if (!selectedSiteId.value) return
  try {
    ipDetail.value = await statsAPI.getIpDetail(selectedSiteId.value, ip)
  } catch (error) {
    console.error('加载IP详情失败:', error)
  }
}

const closeIpDetail = () => {
  ipDetail.value = null
}

const formatNumber = (value) => {
  if (value === null || value === undefined) return '0'
  return Number(value).toLocaleString('zh-CN')
}

const formatDateTime = (value) => {
  if (!value) return '-'
  return new Date(value).toLocaleString('zh-CN')
}

const formatDuration = (seconds) => {
  if (!seconds) return '0s'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  if (mins === 0) return `${secs}s`
  return `${mins}m ${secs}s`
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
  window.addEventListener('resize', handleResize)
  setTimeout(() => {
    renderWorldMap()
  }, 300)
})

watch(
  () => locations.value,
  () => {
    renderWorldMap()
  },
  { deep: true }
)

onUnmounted(() => {
  if (chartInstance) {
    chartInstance.destroy()
  }
  if (worldMapInstance) {
    worldMapInstance.dispose()
  }
  if (realtimeInterval) {
    clearInterval(realtimeInterval)
  }
  window.removeEventListener('resize', handleResize)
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

.insights-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.panel {
  background: var(--panel);
  border: 1px solid var(--panel-border);
  border-radius: 12px;
  padding: 20px;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.panel h2 {
  margin: 0 0 12px;
  font-size: 18px;
}

.list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.list-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
  padding-bottom: 8px;
  border-bottom: 1px dashed rgba(255, 255, 255, 0.08);
}

.list-label {
  max-width: 70%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.list-value {
  font-weight: 600;
}

.map-container {
  margin-top: 16px;
  background: rgba(15, 23, 42, 0.75);
  border-radius: 12px;
  padding: 12px;
  border: 1px solid rgba(148, 163, 184, 0.25);
  overflow: hidden;
  position: relative;
  height: 304px;
}

.world-map {
  width: 100%;
  height: 360px;
  min-height: 360px;
  position: absolute;
  top: -30px;
  left: 0;
  right: 0;
}

.map-empty {
  text-align: center;
  padding: 18px 0 6px;
  color: var(--muted);
}

.ip-detail-section {
  background: var(--panel);
  border: 1px solid var(--panel-border);
  border-radius: 12px;
  padding: 20px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.ip-table {
  overflow-x: auto;
}

.ip-table table {
  width: 100%;
  border-collapse: collapse;
  min-width: 1200px;
}

.ip-table th,
.ip-table td {
  padding: 10px 8px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  text-align: left;
}

.ip-table tbody tr {
  cursor: pointer;
}

.ip-table tbody tr:hover {
  background: rgba(255, 255, 255, 0.04);
}

.mono {
  font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
}

.ellipsis {
  max-width: 180px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.muted {
  color: var(--muted);
}

.sidebar-overlay {
  position: fixed;
  inset: 0;
  background: rgba(3, 7, 18, 0.6);
  z-index: 50;
}

.ip-sidebar {
  position: fixed;
  top: 0;
  right: 0;
  width: min(420px, 90vw);
  height: 100vh;
  background: #0f172a;
  border-left: 1px solid rgba(255, 255, 255, 0.1);
  z-index: 60;
  display: flex;
  flex-direction: column;
  padding: 20px;
}

.sidebar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.sidebar-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
  overflow-y: auto;
  padding-right: 6px;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  font-size: 14px;
}

.ghost-btn {
  padding: 6px 12px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: transparent;
  color: #f8fafc;
  cursor: pointer;
}

@media (max-width: 960px) {
  .location-grid {
    grid-template-columns: 1fr;
  }
  .insights-grid {
    grid-template-columns: 1fr;
  }
}

.stat-icon {
  width: 52px;
  height: 52px;
  border-radius: var(--radius-md);
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.icon-blue { background: rgba(59, 130, 246, 0.16); color: #93c5fd; }
.icon-green { background: rgba(34, 197, 94, 0.16); color: #86efac; }
.icon-cyan { background: rgba(56, 189, 248, 0.16); color: #7dd3fc; }
.icon-violet { background: rgba(139, 92, 246, 0.16); color: #c4b5fd; }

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

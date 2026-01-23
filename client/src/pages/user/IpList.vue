<template>
  <div class="ip-list-container">
    <div class="container">
      <div class="header">
        <div>
          <h1>{{ $t('stats.ipList') }}</h1>
          <p class="muted">查看站点访问 IP 详情与访问频次</p>
        </div>
        <div class="filters">
          <select v-model="selectedSiteId" @change="loadIps" class="site-selector">
            <option value="">{{ $t('tracking.selectSite') }}</option>
            <option v-for="site in sites" :key="site.id" :value="site.id">
              {{ site.name }}
            </option>
          </select>
          <select v-model="limit" @change="loadIps" class="limit-selector">
            <option v-for="item in limitOptions" :key="item" :value="item">
              {{ item }} 条
            </option>
          </select>
        </div>
      </div>

      <div v-if="loading" class="loading">{{ $t('common.loading') }}</div>

      <div v-else-if="!selectedSiteId" class="empty-state">
        <div class="empty-title">还未选择站点</div>
        <div class="empty-desc">先创建站点并开始采集数据。</div>
        <router-link to="/user/sites" class="btn btn-primary">
          {{ $t('sites.addSite') }}
        </router-link>
      </div>

      <div v-else class="table-card">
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
              <td colspan="6" class="no-data">暂无数据</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { sitesAPI, statsAPI } from '@/services/api'

const loading = ref(true)
const sites = ref([])
const ips = ref([])
const selectedSiteId = ref('')
const limit = ref(100)
const limitOptions = [50, 100, 200, 500]

const loadSites = async () => {
  try {
    const data = await sitesAPI.getAll()
    sites.value = data.sites || []
    if (sites.value.length > 0) {
      selectedSiteId.value = sites.value[0].id
      await loadIps()
    }
  } catch (error) {
    console.error('加载站点失败:', error)
  } finally {
    loading.value = false
  }
}

const loadIps = async () => {
  if (!selectedSiteId.value) return
  loading.value = true
  try {
    const data = await statsAPI.getIPs(selectedSiteId.value, limit.value)
    ips.value = data || []
  } catch (error) {
    console.error('加载IP列表失败:', error)
    ips.value = []
  } finally {
    loading.value = false
  }
}

const formatDateTime = (value) => {
  if (!value) return '-'
  return new Date(value).toLocaleString('zh-CN')
}

const formatNumber = (value) => {
  if (value === null || value === undefined) return '0'
  return Number(value).toLocaleString('zh-CN')
}

onMounted(() => {
  loadSites()
})
</script>

<style scoped>
.ip-list-container {
  padding: 0;
}

.container {
  max-width: 1400px;
  margin: 0 auto;
}

.header {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.header h1 {
  margin: 0;
}

.muted {
  color: var(--muted);
  margin: 6px 0 0;
  font-size: 14px;
}

.filters {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.site-selector,
.limit-selector {
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: #e5e7eb;
  padding: 10px 12px;
  border-radius: 10px;
  min-width: 200px;
}

.loading {
  text-align: center;
  padding: 40px 0;
  color: var(--muted);
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  background: var(--panel);
  border: 1px solid var(--panel-border);
  border-radius: 14px;
}

.empty-title {
  font-size: 20px;
  margin-bottom: 10px;
}

.empty-desc {
  color: var(--muted);
  margin-bottom: 20px;
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 10px 16px;
  border-radius: 10px;
  text-decoration: none;
  font-weight: 600;
}

.btn-primary {
  background: #6366f1;
  color: #fff;
}

.table-card {
  background: var(--panel);
  border: 1px solid var(--panel-border);
  border-radius: 14px;
  padding: 18px;
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  min-width: 900px;
}

th,
td {
  padding: 12px 10px;
  text-align: left;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

th {
  color: var(--muted);
  font-size: 13px;
  text-transform: uppercase;
  letter-spacing: 0.4px;
}

.mono {
  font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
}

.no-data {
  text-align: center;
  color: var(--muted);
  padding: 20px 0;
}
</style>

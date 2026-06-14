<template>
  <div class="site-stats-container">
    <div class="container">
      <div class="header">
        <h1>{{ $t('admin.siteList') }}</h1>
      </div>

      <div v-if="loading" class="loading">{{ $t('common.loading') }}</div>

      <div v-else-if="sites.length === 0" class="no-data">
        <div class="empty-state">
          <div class="empty-title">暂无站点数据</div>
          <div class="empty-desc">等待用户创建站点并开始采集数据。</div>
        </div>
      </div>

      <div v-else class="content">
        <!--统计概览 -->
        <div class="stats-overview">
          <div class="stat-card">
            <div class="stat-icon icon-cyan"><AppIcon name="globe" :size="26" /></div>
            <div class="stat-info">
              <div class="stat-value">{{ sites.length }}</div>
              <div class="stat-label">总站点数</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon icon-violet"><AppIcon name="chart" :size="26" /></div>
            <div class="stat-info">
              <div class="stat-value">{{ formatNumber(totalVisits) }}</div>
              <div class="stat-label">总访问量</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon icon-blue"><AppIcon name="users" :size="26" /></div>
            <div class="stat-info">
              <div class="stat-value">{{ formatNumber(totalUniqueIps) }}</div>
              <div class="stat-label">总独立IP</div>
            </div>
          </div>
        </div>

        <!-- 站点列表 -->
        <div class="sites-table">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>站点名称</th>
                <th>站点URL</th>
                <th>所有者</th>
                <th>追踪代码</th>
                <th>总访问量</th>
                <th>独立IP数</th>
                <th>最后访问</th>
                <th>创建时间</th>
                <th>详情</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="site in sites" :key="site.id">
                <td>{{ site.id }}</td>
                <td>{{ site.name }}</td>
                <td class="url-cell">
                  <a :href="site.url" target="_blank" rel="noopener noreferrer">
                    {{ site.url }}
                  </a>
                </td>
                <td>
                  <div class="owner-info">
                    <div>{{ site.ownerUsername }}</div>
                    <div class="owner-email">{{ site.ownerEmail }}</div>
                  </div>
                </td>
                <td>
                  <span class="tracking-code">{{ site.trackingCode }}</span>
                </td>
                <td class="number-cell">{{ formatNumber(site.totalVisits) }}</td>
                <td class="number-cell">{{ formatNumber(site.uniqueIps) }}</td>
                <td>{{ formatDate(site.lastVisit) }}</td>
                <td>{{ formatDate(site.createdAt) }}</td>
                <td>
                  <router-link :to="`/admin/sites/${site.id}`" class="detail-link">
                    查看
                  </router-link>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { adminAPI } from '@/services/api'
import { notifyError } from '@/utils/alerts'
import AppIcon from '@/components/AppIcon.vue'

const loading = ref(true)
const sites = ref([])

const totalVisits = computed(() => {
  return sites.value.reduce((sum, site) => sum + site.totalVisits, 0)
})

const totalUniqueIps = computed(() => {
  return sites.value.reduce((sum, site) => sum + site.uniqueIps, 0)
})

const loadSites = async () => {
  loading.value = true
  try {
    const data = await adminAPI.getAllSites()
    sites.value = data.sites || []
  } catch (error) {
    console.error('加载站点统计失败:', error)
    notifyError('加载站点统计失败')
  } finally {
    loading.value = false
  }
}

const formatNumber = (num) => {
  if (num === undefined || num === null) return '0'
  return num.toLocaleString()
}

const formatDate = (dateString) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

onMounted(() => {
  loadSites()
})
</script>

<style scoped>
.site-stats-container {
  padding: 0;
}

.container {
  max-width: 1600px;
  margin: 0 auto;
}

.header {
  margin-bottom: 30px;
}

.header h1 {
  color: var(--text);
  margin: 0;
}

.loading {
  text-align: center;
  padding: 50px;
  color: var(--muted);
  font-size: 18px;
}

.no-data {
  text-align: center;
  padding: 60px 20px;
  font-size: 18px;
}

.content {
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.stats-overview {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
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
  width: 54px;
  height: 54px;
  border-radius: var(--radius-md);
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.icon-blue { background: rgba(59, 130, 246, 0.16); color: #93c5fd; }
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

.sites-table {
  background: var(--panel);
  border: 1px solid var(--panel-border);
  border-radius: 12px;
  padding: 20px;
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  min-width: 1200px;
}

thead tr {
  border-bottom: 2px solid rgba(255, 255, 255, 0.1);
}

th {
  padding: 12px;
  text-align: left;
  color: var(--muted);
  font-weight: 600;
  font-size: 14px;
  white-space: nowrap;
}

td {
  padding: 12px;
  color: var(--text);
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.detail-link {
  color: #fdba74;
  text-decoration: none;
  font-weight: 600;
}

.detail-link:hover {
  text-decoration: underline;
}

.url-cell a {
  color: #7dd3fc;
  text-decoration: none;
  max-width: 300px;
  display: inline-block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.url-cell a:hover {
  color: #bae6fd;
  text-decoration: underline;
}

.owner-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.owner-email {
  font-size: 12px;
  color: var(--muted);
}

.tracking-code {
  font-family: monospace;
  background: rgba(15, 23, 42, 0.6);
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  color: var(--success);
}

.number-cell {
  text-align: right;
  font-family: 'Courier New', monospace;
  font-weight: 600;
  color: var(--accent);
}
</style>

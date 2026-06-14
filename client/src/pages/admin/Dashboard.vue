<template>
  <div class="admin-dashboard-container">
    <div class="container">
      <div class="header">
        <h1>{{ $t('admin.title') }}</h1>
      </div>

      <div v-if="loading" class="loading">{{ $t('common.loading') }}</div>

      <div v-else class="dashboard-content">
        <!-- 系统统计卡片 -->
        <div class="stats-cards">
          <div class="stat-card">
            <div class="stat-icon icon-blue"><AppIcon name="users" :size="24" /></div>
            <div class="stat-info">
              <div class="stat-value">{{ systemInfo.database?.totalUsers || 0 }}</div>
              <div class="stat-label">{{ $t('admin.totalUsers') }}</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon icon-green"><AppIcon name="check-circle" :size="24" /></div>
            <div class="stat-info">
              <div class="stat-value">{{ systemInfo.database?.activeUsers || 0 }}</div>
              <div class="stat-label">{{ $t('admin.activeUsers') }}</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon icon-amber"><AppIcon name="hourglass" :size="24" /></div>
            <div class="stat-info">
              <div class="stat-value">{{ systemInfo.database?.pendingUsers || 0 }}</div>
              <div class="stat-label">{{ $t('admin.pendingUsers') }}</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon icon-cyan"><AppIcon name="globe" :size="24" /></div>
            <div class="stat-info">
              <div class="stat-value">{{ systemInfo.database?.totalSites || 0 }}</div>
              <div class="stat-label">{{ $t('admin.totalSites') }}</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon icon-violet"><AppIcon name="chart" :size="24" /></div>
            <div class="stat-info">
              <div class="stat-value">{{ formatNumber(systemInfo.database?.totalLogs || 0) }}</div>
              <div class="stat-label">{{ $t('admin.totalLogs') }}</div>
            </div>
          </div>
        </div>

        <!-- 系统信息 -->
        <div class="system-section">
          <h2>{{ $t('admin.systemInfo') }}</h2>
          <div class="system-grid">
            <div class="system-item">
              <span class="label">{{ $t('admin.platform') }}:</span>
              <span class="value">{{ systemInfo.system?.platform || '-' }}</span>
            </div>
            <div class="system-item">
              <span class="label">{{ $t('admin.cpus') }}:</span>
              <span class="value">{{ systemInfo.system?.cpus || '-' }}</span>
            </div>
            <div class="system-item">
              <span class="label">{{ $t('admin.totalMemory') }}:</span>
              <span class="value">{{ systemInfo.system?.totalMemory || '-' }} GB</span>
            </div>
            <div class="system-item">
              <span class="label">{{ $t('admin.freeMemory') }}:</span>
              <span class="value">{{ systemInfo.system?.freeMemory || '-' }} GB</span>
            </div>
            <div class="system-item">
              <span class="label">{{ $t('admin.uptime') }}:</span>
              <span class="value">{{ systemInfo.system?.uptime || '-' }} hours</span>
            </div>
            <div class="system-item">
              <span class="label">Node Version:</span>
              <span class="value">{{ systemInfo.system?.nodeVersion || '-' }}</span>
            </div>
          </div>
        </div>

        <!-- 待审批用户 -->
        <div class="pending-section">
          <h2>{{ $t('admin.pendingUsers') }}</h2>
          <div v-if="pendingUsers.length === 0" class="no-data">
            暂无待审批用户
          </div>
          <div v-else class="users-table">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>{{ $t('common.username') }}</th>
                  <th>{{ $t('common.email') }}</th>
                  <th>{{ $t('sites.createdAt') }}</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="user in pendingUsers" :key="user.id">
                  <td>{{ user.id }}</td>
                  <td>{{ user.username }}</td>
                  <td>{{ user.email }}</td>
                  <td>{{ formatDate(user.created_at) }}</td>
                  <td class="actions">
                    <button @click="approveUser(user.id)" class="btn btn-success btn-sm">
                      {{ $t('admin.approve') }}
                    </button>
                    <button @click="rejectUser(user.id)" class="btn btn-danger btn-sm">
                      {{ $t('admin.reject') }}
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- 快捷导航 -->
        <div class="quick-actions">
          <h2>快捷导航</h2>
          <div class="actions-grid">
            <router-link to="/admin/users" class="action-card">
              <div class="action-icon"><AppIcon name="users" :size="28" /></div>
              <div class="action-title">用户管理</div>
              <div class="action-desc">管理所有用户账号</div>
            </router-link>
            <router-link to="/admin/sites" class="action-card">
              <div class="action-icon"><AppIcon name="globe" :size="28" /></div>
              <div class="action-title">站点统计</div>
              <div class="action-desc">查看所有站点数据</div>
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { adminAPI } from '@/services/api'
import { confirmAction, notifyError, notifySuccess } from '@/utils/alerts'
import AppIcon from '@/components/AppIcon.vue'

const loading = ref(true)
const systemInfo = ref({})
const users = ref([])

const pendingUsers = computed(() => {
  return users.value.filter(u => u.status === 'pending')
})

const loadData = async () => {
  loading.value = true
  try {
    const [sysInfo, usersData] = await Promise.all([
      adminAPI.getSystemInfo(),
      adminAPI.getUsers()
    ])
    systemInfo.value = sysInfo
    users.value = usersData.users || []
  } catch (error) {
    console.error('加载数据失败:', error)
    notifyError('加载数据失败')
  } finally {
    loading.value = false
  }
}

const approveUser = async (userId) => {
  try {
    await adminAPI.approveUser(userId, true)
    notifySuccess('用户审批通过')
    await loadData()
  } catch (error) {
    console.error('审批用户失败:', error)
    notifyError('审批用户失败')
  }
}

const rejectUser = async (userId) => {
  const confirmed = await confirmAction({
    title: '确认拒绝此用户注册？',
    text: '拒绝后将删除该用户记录。',
    confirmText: '确认拒绝'
  })
  if (!confirmed) return

  try {
    await adminAPI.approveUser(userId, false)
    notifySuccess('用户审批已拒绝')
    await loadData()
  } catch (error) {
    console.error('拒绝用户失败:', error)
    notifyError('拒绝用户失败')
  }
}

const formatNumber = (num) => {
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
  loadData()
})
</script>

<style scoped>
.admin-dashboard-container {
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

.loading {
  text-align: center;
  padding: 50px;
  color: var(--muted);
  font-size: 18px;
}

.dashboard-content {
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
}

.stat-card {
  background: var(--panel);
  border: 1px solid var(--panel-border);
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 15px;
  transition: all 0.3s ease;
}

.stat-card:hover {
  background: rgba(255, 255, 255, 0.08);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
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
.icon-amber { background: rgba(245, 158, 11, 0.16); color: #fcd34d; }
.icon-cyan { background: rgba(56, 189, 248, 0.16); color: #7dd3fc; }
.icon-violet { background: rgba(139, 92, 246, 0.16); color: #c4b5fd; }

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: var(--text);
  margin-bottom: 5px;
}

.stat-label {
  font-size: 13px;
  color: var(--muted);
}

.system-section {
  background: var(--panel);
  border: 1px solid var(--panel-border);
  border-radius: 12px;
  padding: 24px;
}

.system-section h2 {
  color: var(--text);
  margin: 0 0 20px 0;
  font-size: 20px;
}

.system-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}

.system-item {
  display: flex;
  justify-content: space-between;
  padding: 12px;
  background: rgba(15, 23, 42, 0.45);
  border-radius: 8px;
}

.label {
  color: var(--muted);
  font-size: 14px;
}

.value {
  color: var(--text);
  font-size: 14px;
  font-weight: 500;
}

.pending-section {
  background: var(--panel);
  border: 1px solid var(--panel-border);
  border-radius: 12px;
  padding: 24px;
}

.pending-section h2 {
  color: var(--text);
  margin: 0 0 20px 0;
  font-size: 20px;
}

.no-data {
  text-align: center;
  padding: 30px;
  color: var(--muted);
}

.users-table {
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

td.actions {
  display: flex;
  gap: 10px;
}

.quick-actions {
  background: var(--panel);
  border: 1px solid var(--panel-border);
  border-radius: 12px;
  padding: 24px;
}

.quick-actions h2 {
  color: var(--text);
  margin: 0 0 20px 0;
  font-size: 20px;
}

.actions-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}

.action-card {
  background: rgba(15, 23, 42, 0.6);
  border: 1px solid rgba(148, 163, 184, 0.2);
  border-radius: 12px;
  padding: 24px;
  text-decoration: none;
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.action-card:hover {
  background: rgba(255, 255, 255, 0.1);
  transform: translateY(-3px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.3);
}

.action-icon {
  width: 60px;
  height: 60px;
  border-radius: var(--radius-lg);
  display: grid;
  place-items: center;
  margin-bottom: 16px;
  background: rgba(251, 146, 60, 0.14);
  color: #fdba74;
}

.action-title {
  color: var(--text);
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 8px;
}

.action-desc {
  color: var(--muted);
  font-size: 14px;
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

.btn-sm {
  padding: 6px 12px;
  font-size: 13px;
}

.btn-danger {
  background: var(--danger);
  color: #0b1120;
}

.btn-danger:hover {
  background: #e11d48;
}

.btn-success {
  background: var(--success);
  color: #0b1120;
}

.btn-success:hover {
  background: #16a34a;
}
</style>

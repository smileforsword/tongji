<template>
  <div class="user-manage-container">
    <div class="container">
      <div class="header">
        <h1>{{ $t('admin.userList') }}</h1>
      </div>

      <div v-if="loading" class="loading">{{ $t('common.loading') }}</div>

      <div v-else class="content">
        <!-- 用户统计 -->
        <div class="stats-row">
          <div class="stat-box">
            <span class="stat-number">{{ totalUsers }}</span>
            <span class="stat-label">总用户数</span>
          </div>
          <div class="stat-box">
            <span class="stat-number">{{ activeUsers }}</span>
            <span class="stat-label">活跃用户</span>
          </div>
          <div class="stat-box">
            <span class="stat-number">{{ pendingUsers }}</span>
            <span class="stat-label">待审批</span>
          </div>
          <div class="stat-box">
            <span class="stat-number">{{ disabledUsers }}</span>
            <span class="stat-label">已禁用</span>
          </div>
        </div>

        <!-- 筛选器 -->
        <div class="filter-section">
          <div class="filter-group">
            <label>状态筛选:</label>
            <select v-model="filterStatus" class="filter-select">
              <option value="all">全部</option>
              <option value="pending">待审批</option>
              <option value="active">已激活</option>
              <option value="disabled">已禁用</option>
            </select>
          </div>
          <div class="filter-group">
            <label>角色筛选:</label>
            <select v-model="filterRole" class="filter-select">
              <option value="all">全部</option>
              <option value="user">普通用户</option>
              <option value="admin">管理员</option>
            </select>
          </div>
          <button class="btn btn-secondary btn-sm" @click="resetFilters">重置筛选</button>
        </div>

        <!-- 用户列表 -->
        <div class="users-table">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>{{ $t('common.username') }}</th>
                <th>{{ $t('common.email') }}</th>
                <th>{{ $t('admin.role') }}</th>
                <th>{{ $t('admin.status') }}</th>
                <th>{{ $t('sites.createdAt') }}</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="user in filteredUsers" :key="user.id">
                <td>{{ user.id }}</td>
                <td>{{ user.username }}</td>
                <td>{{ user.email }}</td>
                <td>
                  <span :class="`role-badge ${user.role}`">
                    {{ user.role === 'admin' ? '管理员' : '用户' }}
                  </span>
                </td>
                <td>
                  <span :class="`status-badge ${user.status}`">
                    {{ getStatusText(user.status) }}
                  </span>
                </td>
                <td>{{ formatDate(user.created_at) }}</td>
                <td class="actions">
                  <button
                    v-if="user.status === 'pending'"
                    @click="approveUser(user.id)"
                    class="btn btn-success btn-icon-sm"
                    title="审批通过"
                  >
                    <AppIcon name="check" :size="16" />
                  </button>
                  <button
                    v-if="user.status === 'pending'"
                    @click="rejectUser(user.id)"
                    class="btn btn-danger btn-icon-sm"
                    title="拒绝"
                  >
                    <AppIcon name="x" :size="16" />
                  </button>
                  <button
                    v-if="user.status === 'active' && user.role !== 'admin'"
                    @click="toggleUserStatus(user.id)"
                    class="btn btn-warning btn-icon-sm"
                    title="禁用"
                  >
                    <AppIcon name="lock" :size="16" />
                  </button>
                  <button
                    v-if="user.status === 'disabled'"
                    @click="toggleUserStatus(user.id)"
                    class="btn btn-success btn-icon-sm"
                    title="启用"
                  >
                    <AppIcon name="unlock" :size="16" />
                  </button>
                  <button
                    v-if="user.role !== 'admin'"
                    @click="deleteUser(user.id)"
                    class="btn btn-danger btn-icon-sm"
                    title="删除"
                  >
                    <AppIcon name="trash" :size="16" />
                  </button>
                  <button
                    v-if="user.role !== 'admin'"
                    @click="changePassword(user)"
                    class="btn btn-secondary btn-icon-sm"
                    title="修改密码"
                  >
                    <AppIcon name="key" :size="16" />
                  </button>
                </td>
              </tr>
              <tr v-if="filteredUsers.length === 0">
                <td colspan="7" class="no-data">
                  <div class="empty-inline">
                    <div class="empty-inline-title">暂无符合条件的用户</div>
                    <div class="empty-inline-desc">可尝试清空筛选条件后再查看。</div>
                  </div>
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
import { confirmAction, notifyError, notifySuccess, promptPassword } from '@/utils/alerts'
import AppIcon from '@/components/AppIcon.vue'

const loading = ref(true)
const users = ref([])
const filterStatus = ref('all')
const filterRole = ref('all')

const totalUsers = computed(() => users.value.length)
const activeUsers = computed(() => users.value.filter(u => u.status === 'active').length)
const pendingUsers = computed(() => users.value.filter(u => u.status === 'pending').length)
const disabledUsers = computed(() => users.value.filter(u => u.status === 'disabled').length)

const filteredUsers = computed(() => {
  return users.value.filter(user => {
    const statusMatch = filterStatus.value === 'all' || user.status === filterStatus.value
    const roleMatch = filterRole.value === 'all' || user.role === filterRole.value
    return statusMatch && roleMatch
  })
})

const loadUsers = async () => {
  loading.value = true
  try {
    const data = await adminAPI.getUsers()
    users.value = data.users || []
  } catch (error) {
    console.error('加载用户失败:', error)
    notifyError('加载用户失败')
  } finally {
    loading.value = false
  }
}

const approveUser = async (userId) => {
  try {
    await adminAPI.approveUser(userId, true)
    notifySuccess('用户审批通过')
    await loadUsers()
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
    await loadUsers()
  } catch (error) {
    console.error('拒绝用户失败:', error)
    notifyError('拒绝用户失败')
  }
}

const toggleUserStatus = async (userId) => {
  try {
    await adminAPI.toggleUserStatus(userId)
    notifySuccess('用户状态已更新')
    await loadUsers()
  } catch (error) {
    console.error('切换用户状态失败:', error)
    notifyError('切换用户状态失败')
  }
}

const deleteUser = async (userId) => {
  const confirmed = await confirmAction({
    title: '确认删除此用户？',
    text: '此操作不可恢复。',
    confirmText: '确认删除'
  })
  if (!confirmed) return

  try {
    await adminAPI.deleteUser(userId)
    notifySuccess('用户删除成功')
    await loadUsers()
  } catch (error) {
    console.error('删除用户失败:', error)
    notifyError('删除用户失败')
  }
}

const changePassword = async (user) => {
  const newPassword = await promptPassword({
    title: `修改密码：${user.username}`
  })
  if (!newPassword) return

  try {
    await adminAPI.updateUser(user.id, { password: newPassword })
    notifySuccess('密码已更新')
  } catch (error) {
    console.error('修改密码失败:', error)
    notifyError('修改密码失败')
  }
}

const resetFilters = () => {
  filterStatus.value = 'all'
  filterRole.value = 'all'
}

const getStatusText = (status) => {
  const statusMap = {
    pending: '待审批',
    active: '已激活',
    disabled: '已禁用'
  }
  return statusMap[status] || status
}

const formatDate = (dateString) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

onMounted(() => {
  loadUsers()
})
</script>

<style scoped>
.user-manage-container {
  padding: 0;
}

.container {
  max-width: 1400px;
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

.content {
  display: flex;
  flex-direction: column;
  gap: 25px;
}

.stats-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
}

.stat-box {
  background: var(--panel);
  border: 1px solid var(--panel-border);
  border-radius: 12px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.stat-number {
  font-size: 32px;
  font-weight: bold;
  color: var(--accent);
}

.stat-label {
  font-size: 14px;
  color: var(--muted);
}

.filter-section {
  background: var(--panel);
  border: 1px solid var(--panel-border);
  border-radius: 12px;
  padding: 20px;
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

.filter-group {
  display: flex;
  align-items: center;
  gap: 10px;
}

.filter-group label {
  color: var(--muted);
  font-size: 14px;
}

.filter-select {
  padding: 8px 12px;
  background: rgba(15, 23, 42, 0.55);
  border: 1px solid rgba(148, 163, 184, 0.25);
  border-radius: 6px;
  color: var(--text);
  font-size: 14px;
  cursor: pointer;
}

.filter-select option {
  background: #0f172a;
  color: var(--text);
}

.users-table {
  background: var(--panel);
  border: 1px solid var(--panel-border);
  border-radius: 12px;
  padding: 20px;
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
  white-space: nowrap;
}

td {
  padding: 12px;
  color: var(--text);
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

td.actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.role-badge {
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
}

.role-badge.admin {
  background: rgba(239, 68, 68, 0.2);
  color: #fca5a5;
}

.role-badge.user {
  background: rgba(59, 130, 246, 0.2);
  color: #93c5fd;
}

.status-badge {
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
}

.status-badge.pending {
  background: rgba(251, 191, 36, 0.2);
  color: #fcd34d;
}

.status-badge.active {
  background: rgba(34, 197, 94, 0.2);
  color: #86efac;
}

.status-badge.disabled {
  background: rgba(107, 114, 128, 0.2);
  color: #d1d5db;
}

.no-data {
  text-align: center;
  padding: 30px;
  color: var(--muted);
}

.empty-inline {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.empty-inline-title {
  font-weight: 600;
  color: var(--text);
}

.empty-inline-desc {
  color: var(--muted);
  font-size: 13px;
}

.btn {
  padding: 6px 12px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.2s;
}

.btn-sm {
  padding: 4px 8px;
  font-size: 13px;
}

.btn-icon-sm {
  width: 32px;
  height: 32px;
  padding: 0;
  border-radius: var(--radius-sm);
}

.btn-success {
  background: var(--success);
  color: #0b1120;
}

.btn-success:hover {
  background: #16a34a;
}

.btn-danger {
  background: var(--danger);
  color: #0b1120;
}

.btn-danger:hover {
  background: #e11d48;
}

.btn-warning {
  background: var(--warning);
  color: #0b1120;
}

.btn-warning:hover {
  background: #f59e0b;
}
</style>

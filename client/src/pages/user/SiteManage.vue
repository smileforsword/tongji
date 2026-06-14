<template>
  <div class="site-manage-container">
    <div class="container">
      <div class="header">
        <h1>{{ $t('sites.title') }}</h1>
        <button @click="showAddDialog = true" class="btn btn-primary">
          {{ $t('sites.addSite') }}
        </button>
      </div>

      <div v-if="loading" class="loading">{{ $t('common.loading') }}</div>

      <div v-else-if="sites.length === 0" class="no-sites">
        <div class="empty-state">
          <div class="empty-title">{{ $t('sites.noSites') }}</div>
          <div class="empty-desc">创建站点后可生成追踪代码并查看统计。</div>
          <div class="empty-actions">
            <button @click="showAddDialog = true" class="btn btn-primary">
              {{ $t('sites.addSite') }}
            </button>
          </div>
        </div>
      </div>

      <div v-else class="sites-grid">
        <div v-for="site in sites" :key="site.id" class="site-card">
          <div class="site-header">
            <h3>{{ site.name }}</h3>
            <div class="site-actions">
              <button @click="editSite(site)" class="btn-icon" title="编辑">
                <AppIcon name="edit" :size="17" />
              </button>
              <button @click="deleteSiteConfirm(site)" class="btn-icon btn-icon-danger" title="删除">
                <AppIcon name="trash" :size="17" />
              </button>
            </div>
          </div>
          <div class="site-info">
            <div class="info-row">
              <span class="label">{{ $t('sites.siteUrl') }}:</span>
              <span class="value">{{ site.url }}</span>
            </div>
            <div class="info-row">
              <span class="label">{{ $t('sites.trackingCode') }}:</span>
              <span class="value code">{{ site.tracking_code }}</span>
            </div>
            <div class="info-row">
              <span class="label">{{ $t('sites.createdAt') }}:</span>
              <span class="value">{{ formatDate(site.created_at) }}</span>
            </div>
          </div>
          <div class="site-footer">
            <router-link :to="`/user/tracking/${site.id}`" class="btn btn-secondary btn-sm">
              查看追踪代码
            </router-link>
            <router-link :to="`/user/dashboard?site=${site.id}`" class="btn btn-primary btn-sm">
              查看统计
            </router-link>
          </div>
        </div>
      </div>

      <!-- 添加/编辑站点对话框 -->
      <div v-if="showAddDialog || showEditDialog" class="modal-overlay" @click.self="closeDialogs">
        <div class="modal-content">
          <div class="modal-header">
            <h2>{{ editingSite ? $t('sites.editSite') : $t('sites.addSite') }}</h2>
            <button @click="closeDialogs" class="btn-close">×</button>
          </div>
          <form @submit.prevent="submitSite" class="site-form">
            <div class="form-group">
              <label>{{ $t('sites.siteName') }} *</label>
              <input
                v-model="form.name"
                type="text"
                required
                :placeholder="$t('sites.siteName')"
                class="form-input"
              />
            </div>
            <div class="form-group">
              <label>{{ $t('sites.siteUrl') }} *</label>
              <input
                v-model="form.url"
                type="url"
                required
                placeholder="https://example.com"
                class="form-input"
              />
            </div>
            <div class="form-actions">
              <button type="button" @click="closeDialogs" class="btn btn-secondary">
                {{ $t('common.cancel') }}
              </button>
              <button type="submit" class="btn btn-primary" :disabled="submitting">
                {{ submitting ? $t('common.loading') : $t('common.save') }}
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- 删除确认对话框 -->
      <div v-if="showDeleteDialog" class="modal-overlay" @click.self="showDeleteDialog = false">
        <div class="modal-content">
          <div class="modal-header">
            <h2>{{ $t('sites.deleteSite') }}</h2>
            <button @click="showDeleteDialog = false" class="btn-close">×</button>
          </div>
          <div class="modal-body">
            <p>{{ $t('sites.deleteSiteConfirm') }}</p>
            <p class="site-name-highlight">{{ deletingSite?.name }}</p>
          </div>
          <div class="form-actions">
            <button @click="showDeleteDialog = false" class="btn btn-secondary">
              {{ $t('common.cancel') }}
            </button>
            <button @click="confirmDelete" class="btn btn-danger" :disabled="deleting">
              {{ deleting ? $t('common.loading') : $t('common.delete') }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { sitesAPI } from '@/services/api'
import { notifyError, notifySuccess } from '@/utils/alerts'
import AppIcon from '@/components/AppIcon.vue'

const loading = ref(true)
const submitting = ref(false)
const deleting = ref(false)
const sites = ref([])
const showAddDialog = ref(false)
const showEditDialog = ref(false)
const showDeleteDialog = ref(false)
const editingSite = ref(null)
const deletingSite = ref(null)

const form = ref({
  name: '',
  url: ''
})

const loadSites = async () => {
  loading.value = true
  try {
    const data = await sitesAPI.getAll()
    sites.value = data.sites || []
  } catch (error) {
    console.error('加载站点失败:', error)
    notifyError('加载站点失败')
  } finally {
    loading.value = false
  }
}

const editSite = (site) => {
  editingSite.value = site
  form.value = {
    name: site.name,
    url: site.url
  }
  showEditDialog.value = true
}

const deleteSiteConfirm = (site) => {
  deletingSite.value = site
  showDeleteDialog.value = true
}

const submitSite = async () => {
  submitting.value = true
  try {
    if (editingSite.value) {
      // 编辑站点
      await sitesAPI.update(editingSite.value.id, form.value)
      notifySuccess('站点更新成功')
    } else {
      // 添加站点
      await sitesAPI.create(form.value)
      notifySuccess('站点添加成功')
    }
    closeDialogs()
    await loadSites()
  } catch (error) {
    console.error('提交站点失败:', error)
    notifyError(editingSite.value ? '站点更新失败' : '站点添加失败')
  } finally {
    submitting.value = false
  }
}

const confirmDelete = async () => {
  deleting.value = true
  try {
    await sitesAPI.delete(deletingSite.value.id)
    notifySuccess('站点删除成功')
    showDeleteDialog.value = false
    deletingSite.value = null
    await loadSites()
  } catch (error) {
    console.error('删除站点失败:', error)
    notifyError('删除站点失败')
  } finally {
    deleting.value = false
  }
}

const closeDialogs = () => {
  showAddDialog.value = false
  showEditDialog.value = false
  editingSite.value = null
  form.value = {
    name: '',
    url: ''
  }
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
  loadSites()
})
</script>

<style scoped>
.site-manage-container {
  padding: 0;
}

.container {
  max-width: 1200px;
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

.no-sites {
  padding: 60px 20px;
}

.no-sites p {
  font-size: 18px;
  margin-bottom: 20px;
}

.sites-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 20px;
}

.site-card {
  background: var(--panel);
  border: 1px solid var(--panel-border);
  border-radius: 12px;
  padding: 24px;
  transition: all 0.3s ease;
}

.site-card:hover {
  background: rgba(255, 255, 255, 0.08);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.site-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid rgba(148, 163, 184, 0.2);
}

.site-header h3 {
  color: var(--text);
  margin: 0;
  font-size: 20px;
}

.site-actions {
  display: flex;
  gap: 10px;
}

.btn-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  background: var(--surface-inset);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  color: var(--muted-strong);
  cursor: pointer;
  transition: all var(--dur) var(--ease);
}

.btn-icon:hover {
  background: var(--surface-hover);
  color: var(--text);
  border-color: var(--primary);
}

.btn-icon-danger:hover {
  background: rgba(244, 63, 94, 0.14);
  color: #fda4af;
  border-color: rgba(244, 63, 94, 0.5);
}

.site-info {
  margin-bottom: 20px;
}

.info-row {
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid rgba(148, 163, 184, 0.12);
}

.info-row:last-child {
  border-bottom: none;
}

.label {
  color: var(--muted);
  font-size: 14px;
}

.value {
  color: var(--text);
  font-size: 14px;
  text-align: right;
  max-width: 60%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.value.code {
  font-family: monospace;
  background: rgba(15, 23, 42, 0.6);
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
}

.site-footer {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}

/* 模态框样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(2, 6, 23, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn 0.3s ease-in;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.modal-content {
  background: var(--panel-strong);
  border: 1px solid var(--panel-border);
  border-radius: 12px;
  padding: 30px;
  max-width: 500px;
  width: 90%;
  animation: slideIn 0.3s ease-out;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.modal-header h2 {
  color: var(--text);
  margin: 0;
  font-size: 22px;
}

.btn-close {
  background: transparent;
  border: none;
  color: var(--muted);
  font-size: 32px;
  cursor: pointer;
  padding: 0;
  width: 30px;
  height: 30px;
  line-height: 1;
  transition: color 0.2s;
}

.btn-close:hover {
  color: white;
}

.modal-body {
  margin-bottom: 20px;
}

.modal-body p {
  color: var(--muted);
  margin: 0 0 15px 0;
}

.site-name-highlight {
  color: var(--accent);
  font-weight: bold;
  font-size: 18px;
}

.site-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  color: var(--muted);
  font-size: 14px;
  font-weight: 500;
}

.form-input {
  padding: 12px;
  background: rgba(15, 23, 42, 0.55);
  border: 1px solid rgba(148, 163, 184, 0.25);
  border-radius: 8px;
  color: var(--text);
  font-size: 14px;
  transition: all 0.2s;
}

.form-input:focus {
  outline: none;
  border-color: var(--accent);
  background: rgba(255, 255, 255, 0.08);
}

.form-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 10px;
}

.btn {
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s;
  text-decoration: none;
  display: inline-block;
}

.btn-sm {
  padding: 8px 16px;
  font-size: 13px;
}

.btn-primary {
  background: var(--accent);
  color: #0b1120;
}

.btn-primary:hover:not(:disabled) {
  background: var(--accent-strong);
}

.btn-secondary {
  background: rgba(15, 23, 42, 0.6);
  color: var(--text);
}

.btn-secondary:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.15);
}

.btn-danger {
  background: var(--danger);
  color: #0b1120;
}

.btn-danger:hover:not(:disabled) {
  background: #e11d48;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>

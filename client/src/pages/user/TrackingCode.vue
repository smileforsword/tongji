<template>
  <div class="tracking-code-container">
    <div class="container">
      <div class="header">
        <h1>{{ $t('tracking.title') }}</h1>
      </div>

      <div v-if="loading" class="loading">{{ $t('common.loading') }}</div>

      <div v-else-if="sites.length === 0" class="no-sites">
        <div class="empty-state">
          <div class="empty-title">{{ $t('sites.noSites') }}</div>
          <div class="empty-desc">先创建站点，再在这里复制追踪代码。</div>
          <div class="empty-actions">
            <router-link to="/user/sites" class="btn btn-primary">
              {{ $t('sites.addSite') }}
            </router-link>
            <router-link to="/user/dashboard" class="btn btn-secondary">
              查看仪表盘
            </router-link>
          </div>
        </div>
      </div>

      <div v-else class="content">
        <!-- 站点选择 -->
        <div class="site-selector-section">
          <label>{{ $t('tracking.selectSite') }}</label>
          <select v-model="selectedSiteId" @change="loadTrackingCode" class="site-select">
            <option value="">{{ $t('tracking.selectSite') }}</option>
            <option v-for="site in sites" :key="site.id" :value="site.id">
              {{ site.name }} - {{ site.url }}
            </option>
          </select>
        </div>

        <!-- 追踪代码显示 -->
        <div v-if="selectedSiteId && trackingScript" class="tracking-section">
          <div class="code-header">
            <h2>追踪代码</h2>
            <button @click="copyCode" class="btn btn-primary">
              {{ copied ? $t('tracking.copied') : $t('tracking.copyCode') }}
            </button>
          </div>
          <div class="code-container">
            <pre><code>{{ trackingScript }}</code></pre>
          </div>

          <!-- 使用说明 -->
          <div class="instructions">
            <h3>{{ $t('tracking.instructions') }}</h3>
            <ol>
              <li>{{ $t('tracking.step1') }}</li>
              <li>{{ $t('tracking.step2') }}</li>
              <li>{{ $t('tracking.step3') }}</li>
              <li>{{ $t('tracking.step4') }}</li>
            </ol>
          </div>

          <!-- 示例 -->
          <div class="example">
            <h3>HTML示例</h3>
            <div class="code-container">
              <pre><code>&lt;!DOCTYPE html&gt;
&lt;html&gt;
&lt;head&gt;
    &lt;title&gt;我的网站&lt;/title&gt;
&lt;/head&gt;
&lt;body&gt;
    &lt;h1&gt;欢迎访问我的网站&lt;/h1&gt;
    &lt;p&gt;这是网站内容...&lt;/p&gt;

    &lt;!-- 在 &lt;/body&gt; 标签之前插入追踪代码 --&gt;
    {{ trackingScript }}
&lt;/body&gt;
&lt;/html&gt;</code></pre>
            </div>
          </div>

          <!-- 站点信息 -->
          <div class="site-info-section">
            <h3>站点信息</h3>
            <div class="info-grid">
              <div class="info-item">
                <span class="info-label">站点名称:</span>
                <span class="info-value">{{ currentSite.name }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">站点URL:</span>
                <span class="info-value">{{ currentSite.url }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">追踪代码:</span>
                <span class="info-value code">{{ currentSite.tracking_code }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">创建时间:</span>
                <span class="info-value">{{ formatDate(currentSite.created_at) }}</span>
              </div>
            </div>
          </div>
        </div>

        <div v-else-if="selectedSiteId" class="loading">
          正在加载追踪代码...
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { sitesAPI } from '@/services/api'
import { notifyError } from '@/utils/alerts'

const route = useRoute()
const loading = ref(true)
const sites = ref([])
const selectedSiteId = ref('')
const trackingCode = ref('')
const trackingScript = ref('')
const copied = ref(false)

const currentSite = computed(() => {
  return sites.value.find(s => s.id === selectedSiteId.value) || {}
})

const loadSites = async () => {
  loading.value = true
  try {
    const data = await sitesAPI.getAll()
    sites.value = data.sites || []

    // 如果URL中有siteId参数，自动选择
    const siteIdFromRoute = route.params.id
    if (siteIdFromRoute) {
      selectedSiteId.value = parseInt(siteIdFromRoute)
      await loadTrackingCode()
    } else if (sites.value.length > 0) {
      selectedSiteId.value = sites.value[0].id
      await loadTrackingCode()
    }
  } catch (error) {
    console.error('加载站点失败:', error)
    notifyError('加载站点失败')
  } finally {
    loading.value = false
  }
}

const loadTrackingCode = async () => {
  if (!selectedSiteId.value) {
    trackingCode.value = ''
    trackingScript.value = ''
    return
  }

  try {
    const data = await sitesAPI.getTrackingCode(selectedSiteId.value)
    trackingCode.value = data.trackingCode || ''
    trackingScript.value = data.trackingScript || ''
  } catch (error) {
    console.error('加载追踪代码失败:', error)
    notifyError('加载追踪代码失败')
  }
}

const copyCode = async () => {
  try {
    await navigator.clipboard.writeText(trackingScript.value)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch (error) {
    console.error('复制失败:', error)
    // 降级方案：使用传统方法
    const textArea = document.createElement('textarea')
    textArea.value = trackingScript.value
    textArea.style.position = 'fixed'
    textArea.style.opacity = '0'
    document.body.appendChild(textArea)
    textArea.select()
    try {
      document.execCommand('copy')
      copied.value = true
      setTimeout(() => {
        copied.value = false
      }, 2000)
    } catch (err) {
      notifyError('复制失败，请手动复制')
    }
    document.body.removeChild(textArea)
  }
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
.tracking-code-container {
  padding: 0;
}

.container {
  max-width: 1000px;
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

.no-sites {
  text-align: center;
  padding: 60px 20px;
}

.no-sites p {
  font-size: 18px;
  margin-bottom: 20px;
}

.content {
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.site-selector-section {
  background: var(--panel);
  border: 1px solid var(--panel-border);
  border-radius: 12px;
  padding: 24px;
}

.site-selector-section label {
  display: block;
  color: var(--muted);
  font-size: 16px;
  font-weight: 500;
  margin-bottom: 12px;
}

.site-select {
  width: 100%;
  padding: 12px 15px;
  background: rgba(15, 23, 42, 0.55);
  border: 1px solid rgba(148, 163, 184, 0.25);
  border-radius: 8px;
  color: var(--text);
  font-size: 14px;
  cursor: pointer;
}

.site-select option {
  background: #0f172a;
  color: var(--text);
}

.tracking-section {
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.code-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 24px;
}

.code-header h2 {
  color: var(--text);
  margin: 0;
  font-size: 20px;
}

.code-container {
  background: var(--panel);
  border: 1px solid var(--panel-border);
  border-radius: 12px;
  padding: 24px;
  overflow-x: auto;
}

.code-container pre {
  margin: 0;
  color: var(--text);
  font-family: 'Courier New', monospace;
  font-size: 13px;
  line-height: 1.6;
  white-space: pre-wrap;
  word-wrap: break-word;
}

.code-container code {
  color: var(--accent);
}

.instructions {
  background: rgba(14, 165, 233, 0.12);
  border: 1px solid rgba(14, 165, 233, 0.35);
  border-radius: 12px;
  padding: 24px;
}

.instructions h3 {
  color: var(--text);
  margin: 0 0 15px 0;
  font-size: 18px;
}

.instructions ol {
  margin: 0;
  padding-left: 20px;
  color: var(--muted);
}

.instructions li {
  margin-bottom: 10px;
  line-height: 1.6;
}

.example {
  background: var(--panel);
  border: 1px solid var(--panel-border);
  border-radius: 12px;
  padding: 24px;
}

.example h3 {
  color: var(--text);
  margin: 0 0 15px 0;
  font-size: 18px;
}

.site-info-section {
  background: var(--panel);
  border: 1px solid var(--panel-border);
  border-radius: 12px;
  padding: 24px;
}

.site-info-section h3 {
  color: var(--text);
  margin: 0 0 20px 0;
  font-size: 18px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.info-label {
  color: var(--muted);
  font-size: 14px;
}

.info-value {
  color: var(--text);
  font-size: 15px;
  font-weight: 500;
}

.info-value.code {
  font-family: monospace;
  background: rgba(15, 23, 42, 0.6);
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 13px;
  display: inline-block;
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

.btn-primary {
  background: var(--accent);
  color: #0b1120;
}

.btn-primary:hover {
  background: var(--accent-strong);
}
</style>

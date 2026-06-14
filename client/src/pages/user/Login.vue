<template>
  <div class="login-container">
    <div class="login-card">
      <div class="auth-brand">
        <div class="auth-mark"><AppIcon name="activity" :size="26" :stroke-width="2.2" /></div>
        <div class="auth-name">IP 统计</div>
      </div>
      <h1>{{ $t('auth.loginTitle') }}</h1>
      <p class="auth-sub">登录以查看你的站点访问数据</p>
      <form @submit.prevent="handleLogin">
        <div class="form-group">
          <label class="form-label">{{ $t('common.username') }}</label>
          <input
            v-model="credentials.username"
            type="text"
            class="form-input"
            autocomplete="username"
            required
          />
        </div>
        <div class="form-group">
          <label class="form-label">{{ $t('common.password') }}</label>
          <input
            v-model="credentials.password"
            type="password"
            class="form-input"
            autocomplete="current-password"
            required
          />
        </div>
        <button type="submit" class="btn btn-primary" :disabled="loading">
          {{ loading ? $t('common.loading') : $t('common.login') }}
        </button>
      </form>
      <div class="links">
        <router-link to="/register">{{ $t('auth.goToRegister') }}</router-link>
        <router-link to="/admin/login">{{ $t('auth.adminLogin') }}</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { notifyError } from '@/utils/alerts'
import AppIcon from '@/components/AppIcon.vue'

const router = useRouter()
const authStore = useAuthStore()

const credentials = ref({
  username: '',
  password: ''
})

const loading = ref(false)

const handleLogin = async () => {
  loading.value = true
  try {
    await authStore.login(credentials.value)
    router.push('/user/dashboard')
  } catch (error) {
    notifyError(error.response?.data?.error || '登录失败')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  padding: 24px;
}

.login-card {
  background: var(--surface-strong);
  padding: 40px 36px;
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-lg);
  border: 1px solid var(--border);
  width: 100%;
  max-width: 410px;
  backdrop-filter: blur(20px);
}

.auth-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 28px;
}

.auth-mark {
  width: 46px;
  height: 46px;
  border-radius: 14px;
  display: grid;
  place-items: center;
  color: #fff;
  background: linear-gradient(140deg, var(--primary) 0%, var(--primary-strong) 100%);
  box-shadow: 0 8px 20px rgba(79, 70, 229, 0.4);
}

.auth-name {
  font-size: var(--fs-lg);
  font-weight: 700;
  font-family: var(--font-display);
  letter-spacing: 0.3px;
}

h1 {
  font-size: var(--fs-2xl);
  margin-bottom: 6px;
}

.auth-sub {
  color: var(--muted);
  font-size: var(--fs-base);
  margin-bottom: 28px;
}

.btn {
  width: 100%;
  margin-top: 8px;
  padding: 12px;
}

.links {
  display: flex;
  justify-content: space-between;
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid var(--border);
}

.links a {
  color: var(--muted-strong);
  font-size: var(--fs-sm);
  font-weight: 500;
  transition: color var(--dur) var(--ease);
}

.links a:hover {
  color: var(--accent);
}
</style>

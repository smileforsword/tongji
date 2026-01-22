<template>
  <div class="admin-login-container">
    <div class="login-card">
      <h1>{{ $t('auth.adminLoginTitle') }}</h1>
      <form @submit.prevent="handleLogin">
        <div class="form-group">
          <label class="form-label">{{ $t('common.username') }}</label>
          <input v-model="credentials.username" type="text" class="form-input" required />
        </div>
        <div class="form-group">
          <label class="form-label">{{ $t('common.password') }}</label>
          <input v-model="credentials.password" type="password" class="form-input" required />
        </div>
        <button type="submit" class="btn btn-primary" :disabled="loading">
          {{ loading ? $t('common.loading') : $t('common.login') }}
        </button>
      </form>
      <div class="links">
        <router-link to="/login">{{ $t('auth.userLogin') }}</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { notifyError } from '@/utils/alerts'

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
    await authStore.adminLogin(credentials.value)
    router.push('/admin/dashboard')
  } catch (error) {
    notifyError(error.response?.data?.error || '登录失败')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.admin-login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
}

.login-card {
  background: white;
  padding: 40px;
  border-radius: 12px;
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 400px;
}

h1 {
  text-align: center;
  margin-bottom: 30px;
  color: #333;
}

.btn {
  width: 100%;
  margin-top: 20px;
}

.links {
  text-align: center;
  margin-top: 20px;
}

.links a {
  color: #667eea;
  text-decoration: none;
  font-size: 14px;
}
</style>

<template>
  <div class="register-container">
    <div class="register-card">
      <h1>{{ $t('auth.registerTitle') }}</h1>
      <form @submit.prevent="handleRegister">
        <div class="form-group">
          <label class="form-label">{{ $t('common.username') }}</label>
          <input v-model="formData.username" type="text" class="form-input" required />
        </div>
        <div class="form-group">
          <label class="form-label">{{ $t('common.email') }}</label>
          <input v-model="formData.email" type="email" class="form-input" required />
        </div>
        <div class="form-group">
          <label class="form-label">{{ $t('common.password') }}</label>
          <input v-model="formData.password" type="password" class="form-input" required />
        </div>
        <button type="submit" class="btn btn-primary" :disabled="loading">
          {{ loading ? $t('common.loading') : $t('common.register') }}
        </button>
      </form>
      <div class="links">
        <router-link to="/login">{{ $t('auth.goToLogin') }}</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { notifyError, notifySuccess } from '@/utils/alerts'

const router = useRouter()
const authStore = useAuthStore()

const formData = ref({
  username: '',
  email: '',
  password: ''
})

const loading = ref(false)

const handleRegister = async () => {
  loading.value = true
  try {
    await authStore.register(formData.value)
    notifySuccess('注册成功，请等待管理员审批')
    router.push('/login')
  } catch (error) {
    notifyError(error.response?.data?.error || '注册失败')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.register-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
}

.register-card {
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

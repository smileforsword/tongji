<template>
  <div class="app-shell">
    <aside :class="['sidebar', { open: sidebarOpen }]">
      <div class="brand">
        <div class="brand-mark">◎</div>
        <div class="brand-text">
          <div class="brand-title">IP 统计</div>
          <div class="brand-subtitle">用户控制台</div>
        </div>
      </div>

      <nav class="nav">
        <router-link
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="nav-item"
          :class="{ active: isActive(item.to) }"
        >
          <span class="nav-icon">{{ item.icon }}</span>
          <span class="nav-label">{{ item.label }}</span>
        </router-link>
      </nav>

      <div class="sidebar-footer">
        <button class="ghost-btn" @click="handleLogout">退出登录</button>
      </div>
    </aside>

    <div class="main">
      <header class="topbar">
        <button class="menu-btn" @click="toggleSidebar" aria-label="打开导航">
          ☰
        </button>
        <div class="topbar-title">{{ currentLabel }}</div>
        <div class="topbar-meta">用户端</div>
      </header>

      <main class="content">
        <router-view />
      </main>
    </div>

    <div v-if="sidebarOpen" class="backdrop" @click="closeSidebar"></div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const sidebarOpen = ref(false)

const navItems = [
  { label: '仪表盘', to: '/user/dashboard', icon: '📊' },
  { label: '站点管理', to: '/user/sites', icon: '🗂️' },
  { label: 'IP列表', to: '/user/ips', icon: '🧭' },
  { label: '追踪代码', to: '/user/tracking', icon: '🔗' }
]

const isActive = (to) => route.path.startsWith(to)

const currentLabel = computed(() => {
  const matched = navItems.find((item) => isActive(item.to))
  return matched ? matched.label : '控制台'
})

const handleLogout = () => {
  authStore.logout()
  router.push('/login')
}

const toggleSidebar = () => {
  sidebarOpen.value = !sidebarOpen.value
}

const closeSidebar = () => {
  sidebarOpen.value = false
}

watch(
  () => route.path,
  () => {
    sidebarOpen.value = false
  }
)
</script>

<style scoped>
.app-shell {
  min-height: 100vh;
  display: grid;
  grid-template-columns: 260px minmax(0, 1fr);
  color: #e5e7eb;
}

.sidebar {
  position: sticky;
  top: 0;
  height: 100vh;
  background: rgba(9, 14, 30, 0.85);
  border-right: 1px solid rgba(255, 255, 255, 0.08);
  display: flex;
  flex-direction: column;
  padding: 24px 18px;
  backdrop-filter: blur(16px);
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 6px 6px 18px 6px;
  margin-bottom: 10px;
}

.brand-mark {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  font-size: 18px;
  color: #0f172a;
  background: linear-gradient(145deg, #f8fafc, #94a3b8);
}

.brand-title {
  font-size: 18px;
  font-weight: 700;
  letter-spacing: 0.4px;
}

.brand-subtitle {
  font-size: 12px;
  color: #94a3b8;
}

.nav {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px 6px;
  flex: 1;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 12px;
  text-decoration: none;
  color: inherit;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid transparent;
  transition: all 0.2s ease;
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.08);
  transform: translateX(2px);
}

.nav-item.active {
  background: rgba(79, 70, 229, 0.2);
  border-color: rgba(79, 70, 229, 0.6);
  color: #e0e7ff;
}

.nav-icon {
  font-size: 18px;
}

.nav-label {
  font-size: 14px;
  font-weight: 600;
}

.sidebar-footer {
  padding: 12px 6px 0;
}

.ghost-btn {
  width: 100%;
  padding: 10px 14px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  background: transparent;
  color: #f8fafc;
  cursor: pointer;
  transition: all 0.2s ease;
}

.ghost-btn:hover {
  background: rgba(255, 255, 255, 0.1);
}

.main {
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.topbar {
  position: sticky;
  top: 0;
  z-index: 5;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 28px;
  background: rgba(8, 12, 24, 0.7);
  backdrop-filter: blur(14px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.topbar-title {
  font-size: 18px;
  font-weight: 700;
}

.topbar-meta {
  font-size: 12px;
  color: #94a3b8;
  letter-spacing: 1px;
  text-transform: uppercase;
}

.menu-btn {
  display: none;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.08);
  color: #f8fafc;
  width: 40px;
  height: 40px;
  border-radius: 10px;
  cursor: pointer;
}

.content {
  padding: 28px;
}

.backdrop {
  position: fixed;
  inset: 0;
  background: rgba(2, 6, 23, 0.55);
  z-index: 9;
}

@media (max-width: 1024px) {
  .app-shell {
    grid-template-columns: 1fr;
  }

  .sidebar {
    position: fixed;
    left: 0;
    top: 0;
    bottom: 0;
    width: 260px;
    transform: translateX(-100%);
    transition: transform 0.2s ease;
    z-index: 10;
  }

  .sidebar.open {
    transform: translateX(0);
  }

  .menu-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .content {
    padding: 20px;
  }
}
</style>

<template>
  <div class="app-shell">
    <aside :class="['sidebar', { open: sidebarOpen }]">
      <div class="brand">
        <div class="brand-mark">
          <AppIcon name="activity" :size="22" :stroke-width="2.2" />
        </div>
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
          <span class="nav-icon"><AppIcon :name="item.icon" :size="19" /></span>
          <span class="nav-label">{{ item.label }}</span>
        </router-link>
      </nav>

      <div class="sidebar-footer">
        <button class="ghost-btn" @click="handleLogout">
          <AppIcon name="logout" :size="18" />
          <span>退出登录</span>
        </button>
      </div>
    </aside>

    <div class="main">
      <header class="topbar">
        <button class="menu-btn" @click="toggleSidebar" aria-label="打开导航">
          <AppIcon name="menu" :size="20" />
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
import AppIcon from '@/components/AppIcon.vue'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const sidebarOpen = ref(false)

const navItems = [
  { label: '仪表盘', to: '/user/dashboard', icon: 'dashboard' },
  { label: '站点管理', to: '/user/sites', icon: 'sites' },
  { label: 'IP列表', to: '/user/ips', icon: 'compass' },
  { label: '追踪代码', to: '/user/tracking', icon: 'link' }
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
  background: linear-gradient(180deg, rgba(13, 20, 36, 0.92), rgba(8, 13, 26, 0.96));
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  padding: 22px 16px;
  backdrop-filter: blur(18px);
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 6px 8px 20px 8px;
  margin-bottom: 8px;
  border-bottom: 1px solid var(--border);
}

.brand-mark {
  width: 42px;
  height: 42px;
  border-radius: 13px;
  display: grid;
  place-items: center;
  color: #fff;
  background: linear-gradient(140deg, var(--primary) 0%, var(--primary-strong) 100%);
  box-shadow: 0 8px 20px rgba(79, 70, 229, 0.4);
}

.brand-title {
  font-size: 17px;
  font-weight: 700;
  letter-spacing: 0.3px;
  font-family: var(--font-display);
}

.brand-subtitle {
  font-size: 12px;
  color: var(--muted);
  margin-top: 2px;
}

.nav {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 14px 4px;
  flex: 1;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 11px 14px;
  border-radius: var(--radius-md);
  text-decoration: none;
  color: var(--text-soft);
  background: transparent;
  border: 1px solid transparent;
  position: relative;
  transition: all var(--dur) var(--ease);
}

.nav-item:hover {
  background: var(--surface-hover);
  color: var(--text);
}

.nav-item.active {
  background: var(--primary-soft);
  border-color: rgba(99, 102, 241, 0.45);
  color: #fff;
}

.nav-item.active::before {
  content: '';
  position: absolute;
  left: -16px;
  top: 50%;
  transform: translateY(-50%);
  width: 3px;
  height: 22px;
  border-radius: var(--radius-pill);
  background: var(--primary);
}

.nav-icon {
  display: inline-flex;
  align-items: center;
  color: currentColor;
}

.nav-label {
  font-size: var(--fs-base);
  font-weight: 600;
}

.sidebar-footer {
  padding: 14px 4px 0;
  border-top: 1px solid var(--border);
}

.ghost-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 11px 14px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-strong);
  background: transparent;
  color: var(--text-soft);
  font-family: inherit;
  font-size: var(--fs-base);
  font-weight: 600;
  cursor: pointer;
  transition: all var(--dur) var(--ease);
}

.ghost-btn:hover {
  background: rgba(244, 63, 94, 0.12);
  border-color: rgba(244, 63, 94, 0.5);
  color: #fda4af;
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
  padding: 16px 28px;
  background: rgba(8, 12, 24, 0.75);
  backdrop-filter: blur(16px);
  border-bottom: 1px solid var(--border);
}

.topbar-title {
  font-size: var(--fs-lg);
  font-weight: 700;
  font-family: var(--font-display);
}

.topbar-meta {
  font-size: var(--fs-xs);
  color: var(--muted);
  letter-spacing: 1.5px;
  text-transform: uppercase;
  padding: 5px 12px;
  border: 1px solid var(--border);
  border-radius: var(--radius-pill);
}

.menu-btn {
  display: none;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--border-strong);
  background: var(--surface-hover);
  color: var(--text);
  width: 40px;
  height: 40px;
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all var(--dur) var(--ease);
}

.menu-btn:hover { border-color: var(--primary); }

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

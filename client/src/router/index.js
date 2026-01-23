import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/pages/user/Login.vue')
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/pages/user/Register.vue')
  },
  {
    path: '/admin/login',
    name: 'AdminLogin',
    component: () => import('@/pages/admin/Login.vue')
  },
  {
    path: '/user',
    component: () => import('@/layouts/UserLayout.vue'),
    meta: { requiresAuth: true, role: 'user' },
    redirect: '/user/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'UserDashboard',
        component: () => import('@/pages/user/Dashboard.vue')
      },
      {
        path: 'sites',
        name: 'SiteManage',
        component: () => import('@/pages/user/SiteManage.vue')
      },
      {
        path: 'ips',
        name: 'UserIpList',
        component: () => import('@/pages/user/IpList.vue')
      },
      {
        path: 'tracking',
        name: 'TrackingCode',
        component: () => import('@/pages/user/TrackingCode.vue')
      }
    ]
  },
  {
    path: '/admin',
    component: () => import('@/layouts/AdminLayout.vue'),
    meta: { requiresAuth: true, role: 'admin' },
    redirect: '/admin/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'AdminDashboard',
        component: () => import('@/pages/admin/Dashboard.vue')
      },
      {
        path: 'users',
        name: 'UserManage',
        component: () => import('@/pages/admin/UserManage.vue')
      },
      {
        path: 'sites',
        name: 'SiteStats',
        component: () => import('@/pages/admin/SiteStats.vue')
      },
      {
        path: 'sites/:id',
        name: 'AdminSiteDetail',
        component: () => import('@/pages/admin/SiteDetail.vue')
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()

  if (to.meta.requiresAuth) {
    if (!authStore.isAuthenticated) {
      next('/login')
    } else if (to.meta.role === 'admin' && !authStore.isAdmin) {
      next('/user/dashboard')
    } else if (to.meta.role === 'user' && !authStore.isUser && !authStore.isAdmin) {
      next('/admin/dashboard')
    } else {
      next()
    }
  } else {
    next()
  }
})

export default router

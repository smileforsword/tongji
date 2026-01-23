import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// 请求拦截器：添加token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截器：处理错误
api.interceptors.response.use(
  (response) => {
    return response.data
  },
  (error) => {
    if (error.response) {
      // 401未授权：清除token并跳转登录
      if (error.response.status === 401) {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

// 认证API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  adminLogin: (data) => api.post('/auth/admin/login', data)
}

// 站点API
export const sitesAPI = {
  getAll: () => api.get('/sites'),
  create: (data) => api.post('/sites', data),
  update: (id, data) => api.put(`/sites/${id}`, data),
  delete: (id) => api.delete(`/sites/${id}`),
  updateIcon: (id, data) => api.put(`/sites/${id}/icon`, data),
  getTrackingCode: (id) => api.get(`/sites/${id}/tracking-code`)
}

// 统计API
export const statsAPI = {
  getOverview: (siteId) => api.get(`/stats/${siteId}/overview`),
  getTimeline: (siteId, range) => api.get(`/stats/${siteId}/timeline?range=${range}`),
  getIPs: (siteId, limit = 100) => api.get(`/stats/${siteId}/ips?limit=${limit}`),
  getIpDetail: (siteId, ip) => api.get(`/stats/${siteId}/ips/${encodeURIComponent(ip)}`),
  getLocations: (siteId) => api.get(`/stats/${siteId}/locations`),
  getRealtime: (siteId) => api.get(`/stats/${siteId}/realtime`),
  getTopPages: (siteId, limit = 20) => api.get(`/stats/${siteId}/top-pages?limit=${limit}`),
  getSources: (siteId, limit = 10) => api.get(`/stats/${siteId}/sources?limit=${limit}`),
  getBrowsers: (siteId, limit = 10) => api.get(`/stats/${siteId}/browsers?limit=${limit}`)
}

// 管理员API
export const adminAPI = {
  getUsers: () => api.get('/admin/users'),
  updateUser: (id, data) => api.put(`/admin/users/${id}`, data),
  approveUser: (id, approved) => api.post(`/admin/users/${id}/approve`, { approved }),
  toggleUserStatus: (id) => api.post(`/admin/users/${id}/toggle-status`),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  getSystemInfo: () => api.get('/admin/system'),
  getAllSites: () => api.get('/admin/sites')
}

export default api

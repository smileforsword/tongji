import { defineStore } from 'pinia'
import { authAPI } from '@/services/api'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: JSON.parse(localStorage.getItem('user') || 'null'),
    token: localStorage.getItem('token') || null,
    isAuthenticated: !!localStorage.getItem('token')
  }),

  getters: {
    isAdmin: (state) => state.user?.role === 'admin',
    isUser: (state) => state.user?.role === 'user'
  },

  actions: {
    async login(credentials) {
      try {
        const response = await authAPI.login(credentials)
        this.setAuth(response.token, response.user)
        return response
      } catch (error) {
        throw error
      }
    },

    async adminLogin(credentials) {
      try {
        const response = await authAPI.adminLogin(credentials)
        this.setAuth(response.token, response.user)
        return response
      } catch (error) {
        throw error
      }
    },

    async register(userData) {
      try {
        const response = await authAPI.register(userData)
        return response
      } catch (error) {
        throw error
      }
    },

    setAuth(token, user) {
      this.token = token
      this.user = user
      this.isAuthenticated = true
      localStorage.setItem('token', token)
      localStorage.setItem('user', JSON.stringify(user))
    },

    logout() {
      this.token = null
      this.user = null
      this.isAuthenticated = false
      localStorage.removeItem('token')
      localStorage.removeItem('user')
    }
  }
})

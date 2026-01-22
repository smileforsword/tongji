import { defineStore } from 'pinia'
import { sitesAPI } from '@/services/api'

export const useSiteStore = defineStore('site', {
  state: () => ({
    sites: [],
    currentSite: null,
    loading: false
  }),

  getters: {
    currentSiteId: (state) => state.currentSite?.id || null
  },

  actions: {
    async fetchSites() {
      this.loading = true
      try {
        const response = await sitesAPI.getAll()
        this.sites = response.sites

        // 自动选择第一个站点
        if (this.sites.length > 0 && !this.currentSite) {
          this.setCurrentSite(this.sites[0])
        }
      } catch (error) {
        console.error('获取站点列表失败:', error)
        throw error
      } finally {
        this.loading = false
      }
    },

    async createSite(siteData) {
      try {
        const response = await sitesAPI.create(siteData)
        await this.fetchSites()
        return response
      } catch (error) {
        throw error
      }
    },

    async updateSite(id, siteData) {
      try {
        const response = await sitesAPI.update(id, siteData)
        await this.fetchSites()
        return response
      } catch (error) {
        throw error
      }
    },

    async deleteSite(id) {
      try {
        await sitesAPI.delete(id)
        await this.fetchSites()

        // 如果删除的是当前站点，清空当前站点
        if (this.currentSite?.id === id) {
          this.currentSite = this.sites.length > 0 ? this.sites[0] : null
        }
      } catch (error) {
        throw error
      }
    },

    setCurrentSite(site) {
      this.currentSite = site
      localStorage.setItem('currentSiteId', site.id)
    }
  }
})

import { defineStore } from 'pinia'
import { userApi } from '@/api/user'

export const useUserStore = defineStore('user', {
  state: () => ({
    token: localStorage.getItem('token'),
    userInfo: null
  }),

  getters: {
    isLoggedIn: (state) => !!state.token,
    userName: (state) => state.userInfo?.username || ''
  },

  actions: {
    async login(loginData) {
      try {
        const response = await userApi.login(loginData)
        this.token = response.data.token
        localStorage.setItem('token', this.token)
        
        // 获取用户信息
        await this.getUserInfo()
        return Promise.resolve()
      } catch (error) {
        return Promise.reject(error)
      }
    },

    async getUserInfo() {
      try {
        const response = await userApi.getUserInfo()
        this.userInfo = response.data
      } catch (error) {
        this.logout()
        throw error
      }
    },

    async updatePassword(passwordData) {
      await userApi.updatePassword(passwordData)
    },

    async logout() {
      try {
        await userApi.logout()
      } catch (error) {
        console.error('退出登录失败:', error)
      } finally {
        this.token = null
        this.userInfo = null
        localStorage.removeItem('token')
        window.location.href = '/login'
      }
    }
  }
})
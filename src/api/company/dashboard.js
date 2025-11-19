import request from '@/utils/request'

export const dashboardApi = {
  // 获取仪表盘统计数据
  getDashboardStats() {
    return request({
      url: '/company/dashboard/stats',
      method: 'get'
    })
  }
}
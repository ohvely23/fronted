import request from '@/utils/request'

export const teacherDashboardApi = {
  // 获取仪表盘统计数据
  getStats() {
    return request({
      url: '/teacher/dashboard/stats',
      method: 'get'
    })
  },

  // 获取待处理任务列表
  getPendingTasks(params) {
    return request({
      url: '/teacher/dashboard/pending-tasks',
      method: 'get',
      params
    })
  }
}
import request from '@/utils/request'

export const studentReportApi = {
  // 获取周报列表
  getReportList: (params) => {
    return request({
      url: '/student/weekly-reports',
      method: 'get',
      params
    })
  },
  
  // 获取周报详情
  getReportDetail: (id) => {
    return request({
      url: `/student/weekly-reports/${id}`,
      method: 'get'
    })
  },
  
  // 创建新周报
  createReport: (data) => {
    return request({
      url: '/student/weekly-reports',
      method: 'post',
      data
    })
  },
  
  // 更新周报
  updateReport: (data) => {
    return request({
      url: `/student/weekly-reports/${data.id}`,
      method: 'put',
      data
    })
  }
}
import request from '@/utils/request'

export const weeklyReportApi = {
  // 获取周报详情
  getReportDetail: (id) => {
    return request({
      url: `/company/weekly-reports/${id}`,
      method: 'get'
    })
  },
  
  // 优化：保留对象参数版本（更灵活，支持未来扩展）
  evaluateReport: (data) => {
    return request({
      url: `/company/weekly-reports/${data.id}/evaluate`,
      method: 'post',
      data: {
        evaluation: data.evaluation
      }
    })
  }
}
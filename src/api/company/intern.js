import request from '@/utils/request'

export const internApi = {
  // 获取企业的实习生列表
  getInternshipProgress: (params) => {
    return request({
      url: '/company/interns',
      method: 'get',
      params
    })
  },
  
  // 获取实习生详情
  getInternshipEvaluations: (id) => {
    return request({
      url: `/company/interns/${id}`,
      method: 'get'
    })
  }
}
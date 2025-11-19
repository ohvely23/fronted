import request from '@/utils/request'

export const evaluationApi = {
  // 创建企业对学生的评价
  createCompanyEvaluation: (data) => {
    return request({
      url: '/company/evaluations/students',
      method: 'post',
      data
    })
  },
  
  // 更新企业对学生的评价
  updateCompanyEvaluation: (data) => {
    return request({
      url: '/company/evaluations/students',
      method: 'put',
      data
    })
  },
  
  // 获取企业对指定学生的评价
  getCompanyEvaluation: (internId) => {
    return request({
      url: `/company/evaluations/students/${internId}`,
      method: 'get'
    })
  }
}
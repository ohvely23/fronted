import request from '@/utils/request'

export const teacherEvaluationApi = {
  // 获取评价列表
  getEvaluationList: (params) => {
    return request({
      url: '/teacher/evaluations',
      method: 'get',
      params
    })
  },

  // 获取评价详情
  getEvaluationDetail: (id, type) => {
    return request({
      url: `/teacher/evaluations/${id}`,
      method: 'get',
      params: { type }
    })
  },

  // 创建导师评价
  createEvaluation: (data) => {
    return request({
      url: '/teacher/evaluations/teacher',
      method: 'post',
      data
    })
  },

  // 更新导师评价
  updateEvaluation: (data) => {
    return request({
      url: `/teacher/evaluations/teacher/${data.id}`,
      method: 'put',
      data
    })
  }
}
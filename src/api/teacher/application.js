import request from '@/utils/request'

export const teacherApplicationApi = {
  // 获取申请列表
  getApplicationList: (params) => {
    return request({
      url: '/teacher/applications',
      method: 'get',
      params
    })
  },

  // 获取申请详情
  getApplicationDetail: (id) => {
    return request({
      url: `/teacher/applications/${id}`,
      method: 'get'
    })
  },

  // 审核申请
  auditApplication: (data) => {
    return request({
      url: `/teacher/applications/${data.id}/audit`,
      method: 'post',
      data: {
        status: data.status,
        opinion: data.opinion
      }
    })
  }
}
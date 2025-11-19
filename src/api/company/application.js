import request from '@/utils/request'

export const applicationApi = {
  // 获取申请列表
  getApplications(params) {
    return request({
      url: '/company/applications',
      method: 'get',
      params
    })
  },
  // 获取申请详情
  getApplicationDetail(id) {
    return request({
      url: `/company/applications/${id}`,
      method: 'get'
    })
  },
  // 更新申请状态
  updateApplicationStatus(id, status) {
    return request({
      url: `/company/applications/${id}/status`,
      method: 'put',
      data: { status }
    })
  }
}
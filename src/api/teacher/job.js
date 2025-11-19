import request from '@/utils/request'

export const teacherJobApi = {
  // 获取岗位列表
  getJobList: (params) => {
    return request({
      url: '/teacher/jobs',
      method: 'get',
      params
    })
  },

  // 获取岗位详情
  getJobDetail: (id) => {
    return request({
      url: `/teacher/jobs/${id}`,
      method: 'get'
    })
  }
}
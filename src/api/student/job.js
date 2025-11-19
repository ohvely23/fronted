// api/student/job.js（整合后）
import request from '@/utils/request'

export const studentJobApi = {
  // 获取岗位列表
  getJobList: (params) => {
    return request({
      url: '/student/jobs',
      method: 'get',
      params
    })
  },
  
  // 获取岗位详情
  getJobDetail: (id) => {
    return request({
      url: `/student/jobs/${id}`,
      method: 'get'
    })
  },
  
  // 申请岗位
  applyJob: (data) => {
    return request({
      url: '/student/job-applications',
      method: 'post',
      data,
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  },

  // 获取近期申请记录（原getRecentApplications）
  getRecentApplications: (limit) => {
    return request({
      url: '/student/job-applications/recent',
      method: 'get',
      params: { limit }
    })
  }
}
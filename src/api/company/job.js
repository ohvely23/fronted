import request from '@/utils/request'

export const jobApi = {
  // 获取岗位列表
  getJobs(params) {
    return request({
      url: '/company/jobs',
      method: 'get',
      params
    })
  },
  // 获取岗位详情
  getJobDetail(id) {
    return request({
      url: `/company/jobs/${id}`,
      method: 'get'
    })
  },
  // 创建岗位
  createJob(data) {
    return request({
      url: '/company/jobs',
      method: 'post',
      data
    })
  },
  // 更新岗位
  updateJob(data) {
    return request({
      url: `/company/jobs/${data.id}`,
      method: 'put',
      data
    })
  },
  // 更新岗位状态
  updateJobStatus(id, status) {
    return request({
      url: `/company/jobs/${id}/status`,
      method: 'put',
      data: { status }
    })
  },
  // 获取岗位申请人
  getJobApplicants(jobId) {
    return request({
      url: `/company/jobs/${jobId}/applicants`,
      method: 'get'
    })
  }
}
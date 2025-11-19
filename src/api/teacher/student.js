import request from '@/utils/request'

export const teacherStudentApi = {
  // 获取学生列表
  getStudentList: (params) => {
    return request({
      url: '/teacher/students',
      method: 'get',
      params
    })
  },

  // 获取学生详情
  getStudentDetail: (id) => {
    return request({
      url: `/teacher/students/${id}`,
      method: 'get'
    })
  },

  // 获取学生周报列表
  getStudentReports: (studentId, params) => {
    return request({
      url: `/teacher/students/${studentId}/reports`,
      method: 'get',
      params
    })
  }
}
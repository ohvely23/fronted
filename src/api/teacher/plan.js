import request from '@/utils/request'

export const teacherPlanApi = {
  // 获取学生实习计划
  getPlanByStudent: (studentId) => {
    return request({
      url: `/teacher/internship-plans/student/${studentId}`,
      method: 'get'
    })
  },

  // 保存实习计划
  savePlan: (data) => {
    return request({
      url: '/teacher/internship-plans',
      method: 'post',
      data
    })
  }
}
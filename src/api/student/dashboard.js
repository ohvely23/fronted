import request from '@/utils/request'

export const getStudentDashboardData = () => {
  return request({
    url: '/student/dashboard',
    method: 'get'
  })
}
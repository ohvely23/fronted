import request from '@/utils/request'

export const getMyTeacher = () => {
  return request({
    url: '/student/my-teacher',
    method: 'get'
  })
}

export const getMyTeacherEvaluation = () => {
  return request({
    url: '/student/my-teacher/evaluation',
    method: 'get'
  })
}

export const submitTeacherEvaluation = (data) => {
  return request({
    url: '/student/teacher-evaluations',
    method: 'post',
    data
  })
}
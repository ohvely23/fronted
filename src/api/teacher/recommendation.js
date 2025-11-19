import request from '@/utils/request'

export const teacherRecommendationApi = {
  // 推荐岗位给学生
  recommendJob: (data) => {
    return request({
      url: '/teacher/recommendations/jobs',
      method: 'post',
      data
    })
  }
}
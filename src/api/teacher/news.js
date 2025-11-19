import request from '@/utils/request'

export const teacherNewsApi = {
  // 获取新闻列表
  getNewsList: (params) => {
    return request({
      url: '/teacher/recruitment-news',
      method: 'get',
      params
    })
  },

  // 获取新闻详情
  getNewsDetail: (id) => {
    return request({
      url: `/teacher/recruitment-news/${id}`,
      method: 'get'
    })
  },

  // 创建新闻
  createNews: (data) => {
    return request({
      url: '/teacher/recruitment-news',
      method: 'post',
      data,
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  },

  // 更新新闻
  updateNews: (data) => {
    return request({
      url: '/teacher/recruitment-news',
      method: 'put',
      data,
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  },

  // 发布新闻
  publishNews: (id) => {
    return request({
      url: `/teacher/recruitment-news/${id}/publish`,
      method: 'post'
    })
  },

  // 删除新闻
  deleteNews: (id) => {
    return request({
      url: `/teacher/recruitment-news/${id}`,
      method: 'delete'
    })
  }
}
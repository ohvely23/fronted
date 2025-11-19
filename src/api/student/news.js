// api/student/news.js
import request from '@/utils/request'

export const studentNewsApi = {
  // 获取新闻列表（原getNewsList和getRecruitmentNewsList合并）
  getNewsList: (params) => {
    return request({
      url: '/student/recruitment-news',
      method: 'get',
      params
    })
  },
  
  // 获取新闻详情（原getNewsDetail和getRecruitmentNewsDetail合并）
  getNewsDetail: (id) => {
    return request({
      url: `/student/recruitment-news/${id}`,
      method: 'get'
    })
  },

  // 获取最新新闻（原getLatestRecruitmentNews）
  getLatestNews: (limit) => {
    return request({
      url: '/student/recruitment-news/latest',
      method: 'get',
      params: { limit }
    })
  }
}
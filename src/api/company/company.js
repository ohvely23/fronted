import request from '@/utils/request'

export const companyApi = {
  // 获取企业信息
  getCompanyInfo() {
    return request({
      url: '/company/info',
      method: 'get'
    })
  },
  // 更新企业信息
  updateCompanyInfo(data) {
    return request({
      url: '/company/info',
      method: 'put',
      data
    })
  }
}
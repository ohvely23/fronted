import request from '@/utils/request'

export const getCompanyList = (params) => {
  return request({
    url: '/student/companies',
    method: 'get',
    params
  })
}

export const getCompanyDetail = (id) => {
  return request({
    url: `/student/companies/${id}`,
    method: 'get'
  })
}

export const getEligibleCompanies = () => {
  return request({
    url: '/student/companies/eligible-for-evaluation',
    method: 'get'
  })
}

export const getCompanyEvaluation = (companyId) => {
  return request({
    url: `/student/companies/${companyId}/evaluation`,
    method: 'get'
  })
}

export const submitCompanyEvaluation = (data) => {
  return request({
    url: '/student/company-evaluations',
    method: 'post',
    data
  })
}
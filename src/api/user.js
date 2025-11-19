import request from '@/utils/request'

export const userApi = {
  login: (data) => 
    request.post('/auth/login', data),

  getUserInfo: () => 
    request.get('/user/info'),

  updatePassword: (data) => 
    request.put('/user/password', data),

  logout: () => 
    request.post('/auth/logout')
}
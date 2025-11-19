// 密码找回相关接口
import request from '@/utils/request'

/**
 * 发送密码重置验证码
 * @param {string} account - 用户名或邮箱
 */
export const sendResetCode = (account) => {
  return request.post('/auth/reset-password/send-code', { account })
}

/**
 * 验证重置验证码
 * @param {object} data - { account, code }
 */
export const verifyResetCode = (data) => {
  return request.post('/auth/reset-password/verify-code', data)
}

/**
 * 重置密码（验证通过后）
 * @param {object} data - { account, code, newPassword }
 */
export const resetPassword = (data) => {
  return request.post('/auth/reset-password', data)
}
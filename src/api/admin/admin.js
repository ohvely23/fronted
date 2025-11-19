// src/api/admin.js
import request from '@/utils/request'

// Dashboard数据统计
export const getDashboardStats = () => {
  return request({
    url: '/admin/dashboard/stats',
    method: 'get'
  })
}

// 用户管理
export const getUserList = (params) => {
  return request({
    url: '/admin/users',
    method: 'get',
    params  // 传递查询参数
  })
}

export const createUser = (data) => {
  return request({
    url: '/admin/users',
    method: 'post',
    data  // 传递请求体数据
  })
}

export const updateUser = (id, data) => {
  return request({
    url: `/admin/users/${id}`,  // 拼接动态ID
    method: 'put',
    data
  })
}

export const deleteUser = (id) => {
  return request({
    url: `/admin/users/${id}`,
    method: 'delete'
  })
}

// 角色权限
export const getRoleList = () => {
  return request({
    url: '/admin/roles',
    method: 'get'
  })
}

export const getPermissionTree = () => {
  return request({
    url: '/admin/permissions/tree',
    method: 'get'
  })
}

export const getRolePermissions = (roleId) => {
  return request({
    url: `/admin/roles/${roleId}/permissions`,
    method: 'get'
  })
}

export const saveRolePermissions = (data) => {
  return request({
    url: '/admin/roles/permissions',
    method: 'post',
    data
  })
}

export const createRole = (data) => {
  return request({
    url: '/admin/roles',
    method: 'post',
    data
  })
}

// 学生导师分配
export const getTeacherList = () => {
  return request({
    url: '/admin/teachers',
    method: 'get'
  })
}

export const getUnassignedStudents = () => {
  return request({
    url: '/admin/students/unassigned',
    method: 'get'
  })
}

export const getAssignedStudents = (teacherId) => {
  return request({
    url: `/admin/teachers/${teacherId}/students`,
    method: 'get'
  })
}

export const saveStudentTeacherRelation = (data) => {
  return request({
    url: '/admin/teacher-student',
    method: 'post',
    data
  })
}

// 系统设置
export const getBasicSettings = () => {
  return request({
    url: '/admin/settings/basic',
    method: 'get'
  })
}

export const saveBasicSettings = (data) => {
  return request({
    url: '/admin/settings/basic',
    method: 'put',
    data
  })
}

export const getEmailSettings = () => {
  return request({
    url: '/admin/settings/email',
    method: 'get'
  })
}

export const saveEmailSettings = (data) => {
  return request({
    url: '/admin/settings/email',
    method: 'put',
    data
  })
}

export const testEmailConnection = (data) => {
  return request({
    url: '/admin/settings/email/test',
    method: 'post',
    data
  })
}

export const getLogSettings = () => {
  return request({
    url: '/admin/settings/log',
    method: 'get'
  })
}

export const saveLogSettings = (data) => {
  return request({
    url: '/admin/settings/log',
    method: 'put',
    data
  })
}

export const clearSystemLogs = () => {
  return request({
    url: '/admin/logs',
    method: 'delete'
  })
}
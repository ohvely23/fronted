import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/store'

// 公共路由
const publicRoutes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/common/Login.vue'),
    meta: { title: '登录' }
  },
  {
    path: '/forget-password',
    name: 'ForgetPassword',
    component: () => import('@/views/common/ForgetPassword.vue'),
    meta: { title: '忘记密码' }
  },
  {
    path: '/update-password',
    name: 'UpdatePassword',
    component: () => import('@/views/common/UpdatePassword.vue'),
    meta: { title: '修改密码', requireAuth: true }
  },
  {
      path: '/admin',
      name: 'AdminLayout',
      component: () => import('@/components/layout/AdminLayout.vue'),
      redirect: '/admin/dashboard',
      children: [
        {
          path: 'dashboard',
          name: 'AdminDashboard',
          component: () => import('@/views/admin/Dashboard.vue'),
          meta: { title: '数据大屏' }
        },
        {
          path: 'user-management',
          name: 'UserManagement',
          component: () => import('@/views/admin/UserManagement.vue'),
          meta: { title: '用户管理' }
        },
        {
          path: 'role-permission',
          name: 'RolePermission',
          component: () => import('@/views/admin/RolePermission.vue'),
          meta: { title: '角色权限' }
        },
        {
          path: 'student-teacher',
          name: 'StudentTeacher',
          component: () => import('@/views/admin/StudentTeacher.vue'),
          meta: { title: '学生导师分配' }
        },
        {
          path: 'system-settings',
          name: 'SystemSettings',
          component: () => import('@/views/admin/SystemSettings.vue'),
          meta: { title: '系统设置' }
        }
      ]
    },
    {
      path: '/student',
      name: 'StudentLayout',
      component: () => import('@/components/layout/StudentLayout.vue'),
      redirect: '/student/dashboard',
      children: [
        {
          path: 'dashboard',
          name: 'StudentDashboard',
          component: () => import('@/views/student/Dashboard.vue'),
          meta: { title: '学生中心' }
        },
        {
          path: 'job-list',
          name: 'JobList',
          component: () => import('@/views/student/JobList.vue'),
          meta: { title: '岗位列表' }
        },
        {
          path: 'company-list',
          name: 'CompanyList',
          component: () => import('@/views/student/CompanyList.vue'),
          meta: { title: '企业列表' }
        },
        {
          path: 'job-application',
          name: 'JobApplication',
          component: () => import('@/views/student/JobApplication.vue'),
          meta: { title: '我的求职' }
        },
        {
          path: 'internship-progress',
          name: 'InternshipProgress',
          component: () => import('@/views/student/InternshipProgress.vue'),
          meta: { title: '实习进度' }
        },
        {
          path: 'weekly-report',
          name: 'WeeklyReport',
          component: () => import('@/views/student/WeeklyReport.vue'),
          meta: { title: '周报管理' }
        },
        {
          path: 'evaluation',
          name: 'StudentEvaluation',
          component: () => import('@/views/student/Evaluation.vue'),
          meta: { title: '我的评价' }
        },
        {
          path: 'recruitment-news',
          name: 'RecruitmentNews',
          component: () => import('@/views/student/RecruitmentNews.vue'),
          meta: { title: '招聘推荐' }
        }
      ]
    },
    {
      path: '/company',
      name: 'CompanyLayout',
      component: () => import('@/components/layout/CompanyLayout.vue'),
      redirect: '/company/dashboard',
      children: [
        {
          path: 'dashboard',
          name: 'CompanyDashboard',
          component: () => import('@/views/company/Dashboard.vue'),
          meta: { title: '企业中心' }
        },
        {
          path: 'company-info',
          name: 'CompanyInfo',
          component: () => import('@/views/company/CompanyInfo.vue'),
          meta: { title: '企业信息' }
        },
        {
          path: 'job-management',
          name: 'JobManagement',
          component: () => import('@/views/company/JobManagement.vue'),
          meta: { title: '岗位管理' }
        },
        {
          path: 'applications',
          name: 'CompanyApplications',
          component: () => import('@/views/company/Applications.vue'),
          meta: { title: '求职管理' }
        },
        {
          path: 'interns',
          name: 'CompanyInterns',
          component: () => import('@/views/company/Interns.vue'),
          meta: { title: '实习生管理' }
        },
        {
          path: 'weekly-reports',
          name: 'CompanyWeeklyReports',
          component: () => import('@/views/company/WeeklyReports.vue'),
          meta: { title: '周报查看' }
        },
        {
          path: 'student-evaluation',
          name: 'CompanyStudentEvaluation',
          component: () => import('@/views/company/StudentEvaluation.vue'),
          meta: { title: '学生评价' }
        }
      ]
    },
    {
      path: '/teacher',
      name: 'TeacherLayout',
      component: () => import('@/components/layout/TeacherLayout.vue'),
      redirect: '/teacher/dashboard',
      children: [
        {
          path: 'dashboard',
          name: 'TeacherDashboard',
          component: () => import('@/views/teacher/Dashboard.vue'),
          meta: { title: '导师中心' }
        },
        {
          path: 'my-students',
          name: 'MyStudents',
          component: () => import('@/views/teacher/MyStudents.vue'),
          meta: { title: '我的学生' }
        },
        {
          path: 'internship-plan',
          name: 'InternshipPlan',
          component: () => import('@/views/teacher/InternshipPlan.vue'),
          meta: { title: '实习计划' }
        },
        {
          path: 'student-evaluation',
          name: 'TeacherStudentEvaluation',
          component: () => import('@/views/teacher/StudentEvaluation.vue'),
          meta: { title: '学生评价' }
        },
        {
          path: 'job-list',
          name: 'TeacherJobList',
          component: () => import('@/views/teacher/JobList.vue'),
          meta: { title: '岗位信息' }
        },
        {
          path: 'recruitment-news',
          name: 'TeacherRecruitmentNews',
          component: () => import('@/views/teacher/RecruitmentNews.vue'),
          meta: { title: '招聘推荐管理' }
        },
        {
          path: 'student-applications',
          name: 'StudentApplications',
          component: () => import('@/views/teacher/StudentApplications.vue'),
          meta: { title: '学生求职信息' }
        }
      ]
    }
]

// 私有路由（按角色划分）
const privateRoutes = {
  ADMIN: [
    {
      path: '/admin',
      name: 'AdminLayout',
      component: () => import('@/components/layout/AdminLayout.vue'),
      redirect: '/admin/dashboard',
      children: [
        {
          path: 'dashboard',
          name: 'AdminDashboard',
          component: () => import('@/views/admin/Dashboard.vue'),
          meta: { title: '数据大屏' }
        },
        {
          path: 'user-management',
          name: 'UserManagement',
          component: () => import('@/views/admin/UserManagement.vue'),
          meta: { title: '用户管理' }
        },
        {
          path: 'role-permission',
          name: 'RolePermission',
          component: () => import('@/views/admin/RolePermission.vue'),
          meta: { title: '角色权限' }
        },
        {
          path: 'student-teacher',
          name: 'StudentTeacher',
          component: () => import('@/views/admin/StudentTeacher.vue'),
          meta: { title: '学生导师分配' }
        },
        {
          path: 'system-settings',
          name: 'SystemSettings',
          component: () => import('@/views/admin/SystemSettings.vue'),
          meta: { title: '系统设置' }
        }
      ]
    }
  ],
  STUDENT: [
    {
      path: '/student',
      name: 'StudentLayout',
      component: () => import('@/components/layout/StudentLayout.vue'),
      redirect: '/student/dashboard',
      children: [
        {
          path: 'dashboard',
          name: 'StudentDashboard',
          component: () => import('@/views/student/Dashboard.vue'),
          meta: { title: '学生中心' }
        },
        {
          path: 'job-list',
          name: 'JobList',
          component: () => import('@/views/student/JobList.vue'),
          meta: { title: '岗位列表' }
        },
        {
          path: 'company-list',
          name: 'CompanyList',
          component: () => import('@/views/student/CompanyList.vue'),
          meta: { title: '企业列表' }
        },
        {
          path: 'job-application',
          name: 'JobApplication',
          component: () => import('@/views/student/JobApplication.vue'),
          meta: { title: '我的求职' }
        },
        {
          path: 'internship-progress',
          name: 'InternshipProgress',
          component: () => import('@/views/student/InternshipProgress.vue'),
          meta: { title: '实习进度' }
        },
        {
          path: 'weekly-report',
          name: 'WeeklyReport',
          component: () => import('@/views/student/WeeklyReport.vue'),
          meta: { title: '周报管理' }
        },
        {
          path: 'evaluation',
          name: 'StudentEvaluation',
          component: () => import('@/views/student/Evaluation.vue'),
          meta: { title: '我的评价' }
        },
        {
          path: 'recruitment-news',
          name: 'RecruitmentNews',
          component: () => import('@/views/student/RecruitmentNews.vue'),
          meta: { title: '招聘推荐' }
        }
      ]
    }
  ],
  TEACHER: [
    {
      path: '/teacher',
      name: 'TeacherLayout',
      component: () => import('@/components/layout/TeacherLayout.vue'),
      redirect: '/teacher/dashboard',
      children: [
        {
          path: 'dashboard',
          name: 'TeacherDashboard',
          component: () => import('@/views/teacher/Dashboard.vue'),
          meta: { title: '导师中心' }
        },
        {
          path: 'my-students',
          name: 'MyStudents',
          component: () => import('@/views/teacher/MyStudents.vue'),
          meta: { title: '我的学生' }
        },
        {
          path: 'internship-plan',
          name: 'InternshipPlan',
          component: () => import('@/views/teacher/InternshipPlan.vue'),
          meta: { title: '实习计划' }
        },
        {
          path: 'student-evaluation',
          name: 'TeacherStudentEvaluation',
          component: () => import('@/views/teacher/StudentEvaluation.vue'),
          meta: { title: '学生评价' }
        },
        {
          path: 'job-list',
          name: 'TeacherJobList',
          component: () => import('@/views/teacher/JobList.vue'),
          meta: { title: '岗位信息' }
        },
        {
          path: 'recruitment-news',
          name: 'TeacherRecruitmentNews',
          component: () => import('@/views/teacher/RecruitmentNews.vue'),
          meta: { title: '招聘推荐管理' }
        },
        {
          path: 'student-applications',
          name: 'StudentApplications',
          component: () => import('@/views/teacher/StudentApplications.vue'),
          meta: { title: '学生求职信息' }
        }
      ]
    }
  ],
  COMPANY_MANAGER: [
    {
      path: '/company',
      name: 'CompanyLayout',
      component: () => import('@/components/layout/CompanyLayout.vue'),
      redirect: '/company/dashboard',
      children: [
        {
          path: 'dashboard',
          name: 'CompanyDashboard',
          component: () => import('@/views/company/Dashboard.vue'),
          meta: { title: '企业中心' }
        },
        {
          path: 'company-info',
          name: 'CompanyInfo',
          component: () => import('@/views/company/CompanyInfo.vue'),
          meta: { title: '企业信息' }
        },
        {
          path: 'job-management',
          name: 'JobManagement',
          component: () => import('@/views/company/JobManagement.vue'),
          meta: { title: '岗位管理' }
        },
        {
          path: 'applications',
          name: 'CompanyApplications',
          component: () => import('@/views/company/Applications.vue'),
          meta: { title: '求职管理' }
        },
        {
          path: 'interns',
          name: 'CompanyInterns',
          component: () => import('@/views/company/Interns.vue'),
          meta: { title: '实习生管理' }
        },
        {
          path: 'weekly-reports',
          name: 'CompanyWeeklyReports',
          component: () => import('@/views/company/WeeklyReports.vue'),
          meta: { title: '周报查看' }
        },
        {
          path: 'student-evaluation',
          name: 'CompanyStudentEvaluation',
          component: () => import('@/views/company/StudentEvaluation.vue'),
          meta: { title: '学生评价' }
        }
      ]
    }
  ]
}

const router = createRouter({
  history: createWebHistory(),
  routes: publicRoutes
})



export default router
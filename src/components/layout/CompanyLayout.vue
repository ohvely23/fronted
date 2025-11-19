<template>
  <div class="company-layout">
    <header class="layout-header">
      <div class="header-content">
        <h1>实习生管理系统 - 企业端</h1>
        <div class="user-info">
          <span>欢迎，{{ userStore.userInfo?.username }}</span>
          <el-button @click="handleLogout" type="text">退出登录</el-button>
        </div>
      </div>
    </header>
    
    <div class="layout-body">
      <aside class="sidebar">
        <el-menu
          :default-active="$route.path"
          router
          class="sidebar-menu"
        >
          <el-menu-item index="/company/dashboard">
            <el-icon><House /></el-icon>
            <span>企业中心</span>
          </el-menu-item>
          <el-menu-item index="/company/company-info">
            <el-icon><OfficeBuilding /></el-icon>
            <span>企业信息</span>
          </el-menu-item>
          <el-menu-item index="/company/job-management">
            <el-icon><Briefcase /></el-icon>
            <span>岗位管理</span>
          </el-menu-item>
          <el-menu-item index="/company/applications">
            <el-icon><Document /></el-icon>
            <span>求职管理</span>
          </el-menu-item>
        </el-menu>
      </aside>
      
      <main class="main-content">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store/user'
import { House, OfficeBuilding, Briefcase, Document } from '@element-plus/icons-vue'

const router = useRouter()
const userStore = useUserStore()

const handleLogout = () => {
  userStore.logout()
  router.push('/login')
}
</script>

<style scoped>
.company-layout {
  height: 100vh;
  display: flex;
  flex-direction: column;
}

.layout-header {
  background-color: #409eff;
  color: white;
  padding: 0 20px;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 60px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.layout-body {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.sidebar {
  width: 240px;
  background-color: #f5f5f5;
  border-right: 1px solid #e4e7ed;
}

.sidebar-menu {
  border: none;
}

.main-content {
  flex: 1;
  padding: 20px;
  overflow: auto;
}
</style>
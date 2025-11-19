<template>
  <div class="admin-layout">
    <!-- 侧边栏 -->
    <el-aside width="200px" class="sidebar">
      <el-menu 
        default-active="1" 
        class="el-menu-vertical-demo"
        @select="handleMenuSelect"
      >
        <el-menu-item index="/admin/dashboard">
           数据大屏
        </el-menu-item>
        <el-menu-item index="/admin/user-management">
          用户管理
        </el-menu-item>
        <el-menu-item index="/admin/student-teacher">
         学生导师分配
        </el-menu-item>
        <el-menu-item index="/admin/system-settings">
           系统设置
        </el-menu-item>
      </el-menu>
    </el-aside>

    <!-- 主内容区 -->
    <el-container class="main-container">
      <!-- 顶部栏 -->
      <el-header class="header">
        <div class="user-info">
          <span>{{ userInfo?.name }}</span>
          <el-dropdown>
            <el-button type="text" class="avatar">
            
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="$router.push('/update-password')">修改密码</el-dropdown-item>
                <el-dropdown-item @click="handleLogout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <!-- 内容区 -->
      <el-main class="content">
        <router-view />
      </el-main>
    </el-container>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store'
import { ElMessage } from 'element-plus'
// import { Dashboard, User, Link, Setting, UserFilled } from '@element-plus/icons-vue'

const userStore = useUserStore()
const router = useRouter()
const userInfo = ref(userStore.userInfo)

// 菜单选择
const handleMenuSelect = (index) => {
  router.push(index)
}

// 退出登录
const handleLogout = async () => {
  try {
    await userStore.logout()
    router.push('/login')
    ElMessage.success('退出成功')
  } catch (error) {
    ElMessage.error('退出失败')
  }
}
</script>

<style scoped>
.admin-layout {
  display: flex;
  height: 100vh;
}

.sidebar {
  background-color: #0f172a;
  color: white;
}

.el-menu-vertical-demo {
  background-color: #0f172a;
  border-right: none;
}

.el-menu-item {
  color: #e2e8f0;
}

.el-menu-item.is-active {
  background-color: #1e40af;
  color: white;
}

.main-container {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.header {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  background-color: white;
  border-bottom: 1px solid #e2e8f0;
  padding: 0 20px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.avatar {
  padding: 0;
  width: 40px;
  height: 40px;
  border-radius: 50%;
}

.content {
  padding: 20px;
  background-color: #f8fafc;
  flex: 1;
  overflow: auto;
}
</style>
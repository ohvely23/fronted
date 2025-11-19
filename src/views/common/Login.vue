<template>
  <div class="login-container">
    <div class="login-box">
      <div class="login-title">实习生管理系统</div>
      <el-form ref="loginFormRef" :model="loginForm" :rules="rules" class="login-form">
        <el-form-item prop="username">
          <el-input 
            v-model="loginForm.username" 
            placeholder="请输入用户名" 
            prefix-icon="User"
            autocomplete="off"
          ></el-input>
        </el-form-item>
        <el-form-item prop="password">
          <el-input 
            v-model="loginForm.password" 
            type="password" 
            placeholder="请输入密码" 
            prefix-icon="Lock"
            autocomplete="off"
            show-password
          ></el-input>
        </el-form-item>
        <el-form-item class="login-actions">
          <el-button type="primary" class="login-btn" @click="handleLogin">登录</el-button>
          <el-link type="primary" @click="$router.push('/forget-password')" class="forgot-password">忘记密码?</el-link>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store'
import { ElMessage } from 'element-plus'

const router = useRouter()
const userStore = useUserStore()
const loginFormRef = ref(null)

const loginForm = reactive({
  username: '',
  password: ''
})

const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' }
  ]
}

const handleLogin = async () => {
  try {
    await loginFormRef.value.validate()
    const response = await userStore.login(loginForm)
    
    // 获取用户信息
    await userStore.getUserInfo()
    
    // 判断是否首次登录，若是则跳转到修改密码页面
    if (userStore.userInfo.firstLogin === 1) {
      ElMessage.warning('请修改初始密码')
      router.push('/update-password')
    } else {
      // 根据角色跳转到对应首页
      switch (userStore.roleCode) {
        case 'ADMIN':
          router.push('/admin/dashboard')
          break
        case 'STUDENT':
          router.push('/student/dashboard')
          break
        case 'TEACHER':
          router.push('/teacher/dashboard')
          break
        case 'COMPANY_MANAGER':
          router.push('/company/dashboard')
          break
      }
      ElMessage.success('登录成功')
    }
  } catch (error) {
    console.error('登录失败:', error)
    if (error.message) {
      ElMessage.error(error.message)
    }
  }
}
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background: #f5f7fa;
}

.login-box {
  width: 400px;
  padding: 30px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.login-title {
  text-align: center;
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 30px;
  color: #165DFF;
}

.login-form {
  margin-top: 20px;
}

.login-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.login-btn {
  width: 60%;
}

.forgot-password {
  cursor: pointer;
}
</style>
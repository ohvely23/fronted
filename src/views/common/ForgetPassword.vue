<template>
  <div class="forget-password-container">
    <div class="card">
      <div class="title">密码找回</div>
      
      <!-- 步骤条 -->
      <el-steps :active="activeStep" finish-status="success" class="steps">
        <el-step title="验证身份" />
        <el-step title="验证验证码" />
        <el-step title="重置密码" />
      </el-steps>

      <!-- 步骤内容 -->
      <el-form 
        :model="form" 
        :rules="rules" 
        ref="formRef" 
        label-width="80px" 
        class="form-container"
      >
        <!-- 步骤1：输入账号/邮箱 -->
        <template v-if="activeStep === 0">
          <el-form-item label="账号/邮箱" prop="account">
            <el-input 
              v-model="form.account" 
              placeholder="请输入注册的账号或邮箱" 
              clearable
            />
          </el-form-item>
          <el-form-item>
            <el-button 
              type="primary" 
              class="full-width" 
              @click="handleStep1"
            >
              发送验证码
            </el-button>
          </el-form-item>
        </template>

        <!-- 步骤2：输入验证码 -->
        <template v-if="activeStep === 1">
          <el-form-item label="验证码" prop="code">
            <el-row :gutter="10">
              <el-col :span="16">
                <el-input 
                  v-model="form.code" 
                  placeholder="请输入收到的验证码" 
                  clearable
                />
              </el-col>
              <el-col :span="8">
                <el-button 
                  :disabled="countdown > 0" 
                  class="full-width"
                  @click="sendCodeAgain"
                >
                  {{ countdown > 0 ? `${countdown}s后重发` : '重新发送' }}
                </el-button>
              </el-col>
            </el-row>
          </el-form-item>
          <el-form-item>
            <el-button 
              type="primary" 
              class="full-width" 
              @click="handleStep2"
            >
              验证并下一步
            </el-button>
          </el-form-item>
        </template>

        <!-- 步骤3：设置新密码 -->
        <template v-if="activeStep === 2">
          <el-form-item label="新密码" prop="newPassword">
            <el-input 
              v-model="form.newPassword" 
              type="password" 
              placeholder="请输入新密码（至少8位，包含数字和字母）" 
              show-password
            />
          </el-form-item>
          <el-form-item label="确认密码" prop="confirmPassword">
            <el-input 
              v-model="form.confirmPassword" 
              type="password" 
              placeholder="请再次输入新密码" 
              show-password
            />
          </el-form-item>
          <el-form-item>
            <el-button 
              type="primary" 
              class="full-width" 
              @click="handleStep3"
            >
              确认重置
            </el-button>
          </el-form-item>
        </template>
      </el-form>

      <!-- 返回登录链接 -->
      <div class="back-to-login">
        <router-link to="/login">返回登录</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onUnmounted } from 'vue'
import { ElMessage, ElNotification } from 'element-plus'
import { useRouter } from 'vue-router'
import { sendResetCode, verifyResetCode, resetPassword } from '@/api/common/auth'

// 路由实例
const router = useRouter()

// 步骤控制
const activeStep = ref(0) // 0:验证身份 1:验证验证码 2:重置密码
const countdown = ref(0) // 验证码倒计时
let timer = null

// 表单数据
const form = reactive({
  account: '', // 账号/邮箱
  code: '', // 验证码
  newPassword: '', // 新密码
  confirmPassword: '' // 确认密码
})

// 表单引用
const formRef = ref(null)

// 表单验证规则
const rules = {
  account: [
    { required: true, message: '请输入账号或邮箱', trigger: 'blur' },
    { 
      validator: (rule, value, callback) => {
        // 简单验证：允许用户名（字母数字）或邮箱格式
        const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
        const isUsername = /^[a-zA-Z0-9_]{4,16}$/.test(value)
        if (isEmail || isUsername) {
          callback()
        } else {
          callback(new Error('请输入正确的账号或邮箱格式'))
        }
      },
      trigger: 'blur'
    }
  ],
  code: [
    { required: true, message: '请输入验证码', trigger: 'blur' },
    { min: 6, max: 6, message: '验证码长度为6位', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { 
      pattern: /^(?=.*[A-Za-z])(?=.*\d).{8,}$/, 
      message: '密码至少8位，包含字母和数字', 
      trigger: 'blur' 
    }
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    { 
      validator: (rule, value, callback) => {
        if (value !== form.newPassword) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

// 步骤1：发送验证码
const handleStep1 = async () => {
  await formRef.value.validateField('account')
  try {
    // 调用发送验证码接口
    await sendResetCode(form.account)
    ElMessage.success('验证码已发送，请注意查收')
    activeStep.value = 1 // 进入步骤2
    startCountdown() // 开始倒计时
  } catch (error) {
    ElMessage.error(error.response?.data?.msg || '发送验证码失败')
  }
}

// 重新发送验证码
const sendCodeAgain = async () => {
  try {
    await sendResetCode(form.account)
    ElMessage.success('验证码已重新发送')
    startCountdown()
  } catch (error) {
    ElMessage.error('发送失败，请稍后重试')
  }
}

// 开始倒计时（60秒）
const startCountdown = () => {
  countdown.value = 60
  timer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) {
      clearInterval(timer)
    }
  }, 1000)
}

// 步骤2：验证验证码
const handleStep2 = async () => {
  await formRef.value.validateField('code')
  try {
    // 调用验证验证码接口
    await verifyResetCode({
      account: form.account,
      code: form.code
    })
    ElMessage.success('验证码验证通过')
    activeStep.value = 2 // 进入步骤3
  } catch (error) {
    ElMessage.error(error.response?.data?.msg || '验证码错误或已过期')
  }
}

// 步骤3：重置密码
const handleStep3 = async () => {
  await formRef.value.validate()
  try {
    // 调用重置密码接口
    await resetPassword({
      account: form.account,
      code: form.code,
      newPassword: form.newPassword
    })
    ElNotification({
      title: '成功',
      message: '密码重置成功，请使用新密码登录',
      type: 'success',
      duration: 3000
    })
    // 跳转登录页
    router.push('/login')
  } catch (error) {
    ElMessage.error(error.response?.data?.msg || '密码重置失败')
  }
}

// 清理定时器
onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>

<style scoped>
.forget-password-container {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f5f7fa;
  padding: 20px;
}

.card {
  width: 100%;
  max-width: 500px;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  padding: 30px;
}

.title {
  text-align: center;
  font-size: 20px;
  font-weight: bold;
  margin-bottom: 20px;
  color: #333;
}

.steps {
  margin-bottom: 30px;
}

.form-container {
  margin-top: 20px;
}

.full-width {
  width: 100%;
}

.back-to-login {
  text-align: center;
  margin-top: 20px;
  font-size: 14px;
}

.back-to-login a {
  color: #409eff;
  text-decoration: none;
}

.back-to-login a:hover {
  text-decoration: underline;
}
</style>
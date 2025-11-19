<template>
  <div class="system-settings-container">
    <div class="page-header">
      <h2>系统设置</h2>
    </div>

    <el-card>
      <el-tabs v-model="activeTab" type="card">
        <!-- 基础配置 -->
        <el-tab-pane label="基础配置" name="basic">
          <el-form 
            :model="basicForm" 
            :rules="basicRules" 
            ref="basicFormRef" 
            label-width="180px" 
            class="setting-form"
            :disabled="basicLoading"
          >
            <el-form-item label="系统名称" prop="systemName">
              <el-input v-model="basicForm.systemName" placeholder="请输入系统名称" />
            </el-form-item>
            <el-form-item label="文件上传大小限制(MB)" prop="maxFileSize">
              <el-input v-model.number="basicForm.maxFileSize" placeholder="如：10表示最大10MB" />
              <div class="form-hint">设置为0表示不限制</div>
            </el-form-item>
            <el-form-item label="默认密码" prop="defaultPassword">
              <el-input v-model="basicForm.defaultPassword" placeholder="新用户创建时的初始密码" />
              <div class="form-hint">建议设置为123456，强制用户首次登录修改</div>
            </el-form-item>
            <el-form-item label="会话超时时间(分钟)" prop="sessionTimeout">
              <el-input v-model.number="basicForm.sessionTimeout" placeholder="如：30表示30分钟无操作自动登出" />
            </el-form-item>
            <el-form-item>
              <el-button 
                type="primary" 
                @click="handleSaveBasicSettings"
                :loading="basicLoading"
              >
                保存配置
              </el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <!-- 邮件配置 -->
        <el-tab-pane label="邮件配置" name="email">
          <el-form 
            :model="emailForm" 
            :rules="emailRules" 
            ref="emailFormRef" 
            label-width="180px" 
            class="setting-form"
            :disabled="emailLoading"
          >
            <el-form-item label="SMTP服务器地址" prop="smtpHost">
              <el-input v-model="emailForm.smtpHost" placeholder="如：smtp.qq.com" />
            </el-form-item>
            <el-form-item label="SMTP端口" prop="smtpPort">
              <el-input v-model.number="emailForm.smtpPort" placeholder="如：465" />
            </el-form-item>
            <el-form-item label="发送邮箱账号" prop="emailAccount">
              <el-input v-model="emailForm.emailAccount" placeholder="如：xxx@qq.com" />
            </el-form-item>
            <el-form-item label="邮箱授权码" prop="emailPassword">
              <el-input v-model="emailForm.emailPassword" type="password" placeholder="SMTP授权码（非登录密码）" />
            </el-form-item>
            <el-form-item label="发送者名称" prop="senderName">
              <el-input v-model="emailForm.senderName" placeholder="如：实习生管理系统" />
            </el-form-item>
            <el-form-item>
              <el-button 
                type="primary" 
                @click="testEmail"
                :loading="testEmailLoading"
              >
                测试连接
              </el-button>
              <!-- 按钮事件修改：绑定重命名后的函数 -->
              <el-button 
                type="success" 
                @click="handleSaveEmailSettings"
                :loading="emailLoading"
              >
                保存配置
              </el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <!-- 日志设置 -->
        <el-tab-pane label="日志设置" name="log">
          <el-form 
            :model="logForm" 
            :rules="logRules" 
            ref="logFormRef" 
            label-width="180px" 
            class="setting-form"
            :disabled="logLoading"
          >
            <el-form-item label="日志保留天数" prop="logRetentionDays">
              <el-input v-model.number="logForm.logRetentionDays" placeholder="如：30表示保留30天内的日志" />
              <div class="form-hint">设置为0表示永久保留</div>
            </el-form-item>
            <el-form-item label="日志级别" prop="logLevel">
              <el-select v-model="logForm.logLevel">
                <el-option label="ERROR" value="ERROR" />
                <el-option label="WARN" value="WARN" />
                <el-option label="INFO" value="INFO" />
                <el-option label="DEBUG" value="DEBUG" />
              </el-select>
              <div class="form-hint">级别越低记录越详细（DEBUG > INFO > WARN > ERROR）</div>
            </el-form-item>
            <el-form-item>
              <!-- 按钮事件修改：绑定重命名后的函数 -->
              <el-button 
                type="primary" 
                @click="handleSaveLogSettings"
                :loading="logLoading"
              >
                保存配置
              </el-button>
              <el-button 
                type="danger" 
                @click="clearLogs"
                :loading="clearLogLoading"
              >
                清空历史日志
              </el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElConfirm } from 'element-plus'
// API导入保持不变（包含saveEmailSettings和saveLogSettings）
import { 
  getBasicSettings, saveBasicSettings, 
  getEmailSettings, saveEmailSettings, testEmailConnection,
  getLogSettings, saveLogSettings, clearSystemLogs
} from '@/api/admin/admin'

// 激活的标签页
const activeTab = ref('basic')

// 加载状态管理
const basicLoading = ref(false)
const emailLoading = ref(false)
const testEmailLoading = ref(false)
const logLoading = ref(false)
const clearLogLoading = ref(false)

// 基础配置表单
const basicForm = reactive({
  systemName: '',
  maxFileSize: 10,
  defaultPassword: '123456',
  sessionTimeout: 30
})
const basicFormRef = ref(null)
const basicRules = {
  systemName: [{ required: true, message: '请输入系统名称', trigger: 'blur' }],
  maxFileSize: [{ required: true, type: 'number', min: 0, message: '请输入大于等于0的数字', trigger: 'blur' }],
  defaultPassword: [{ required: true, message: '请输入默认密码', trigger: 'blur' }],
  sessionTimeout: [{ required: true, type: 'number', min: 5, message: '请输入大于等于5的数字', trigger: 'blur' }]
}

// 邮件配置表单
const emailForm = reactive({
  smtpHost: '',
  smtpPort: 465,
  emailAccount: '',
  emailPassword: '',
  senderName: ''
})
const emailFormRef = ref(null)
const emailRules = {
  smtpHost: [{ required: true, message: '请输入SMTP服务器地址', trigger: 'blur' }],
  smtpPort: [
    { required: true, type: 'number', message: '请输入SMTP端口', trigger: 'blur' },
    { type: 'number', min: 1, max: 65535, message: '端口号必须在1-65535之间', trigger: 'blur' }
  ],
  emailAccount: [
    { required: true, message: '请输入发送邮箱账号', trigger: 'blur' },
    { type: 'email', message: '请输入有效的邮箱地址', trigger: 'blur' }
  ],
  emailPassword: [{ required: true, message: '请输入邮箱授权码', trigger: 'blur' }],
  senderName: [{ required: true, message: '请输入发送者名称', trigger: 'blur' }]
}

// 日志配置表单
const logForm = reactive({
  logRetentionDays: 30,
  logLevel: 'INFO'
})
const logFormRef = ref(null)
const logRules = {
  logRetentionDays: [{ required: true, type: 'number', min: 0, message: '请输入大于等于0的数字', trigger: 'blur' }],
  logLevel: [{ required: true, message: '请选择日志级别', trigger: 'change' }]
}

// 加载基础配置
const loadBasicSettings = async () => {
  try {
    const res = await getBasicSettings()
    Object.assign(basicForm, res.data)
  } catch (error) {
    ElMessage.error('加载基础配置失败：' + (error.response?.data?.msg || error.message))
  }
}

// 加载邮件配置
const loadEmailSettings = async () => {
  try {
    const res = await getEmailSettings()
    Object.assign(emailForm, res.data)
  } catch (error) {
    ElMessage.error('加载邮件配置失败：' + (error.response?.data?.msg || error.message))
  }
}

// 加载日志配置
const loadLogSettings = async () => {
  try {
    const res = await getLogSettings()
    Object.assign(logForm, res.data)
  } catch (error) {
    ElMessage.error('加载日志配置失败：' + (error.response?.data?.msg || error.message))
  }
}

// 保存基础配置
const handleSaveBasicSettings = async () => {
  if (!basicFormRef.value) return
  try {
    basicLoading.value = true
    await basicFormRef.value.validate()
    await saveBasicSettings(basicForm)
    ElMessage.success('基础配置保存成功')
  } catch (error) {
    if (error.name !== 'ValidationError') {
      ElMessage.error(error.response?.data?.msg || '保存失败')
    }
  } finally {
    basicLoading.value = false
  }
}

// 保存邮件配置（核心修改：函数名重命名，避免与API冲突）
const handleSaveEmailSettings = async () => {
  if (!emailFormRef.value) return
  try {
    emailLoading.value = true
    await emailFormRef.value.validate()
    // 内部仍调用API的saveEmailSettings
    await saveEmailSettings(emailForm)
    ElMessage.success('邮件配置保存成功')
  } catch (error) {
    if (error.name !== 'ValidationError') {
      ElMessage.error(error.response?.data?.msg || '保存失败')
    }
  } finally {
    emailLoading.value = false
  }
}

// 测试邮件连接
const testEmail = async () => {
  if (!emailFormRef.value) return
  try {
    testEmailLoading.value = true
    await emailFormRef.value.validate()
    await testEmailConnection(emailForm)
    ElMessage.success('邮件服务器连接成功')
  } catch (error) {
    if (error.name !== 'ValidationError') {
      ElMessage.error(error.response?.data?.msg || '连接失败，请检查配置')
    }
  } finally {
    testEmailLoading.value = false
  }
}

// 保存日志配置（核心修改：函数名重命名，避免与API冲突）
const handleSaveLogSettings = async () => {
  if (!logFormRef.value) return
  try {
    logLoading.value = true
    await logFormRef.value.validate()
    // 内部仍调用API的saveLogSettings
    await saveLogSettings(logForm)
    ElMessage.success('日志配置保存成功')
  } catch (error) {
    if (error.name !== 'ValidationError') {
      ElMessage.error(error.response?.data?.msg || '保存失败')
    }
  } finally {
    logLoading.value = false
  }
}

// 清空历史日志
const clearLogs = () => {
  ElConfirm('确定要清空所有历史日志吗？此操作不可恢复', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      clearLogLoading.value = true
      await clearSystemLogs()
      ElMessage.success('日志清空成功')
    } catch (error) {
      ElMessage.error(error.response?.data?.msg || '清空失败')
    } finally {
      clearLogLoading.value = false
    }
  }).catch(() => {})
}

// 初始化：加载所有配置
onMounted(async () => {
  await Promise.all([
    loadBasicSettings(),
    loadEmailSettings(),
    loadLogSettings()
  ])
})
</script>

<style scoped>
.system-settings-container {
  padding: 20px;
  min-height: calc(100vh - 40px);
  box-sizing: border-box;
}

.page-header {
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #eee;
}

.setting-form {
  padding: 20px 0;
}

.el-form-item {
  margin-bottom: 25px;
}

.form-hint {
  font-size: 12px;
  color: #666;
  margin-top: 5px;
  line-height: 1.5;
}

.el-tabs {
  margin-top: 10px;
}

.el-tab-pane {
  padding-top: 20px;
}

.el-button + .el-button {
  margin-left: 10px;
}
</style>
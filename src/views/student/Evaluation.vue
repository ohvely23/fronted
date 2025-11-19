<template>
  <div class="evaluation-container">
    <div class="page-header">
      <h2>评价管理</h2>
    </div>

    <el-card>
      <el-tabs v-model="activeTab" type="card">
        <!-- 评价导师 -->
        <el-tab-pane label="评价我的导师" name="teacher">
          <div v-if="teacher" class="teacher-evaluation">
            <div class="teacher-info">
              <h3>导师信息</h3>
              <p><span class="label">姓名：</span>{{ teacher.name }}</p>
              <p><span class="label">职称：</span>{{ teacher.title }}</p>
              <p><span class="label">研究方向：</span>{{ teacher.researchField || '暂无' }}</p>
              <p><span class="label">联系方式：</span>{{ teacher.phone }}</p>
            </div>

            <el-divider content-position="left">请对您的导师进行评价（匿名）</el-divider>

            <el-form 
              ref="teacherEvalForm" 
              :model="teacherEvalForm" 
              :rules="teacherEvalRules" 
              label-width="120px"
              class="evaluation-form"
            >
              <el-form-item label="指导态度" prop="attitude">
                <el-rate 
                  v-model="teacherEvalForm.attitude" 
                  :max="5" 
                  :texts="['很差', '较差', '一般', '良好', '优秀']"
                  show-text
                />
              </el-form-item>
              
              <el-form-item label="指导效果" prop="effect">
                <el-rate 
                  v-model="teacherEvalForm.effect" 
                  :max="5" 
                  :texts="['很差', '较差', '一般', '良好', '优秀']"
                  show-text
                />
              </el-form-item>
              
              <el-form-item label="响应速度" prop="responseSpeed">
                <el-rate 
                  v-model="teacherEvalForm.responseSpeed" 
                  :max="5" 
                  :texts="['很慢', '较慢', '一般', '较快', '很快']"
                  show-text
                />
              </el-form-item>
              
              <el-form-item label="综合评价" prop="comment">
                <el-input 
                  v-model="teacherEvalForm.comment" 
                  type="textarea" 
                  :rows="5" 
                  placeholder="请输入您对导师的综合评价（20-500字）" 
                />
              </el-form-item>
              
              <el-form-item>
                <el-button 
                  type="primary" 
                  @click="handleSubmitTeacherEvaluation"
                  :loading="submittingTeacher"
                >
                  提交评价
                </el-button>
                <el-button 
                  v-if="hasTeacherEvaluation" 
                  type="info" 
                  @click="resetTeacherEvaluation"
                >
                  重新评价
                </el-button>
              </el-form-item>
            </el-form>
          </div>
          <div v-else class="no-data">
            暂无导师信息，请联系管理员分配导师
          </div>
        </el-tab-pane>

        <!-- 评价企业 -->
        <el-tab-pane label="评价实习企业" name="company">
          <div v-if="eligibleCompanies.length > 0">
            <el-select 
              v-model="selectedCompanyId" 
              placeholder="请选择要评价的企业"
              @change="handleCompanyChange"
              class="company-select"
            >
              <el-option 
                v-for="company in eligibleCompanies" 
                :key="company.id"
                :label="company.name"
                :value="company.id"
              />
            </el-select>

            <div v-if="selectedCompany" class="company-evaluation">
              <div class="company-info">
                <h3>企业信息</h3>
                <p><span class="label">企业名称：</span>{{ selectedCompany.name }}</p>
                <p><span class="label">实习岗位：</span>{{ selectedCompany.jobTitle }}</p>
                <p><span class="label">实习时间：</span>{{ selectedCompany.internshipPeriod }}</p>
              </div>

              <el-divider content-position="left">请对该企业进行评价</el-divider>

              <el-form 
                ref="companyEvalForm" 
                :model="companyEvalForm" 
                :rules="companyEvalRules" 
                label-width="120px"
                class="evaluation-form"
              >
                <el-form-item label="工作环境" prop="environment">
                  <el-rate 
                    v-model="companyEvalForm.environment" 
                    :max="5" 
                    :texts="['很差', '较差', '一般', '良好', '优秀']"
                    show-text
                  />
                </el-form-item>
                
                <el-form-item label="导师指导" prop="mentorGuidance">
                  <el-rate 
                    v-model="companyEvalForm.mentorGuidance" 
                    :max="5" 
                    :texts="['很差', '较差', '一般', '良好', '优秀']"
                    show-text
                  />
                </el-form-item>
                
                <el-form-item label="工作内容" prop="workContent">
                  <el-rate 
                    v-model="companyEvalForm.workContent" 
                    :max="5" 
                    :texts="['无意义', '意义不大', '一般', '较有意义', '很有意义']"
                    show-text
                  />
                </el-form-item>
                
                <el-form-item label="综合评分" prop="overallRating">
                  <el-rate 
                    v-model="companyEvalForm.overallRating" 
                    :max="5" 
                    :texts="['很差', '较差', '一般', '良好', '优秀']"
                    show-text
                  />
                </el-form-item>
                
                <el-form-item label="综合评价" prop="comment">
                  <el-input 
                    v-model="companyEvalForm.comment" 
                    type="textarea" 
                    :rows="5" 
                    placeholder="请输入您对企业的综合评价（20-500字）" 
                  />
                </el-form-item>
                
                <el-form-item>
                  <el-button 
                    type="primary" 
                    @click="handleSubmitCompanyEvaluation"
                    :loading="submittingCompany"
                  >
                    {{ hasCompanyEvaluation ? '更新评价' : '提交评价' }}
                  </el-button>
                </el-form-item>
              </el-form>
            </div>
          </div>
          <div v-else class="no-data">
            暂无符合评价条件的企业（需完成至少一次实习）
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { getMyTeacher, submitTeacherEvaluation, getMyTeacherEvaluation } from '@/api/student/teacher'
import { 
  getEligibleCompanies, 
  getCompanyEvaluation, 
  submitCompanyEvaluation 
} from '@/api/student/company'

// 标签页状态
const activeTab = ref('teacher')

// 导师评价相关
const teacher = ref(null)
const hasTeacherEvaluation = ref(false)
const submittingTeacher = ref(false)
const teacherEvalForm = reactive({
  attitude: 3,         // 指导态度
  effect: 3,           // 指导效果
  responseSpeed: 3,    // 响应速度
  comment: ''          // 综合评价
})

// 导师评价规则
const teacherEvalRules = {
  attitude: [{ required: true, message: '请评分', trigger: 'change' }],
  effect: [{ required: true, message: '请评分', trigger: 'change' }],
  responseSpeed: [{ required: true, message: '请评分', trigger: 'change' }],
  comment: [
    { required: true, message: '请输入评价内容', trigger: 'blur' },
    { min: 20, max: 500, message: '评价内容长度在20-500个字符之间', trigger: 'blur' }
  ]
}

// 企业评价相关
const eligibleCompanies = ref([])
const selectedCompanyId = ref('')
const selectedCompany = ref(null)
const hasCompanyEvaluation = ref(false)
const submittingCompany = ref(false)
const companyEvalForm = reactive({
  companyId: '',
  environment: 3,         // 工作环境
  mentorGuidance: 3,      // 导师指导
  workContent: 3,         // 工作内容
  overallRating: 3,       // 综合评分
  comment: ''             // 综合评价
})

// 企业评价规则
const companyEvalRules = {
  environment: [{ required: true, message: '请评分', trigger: 'change' }],
  mentorGuidance: [{ required: true, message: '请评分', trigger: 'change' }],
  workContent: [{ required: true, message: '请评分', trigger: 'change' }],
  overallRating: [{ required: true, message: '请评分', trigger: 'change' }],
  comment: [
    { required: true, message: '请输入评价内容', trigger: 'blur' },
    { min: 20, max: 500, message: '评价内容长度在20-500个字符之间', trigger: 'blur' }
  ]
}

// 表单引用
const teacherEvalFormRef = ref()
const companyEvalFormRef = ref()

// 获取我的导师
const loadMyTeacher = async () => {
  try {
    const res = await getMyTeacher()
    teacher.value = res.data
    // 检查是否已有评价
    await loadTeacherEvaluation()
  } catch (error) {
    console.error('获取导师信息失败:', error)
  }
}

// 获取导师评价
const loadTeacherEvaluation = async () => {
  try {
    const res = await getMyTeacherEvaluation()
    if (res.data) {
      teacherEvalForm.attitude = res.data.attitude
      teacherEvalForm.effect = res.data.effect
      teacherEvalForm.responseSpeed = res.data.responseSpeed
      teacherEvalForm.comment = res.data.comment
      hasTeacherEvaluation.value = true
    }
  } catch (error) {
    console.error('获取导师评价失败:', error)
  }
}

// 获取可评价的企业
const loadEligibleCompanies = async () => {
  try {
    const res = await getEligibleCompanies()
    eligibleCompanies.value = res.data
  } catch (error) {
    console.error('获取可评价企业失败:', error)
  }
}

// 选择企业变化
const handleCompanyChange = async (companyId) => {
  if (!companyId) {
    selectedCompany.value = null
    return
  }
  
  // 查找选中的企业信息
  selectedCompany.value = eligibleCompanies.value.find(c => c.id === companyId)
  companyEvalForm.companyId = companyId
  
  // 检查是否已有评价
  try {
    const res = await getCompanyEvaluation(companyId)
    if (res.data) {
      companyEvalForm.environment = res.data.environment
      companyEvalForm.mentorGuidance = res.data.mentorGuidance
      companyEvalForm.workContent = res.data.workContent
      companyEvalForm.overallRating = res.data.overallRating
      companyEvalForm.comment = res.data.comment
      hasCompanyEvaluation.value = true
    } else {
      // 重置表单
      companyEvalForm.environment = 3
      companyEvalForm.mentorGuidance = 3
      companyEvalForm.workContent = 3
      companyEvalForm.overallRating = 3
      companyEvalForm.comment = ''
      hasCompanyEvaluation.value = false
    }
  } catch (error) {
    console.error('获取企业评价失败:', error)
    hasCompanyEvaluation.value = false
  }
}

// 提交导师评价（已重命名避免冲突）
const handleSubmitTeacherEvaluation = async () => {
  try {
    if (teacherEvalFormRef.value) {
      await teacherEvalFormRef.value.validate()
    }
    
    submittingTeacher.value = true
    const params = {
      teacherId: teacher.value.id,
      ...teacherEvalForm
    }
    
    await submitTeacherEvaluation(params)
    hasTeacherEvaluation.value = true
    ElMessage.success('评价提交成功')
  } catch (error) {
    console.error('提交导师评价失败:', error)
    ElMessage.error('提交评价失败，请重试')
  } finally {
    submittingTeacher.value = false
  }
}

// 重置导师评价
const resetTeacherEvaluation = () => {
  teacherEvalForm.attitude = 3
  teacherEvalForm.effect = 3
  teacherEvalForm.responseSpeed = 3
  teacherEvalForm.comment = ''
  if (teacherEvalFormRef.value) {
    teacherEvalFormRef.value.clearValidate()
  }
}

// 提交企业评价（已重命名避免冲突）
const handleSubmitCompanyEvaluation = async () => {
  try {
    if (companyEvalFormRef.value) {
      await companyEvalFormRef.value.validate()
    }
    
    submittingCompany.value = true
    const params = {
      companyId: companyEvalForm.companyId,
      ...companyEvalForm
    }
    
    await submitCompanyEvaluation(params)
    hasCompanyEvaluation.value = true
    ElMessage.success(hasCompanyEvaluation.value ? '评价更新成功' : '评价提交成功')
  } catch (error) {
    console.error('提交企业评价失败:', error)
    ElMessage.error('提交评价失败，请重试')
  } finally {
    submittingCompany.value = false
  }
}

// 页面加载时获取数据
onMounted(() => {
  loadMyTeacher()
  loadEligibleCompanies()
})
</script>

<style scoped>
.evaluation-container {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.teacher-info, .company-info {
  padding: 15px;
  background-color: #f5f7fa;
  border-radius: 4px;
  margin-bottom: 20px;
}

.teacher-info h3, .company-info h3 {
  margin-bottom: 15px;
  color: #1890ff;
}

.label {
  font-weight: bold;
  display: inline-block;
  width: 100px;
}

.evaluation-form {
  margin-top: 20px;
  max-width: 800px;
}

.company-select {
  width: 300px;
  margin-bottom: 20px;
}

.no-data {
  text-align: center;
  padding: 50px 0;
  color: #666;
}
</style>
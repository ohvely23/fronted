<template>
  <div class="student-evaluation">
    <h2>实习生评价</h2>
    <el-card>
      <el-form 
        ref="evaluationFormRef" 
        :model="evaluationForm" 
        :rules="evaluationRules" 
        label-width="120px"
        class="evaluation-form"
      >
        <el-form-item label="实习生姓名" prop="studentName">
          <el-input v-model="evaluationForm.studentName" disabled />
        </el-form-item>
        
        <el-form-item label="岗位名称" prop="jobTitle">
          <el-input v-model="evaluationForm.jobTitle" disabled />
        </el-form-item>
        
        <el-form-item label="实习时间" prop="internshipPeriod">
          <el-input v-model="evaluationForm.internshipPeriod" disabled />
        </el-form-item>
        
        <el-form-item label="工作表现评分" prop="performanceScore">
          <el-rate 
            v-model="evaluationForm.performanceScore" 
            :max="5" 
            :allow-half="true" 
            :texts="['很差', '较差', '一般', '良好', '优秀']"
            show-text
          />
        </el-form-item>
        
        <el-form-item label="工作态度评分" prop="attitudeScore">
          <el-rate 
            v-model="evaluationForm.attitudeScore" 
            :max="5" 
            :allow-half="true" 
            :texts="['很差', '较差', '一般', '良好', '优秀']"
            show-text
          />
        </el-form-item>
        
        <el-form-item label="学习能力评分" prop="learningAbilityScore">
          <el-rate 
            v-model="evaluationForm.learningAbilityScore" 
            :max="5" 
            :allow-half="true" 
            :texts="['很差', '较差', '一般', '良好', '优秀']"
            show-text
          />
        </el-form-item>
        
        <el-form-item label="团队合作评分" prop="teamworkScore">
          <el-rate 
            v-model="evaluationForm.teamworkScore" 
            :max="5" 
            :allow-half="true" 
            :texts="['很差', '较差', '一般', '良好', '优秀']"
            show-text
          />
        </el-form-item>
        
        <el-form-item label="综合评价" prop="comment">
          <el-input 
            v-model="evaluationForm.comment" 
            type="textarea" 
            :rows="6" 
            placeholder="请输入对该实习生的综合评价" 
          />
        </el-form-item>
        
        <el-form-item>
          <el-button @click="handleBack">返回</el-button>
          <el-button type="primary" @click="handleSubmit" :loading="submitting">提交评价</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { evaluationApi } from '@/api/company/evaluation'
import { internApi } from '@/api/company/intern'
import { useRoute, useRouter } from 'vue-router'

// 表单数据
const evaluationForm = reactive({
  internId: '',
  studentName: '',
  jobTitle: '',
  internshipPeriod: '',
  performanceScore: 3,      // 工作表现评分
  attitudeScore: 3,         // 工作态度评分
  learningAbilityScore: 3,  // 学习能力评分
  teamworkScore: 3,         // 团队合作评分
  comment: ''               // 综合评价
})

// 表单验证规则
const evaluationRules = {
  performanceScore: [
    { required: true, message: '请评分', trigger: 'change' }
  ],
  attitudeScore: [
    { required: true, message: '请评分', trigger: 'change' }
  ],
  learningAbilityScore: [
    { required: true, message: '请评分', trigger: 'change' }
  ],
  teamworkScore: [
    { required: true, message: '请评分', trigger: 'change' }
  ],
  comment: [
    { required: true, message: '请输入综合评价', trigger: 'blur' },
    { min: 20, max: 500, message: '评价内容长度在20-500个字符之间', trigger: 'blur' }
  ]
}

// 表单引用和状态
const evaluationFormRef = ref()
const submitting = ref(false)

// 路由相关
const route = useRoute()
const router = useRouter()

// 获取实习生信息
const loadInternInfo = async () => {
  try {
    const internId = route.query.internId
    if (!internId) {
      ElMessage.error('未找到实习生信息')
      router.push('/interns')
      return
    }
    
    evaluationForm.internId = internId
    const response = await internApi.getInternDetail(internId)
    const intern = response.data
    
    // 填充表单基本信息
    evaluationForm.studentName = intern.studentName
    evaluationForm.jobTitle = intern.jobTitle
    evaluationForm.internshipPeriod = `${intern.startDate} 至 ${intern.endDate}`
    
    // 检查是否已有评价
    if (intern.companyEvaluationId) {
      const evalResponse = await evaluationApi.getCompanyEvaluation(internId)
      const evaluation = evalResponse.data
      
      evaluationForm.performanceScore = evaluation.performanceScore
      evaluationForm.attitudeScore = evaluation.attitudeScore
      evaluationForm.learningAbilityScore = evaluation.learningAbilityScore
      evaluationForm.teamworkScore = evaluation.teamworkScore
      evaluationForm.comment = evaluation.comment
    }
  } catch (error) {
    console.error('获取实习生信息失败:', error)
    ElMessage.error('获取实习生信息失败')
  }
}

// 提交评价
const handleSubmit = async () => {
  try {
    if (evaluationFormRef.value) {
      await evaluationFormRef.value.validate()
    }
    
    submitting.value = true
    
    if (evaluationForm.id) {
      // 更新已有评价
      await evaluationApi.updateCompanyEvaluation(evaluationForm)
      ElMessage.success('评价更新成功')
    } else {
      // 提交新评价
      await evaluationApi.createCompanyEvaluation(evaluationForm)
      ElMessage.success('评价提交成功')
    }
    
    router.push('/interns')
  } catch (error) {
    console.error('提交评价失败:', error)
    ElMessage.error('提交评价失败')
  } finally {
    submitting.value = false
  }
}

// 返回
const handleBack = () => {
  router.push('/interns')
}

// 页面加载时获取数据
onMounted(() => {
  loadInternInfo()
})
</script>

<style scoped>
.student-evaluation {
  padding: 20px;
}

.evaluation-form {
  margin-top: 20px;
  max-width: 800px;
}
</style>
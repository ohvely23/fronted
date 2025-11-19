<template>
  <div class="internship-plan-container">
    <div class="page-header">
      <h2>实习计划管理</h2>
    </div>

    <el-card>
      <!-- 学生选择 -->
      <div class="student-selector">
        <el-select 
          v-model="selectedStudentId" 
          placeholder="选择学生" 
          clearable
          @change="handleStudentChange"
        >
          <el-option 
            v-for="student in studentList" 
            :key="student.id" 
            :label="student.name + '（' + student.studentId + '）'" 
            :value="student.id"
          />
        </el-select>
      </div>

      <div v-if="selectedStudent" class="plan-content">
        <!-- 学生基本信息 -->
        <div class="student-info">
          <h3>{{ selectedStudent.name }}（{{ selectedStudent.studentId }}）</h3>
          <p>专业：{{ selectedStudent.major }} | 年级：{{ selectedStudent.grade }}</p>
          <p>实习状态：<el-tag :type="getStatusType(selectedStudent.internshipStatus)">{{ getStatusText(selectedStudent.internshipStatus) }}</el-tag></p>
          <p v-if="selectedStudent.internshipStatus === 'in_progress'">
            实习企业：{{ selectedStudent.companyName }} | 岗位：{{ selectedStudent.jobTitle }}
          </p>
        </div>

        <!-- 实习计划表单 -->
        <el-form 
          ref="planFormRef" 
          :model="planForm" 
          :rules="planRules" 
          label-width="120px"
        >
          <el-form-item label="实习总时长（周）" prop="totalWeeks">
            <el-input-number v-model="planForm.totalWeeks" :min="1" :max="52" />
          </el-form-item>

          <el-form-item label="计划开始日期" prop="startDate">
            <el-date-picker
              v-model="planForm.startDate"
              type="date"
              placeholder="选择日期"
              style="width: 100%;"
            />
          </el-form-item>

          <el-form-item label="计划结束日期" prop="endDate">
            <el-date-picker
              v-model="planForm.endDate"
              type="date"
              placeholder="选择日期"
              style="width: 100%;"
            />
          </el-form-item>

          <el-form-item label="实习阶段计划" prop="stages">
            <el-button 
              type="primary" 
              size="small" 
              @click="addStage"
              icon="Plus"
            >
              添加阶段
            </el-button>
            <div class="stage-list">
              <el-card 
                v-for="(stage, index) in planForm.stages" 
                :key="index"
                class="stage-item"
              >
                <div class="stage-header">
                  <h4>阶段 {{ index + 1 }}: {{ stage.title }}</h4>
                  <el-button 
                    type="text" 
                    size="small" 
                    @click="removeStage(index)"
                    icon="Delete"
                  />
                </div>
                <el-form-item label="阶段标题" prop="stages[`${index}`].title">
                  <el-input v-model="stage.title" />
                </el-form-item>
                <el-form-item label="阶段时长（周）" prop="stages[`${index}`].weeks">
                  <el-input-number v-model="stage.weeks" :min="1" :max="planForm.totalWeeks" />
                </el-form-item>
                <el-form-item label="阶段目标" prop="stages[`${index}`].goal">
                  <el-input 
                    v-model="stage.goal" 
                    type="textarea" 
                    :rows="3" 
                  />
                </el-form-item>
              </el-card>
            </div>
          </el-form-item>

          <el-form-item label="备注说明" prop="remark">
            <el-input 
              v-model="planForm.remark" 
              type="textarea" 
              :rows="3" 
            />
          </el-form-item>

          <el-form-item>
            <el-button 
              type="primary" 
              @click="submitPlan"
              :loading="submitting"
            >
              保存实习计划
            </el-button>
            <el-button @click="resetForm">重置</el-button>
          </el-form-item>
        </el-form>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { teacherPlanApi } from '@/api/teacher/plan'
import { teacherStudentApi } from '@/api/teacher/student'

// 状态管理
const selectedStudentId = ref('')
const selectedStudent = ref(null)
const studentList = ref([])
const submitting = ref(false)

// 表单数据
const planForm = reactive({
  studentId: '',
  totalWeeks: 8,
  startDate: '',
  endDate: '',
  stages: [
    { title: '阶段一', weeks: 2, goal: '熟悉企业环境和业务' }
  ],
  remark: ''
})

// 表单验证规则
const planRules = {
  totalWeeks: [{ required: true, message: '请输入实习总时长', trigger: 'blur' }],
  startDate: [{ required: true, message: '请选择开始日期', trigger: 'blur' }],
  endDate: [{ required: true, message: '请选择结束日期', trigger: 'blur' }],
  'stages[0].title': [{ required: true, message: '请输入阶段标题', trigger: 'blur' }],
  'stages[0].weeks': [{ required: true, message: '请输入阶段时长', trigger: 'blur' }],
  'stages[0].goal': [{ required: true, message: '请输入阶段目标', trigger: 'blur' }]
}

// 表单引用
const planFormRef = ref(null)

// 获取状态文本
const getStatusText = (status) => {
  const statusMap = {
    not_started: '未开始实习',
    in_progress: '正在实习',
    completed: '已完成实习'
  }
  return statusMap[status] || '未知'
}

// 获取状态样式
const getStatusType = (status) => {
  const typeMap = {
    not_started: 'info',
    in_progress: 'primary',
    completed: 'success'
  }
  return typeMap[status] || 'info'
}

// 获取学生列表
const getStudentList = async () => {
  try {
    const res = await teacherStudentApi.getStudentList()
    studentList.value = res.data
  } catch (error) {
    ElMessage.error('获取学生列表失败')
    console.error(error)
  }
}

// 学生选择变化
const handleStudentChange = async (id) => {
  if (!id) {
    selectedStudent.value = null
    return
  }
  try {
    const res = await teacherStudentApi.getStudentDetail(id)
    selectedStudent.value = res.data
    // 加载已有实习计划
    loadExistingPlan(id)
  } catch (error) {
    ElMessage.error('获取学生详情失败')
    console.error(error)
  }
}

// 加载已有实习计划
const loadExistingPlan = async (studentId) => {
  try {
    const res = await teacherPlanApi.getPlanByStudent(studentId)
    if (res.data) {
      planForm.studentId = studentId
      planForm.totalWeeks = res.data.totalWeeks
      planForm.startDate = res.data.startDate
      planForm.endDate = res.data.endDate
      planForm.stages = res.data.stages || []
      planForm.remark = res.data.remark || ''
    } else {
      // 初始化新计划
      resetForm()
    }
  } catch (error) {
    console.error('获取实习计划失败，将创建新计划:', error)
  }
}

// 添加阶段
const addStage = () => {
  planForm.stages.push({
    title: `阶段${planForm.stages.length + 1}`,
    weeks: 2,
    goal: ''
  })
}

// 移除阶段
const removeStage = (index) => {
  planForm.stages.splice(index, 1)
}

// 提交实习计划
const submitPlan = async () => {
  try {
    await planFormRef.value.validate()
    submitting.value = true
    await teacherPlanApi.savePlan(planForm)
    ElMessage.success('实习计划保存成功')
  } catch (error) {
    if (error.name !== 'ValidationError') {
      ElMessage.error('保存失败，请重试')
      console.error(error)
    }
  } finally {
    submitting.value = false
  }
}

// 重置表单
const resetForm = () => {
  planForm.studentId = selectedStudentId.value
  planForm.totalWeeks = 8
  planForm.startDate = ''
  planForm.endDate = ''
  planForm.stages = [
    { title: '阶段一', weeks: 2, goal: '熟悉企业环境和业务' }
  ]
  planForm.remark = ''
}

// 页面加载时获取数据
onMounted(() => {
  getStudentList()
})
</script>

<style scoped>
.internship-plan-container {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.student-selector {
  margin-bottom: 20px;
  width: 400px;
}

.student-info {
  margin-bottom: 20px;
  padding: 15px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.stage-list {
  margin-top: 10px;
}

.stage-item {
  margin-bottom: 15px;
}

.stage-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}
</style>
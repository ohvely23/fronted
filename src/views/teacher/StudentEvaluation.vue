<template>
  <div class="student-evaluation-container">
    <div class="page-header">
      <h2>学生评价管理</h2>
    </div>

    <el-card>
      <!-- 评价类型切换 -->
      <div class="evaluation-tabs">
        <el-tabs v-model="activeTab" @tab-change="handleTabChange">
          <el-tab-pane label="企业评价" name="company" />
          <el-tab-pane label="学生互评" name="peer" />
          <el-tab-pane label="导师评价" name="teacher" />
        </el-tabs>
      </div>

      <!-- 搜索筛选区 -->
      <div class="search-bar">
        <el-row :gutter="20">
          <el-col :span="6">
            <el-input v-model="searchForm.studentName" placeholder="学生姓名" clearable />
          </el-col>
          <el-col :span="6" v-if="activeTab === 'company'">
            <el-input v-model="searchForm.companyName" placeholder="企业名称" clearable />
          </el-col>
          <el-col :span="5">
            <el-select v-model="searchForm.rating" placeholder="评分" clearable>
              <el-option label="全部评分" value="" />
              <el-option label="5星" value="5" />
              <el-option label="4星" value="4" />
              <el-option label="3星" value="3" />
              <el-option label="2星" value="2" />
              <el-option label="1星" value="1" />
            </el-select>
          </el-col>
          <el-col :span="4">
            <el-button type="primary" @click="handleSearch">搜索</el-button>
            <el-button 
              @click="resetSearch"
              v-if="activeTab === 'teacher'"
            >
              重置
            </el-button>
            <el-button 
              type="primary" 
              @click="handleAddEvaluation"
              v-if="activeTab === 'teacher'"
            >
              添加评价
            </el-button>
          </el-col>
        </el-row>
      </div>

      <!-- 评价列表 -->
      <el-table 
        :data="evaluationList" 
        border 
        style="margin-top: 20px"
        v-loading="loading"
      >
        <el-table-column 
          prop="studentName" 
          label="学生姓名" 
          width="120" 
        />
        <el-table-column 
          prop="studentId" 
          label="学号" 
          width="120" 
        />
        <el-table-column 
          prop="companyName" 
          label="企业名称" 
          width="180" 
          v-if="activeTab === 'company'"
        />
        <el-table-column 
          prop="evaluatorName" 
          label="评价人" 
          width="120" 
          v-if="activeTab === 'peer' || activeTab === 'teacher'"
        />
        <el-table-column 
          prop="rating" 
          label="评分" 
          width="100"
        >
          <template #default="scope">
            <el-rate 
              v-model.number="scope.row.rating" 
              disabled 
              :max="5" 
              show-text
            />
          </template>
        </el-table-column>
        <el-table-column 
          prop="evaluationTime" 
          label="评价时间" 
          width="180"
        />
        <el-table-column 
          label="操作" 
          width="180"
        >
          <template #default="scope">
            <el-button size="small" @click="handleViewDetail(scope.row.id)">查看详情</el-button>
            <el-button 
              size="small" 
              type="warning" 
              @click="handleEditEvaluation(scope.row)"
              v-if="activeTab === 'teacher'"
            >
              编辑
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination" v-if="total > 0">
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="pagination.page"
          :page-sizes="[10, 20, 50]"
          :page-size="pagination.pageSize"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
        />
      </div>
    </el-card>

    <!-- 评价详情弹窗 -->
    <el-dialog 
      v-model="detailVisible" 
      :title="getDialogTitle" 
      width="600px"
      destroy-on-close
    >
      <div v-if="currentEvaluation" class="evaluation-detail">
        <el-row :gutter="20">
          <el-col :span="12">
            <p><span class="info-label">学生姓名：</span>{{ currentEvaluation.studentName }}</p>
            <p><span class="info-label">学号：</span>{{ currentEvaluation.studentId }}</p>
            <p v-if="activeTab === 'company'">
              <span class="info-label">企业名称：</span>{{ currentEvaluation.companyName }}
            </p>
            <p v-if="activeTab === 'peer' || activeTab === 'teacher'">
              <span class="info-label">评价人：</span>{{ currentEvaluation.evaluatorName }}
            </p>
          </el-col>
          <el-col :span="12">
            <p><span class="info-label">评分：</span>
              <el-rate 
                v-model.number="currentEvaluation.rating" 
                disabled 
                :max="5" 
                show-text
              />
            </p>
            <p><span class="info-label">评价时间：</span>{{ currentEvaluation.evaluationTime }}</p>
          </el-col>
        </el-row>

        <el-divider content-position="left">评价内容</el-divider>
        <div class="evaluation-content">
          {{ currentEvaluation.content }}
        </div>

        <el-divider content-position="left" v-if="currentEvaluation.advantages">优势</el-divider>
        <p v-if="currentEvaluation.advantages" class="evaluation-section">
          {{ currentEvaluation.advantages }}
        </p>

        <el-divider content-position="left" v-if="currentEvaluation.improvements">待改进</el-divider>
        <p v-if="currentEvaluation.improvements" class="evaluation-section">
          {{ currentEvaluation.improvements }}
        </p>
      </div>
    </el-dialog>

    <!-- 导师评价编辑弹窗 -->
    <el-dialog 
      v-model="evaluationVisible" 
      :title="isEdit ? '编辑导师评价' : '添加导师评价'" 
      width="600px"
      destroy-on-close
    >
      <el-form 
        ref="evaluationFormRef" 
        :model="evaluationForm" 
        :rules="evaluationRules" 
        label-width="100px"
      >
        <el-form-item label="学生" prop="studentId">
          <el-select 
            v-model="evaluationForm.studentId" 
            placeholder="选择学生" 
            clearable
            :disabled="isEdit"
          >
            <el-option 
              v-for="student in studentList" 
              :key="student.id" 
              :label="student.name + '（' + student.studentId + '）'" 
              :value="student.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="评分" prop="rating">
          <el-rate 
            v-model.number="evaluationForm.rating" 
            :max="5" 
            show-text
          />
        </el-form-item>
        <el-form-item label="评价内容" prop="content">
          <el-input 
            v-model="evaluationForm.content" 
            type="textarea" 
            :rows="4" 
          />
        </el-form-item>
        <el-form-item label="优势" prop="advantages">
          <el-input 
            v-model="evaluationForm.advantages" 
            type="textarea" 
            :rows="3" 
          />
        </el-form-item>
        <el-form-item label="待改进" prop="improvements">
          <el-input 
            v-model="evaluationForm.improvements" 
            type="textarea" 
            :rows="3" 
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="evaluationVisible = false">取消</el-button>
        <el-button 
          type="primary" 
          @click="submitEvaluation"
          :loading="submitting"
        >
          {{ isEdit ? '保存' : '提交' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { teacherEvaluationApi } from '@/api/teacher/evaluation'
import { teacherStudentApi } from '@/api/teacher/student'

// 状态管理
const loading = ref(false)
const submitting = ref(false)
const detailVisible = ref(false)
const evaluationVisible = ref(false)
const isEdit = ref(false)
const activeTab = ref('company') // 'company' | 'peer' | 'teacher'
const evaluationList = ref([])
const total = ref(0)
const currentEvaluation = ref(null)
const studentList = ref([])

// 搜索表单
const searchForm = reactive({
  studentName: '',
  companyName: '',
  rating: ''
})

// 分页参数
const pagination = reactive({
  page: 1,
  pageSize: 10
})

// 评价表单
const evaluationForm = reactive({
  id: '',
  studentId: '',
  rating: 4,
  content: '',
  advantages: '',
  improvements: ''
})

// 表单验证规则
const evaluationRules = {
  studentId: [{ required: true, message: '请选择学生', trigger: 'blur' }],
  rating: [{ required: true, message: '请给出评分', trigger: 'change' }],
  content: [
    { required: true, message: '请输入评价内容', trigger: 'blur' },
    { min: 100, message: '评价内容至少100字', trigger: 'blur' }
  ],
  advantages: [
    { required: true, message: '请输入优势', trigger: 'blur' },
    { min: 30, message: '优势至少30字', trigger: 'blur' }
  ],
  improvements: [
    { required: true, message: '请输入待改进', trigger: 'blur' },
    { min: 30, message: '待改进至少30字', trigger: 'blur' }
  ]
}

// 表单引用
const evaluationFormRef = ref(null)

// 获取弹窗标题
const getDialogTitle = computed(() => {
  const titles = {
    company: '企业评价详情',
    peer: '学生互评详情',
    teacher: '导师评价详情'
  }
  return titles[activeTab.value] || '评价详情'
})

// 获取评价列表
const getEvaluationList = async () => {
  try {
    loading.value = true
    const params = {
      type: activeTab.value,
      ...searchForm,
      page: pagination.page,
      pageSize: pagination.pageSize
    }
    const res = await teacherEvaluationApi.getEvaluationList(params)
    evaluationList.value = res.data.records
    total.value = res.data.total
  } catch (error) {
    ElMessage.error('获取评价列表失败')
    console.error(error)
  } finally {
    loading.value = false
  }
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

// 切换标签页
const handleTabChange = () => {
  pagination.page = 1
  getEvaluationList()
}

// 搜索处理
const handleSearch = () => {
  pagination.page = 1
  getEvaluationList()
}

// 重置搜索
const resetSearch = () => {
  searchForm.studentName = ''
  searchForm.companyName = ''
  searchForm.rating = ''
  pagination.page = 1
  getEvaluationList()
}

// 分页处理
const handleSizeChange = (val) => {
  pagination.pageSize = val
  pagination.page = 1
  getEvaluationList()
}

const handleCurrentChange = (val) => {
  pagination.page = val
  getEvaluationList()
}

// 查看评价详情
const handleViewDetail = async (id) => {
  try {
    const res = await teacherEvaluationApi.getEvaluationDetail(id, activeTab.value)
    currentEvaluation.value = res.data
    detailVisible.value = true
  } catch (error) {
    ElMessage.error('获取评价详情失败')
    console.error(error)
  }
}

// 添加导师评价
const handleAddEvaluation = () => {
  evaluationForm.id = ''
  evaluationForm.studentId = ''
  evaluationForm.rating = 4
  evaluationForm.content = ''
  evaluationForm.advantages = ''
  evaluationForm.improvements = ''
  isEdit.value = false
  evaluationVisible.value = true
}

// 编辑导师评价
const handleEditEvaluation = async (evaluation) => {
  try {
    const res = await teacherEvaluationApi.getEvaluationDetail(evaluation.id, 'teacher')
    const data = res.data
    evaluationForm.id = data.id
    evaluationForm.studentId = data.studentId
    evaluationForm.rating = data.rating
    evaluationForm.content = data.content
    evaluationForm.advantages = data.advantages
    evaluationForm.improvements = data.improvements
    isEdit.value = true
    evaluationVisible.value = true
  } catch (error) {
    ElMessage.error('获取评价详情失败')
    console.error(error)
  }
}

// 提交评价
const submitEvaluation = async () => {
  try {
    await evaluationFormRef.value.validate()
    submitting.value = true
    if (isEdit.value) {
      await teacherEvaluationApi.updateEvaluation(evaluationForm)
      ElMessage.success('评价更新成功')
    } else {
      await teacherEvaluationApi.createEvaluation(evaluationForm)
      ElMessage.success('评价提交成功')
    }
    evaluationVisible.value = false
    getEvaluationList()
  } catch (error) {
    if (error.name !== 'ValidationError') {
      ElMessage.error('操作失败，请重试')
      console.error(error)
    }
  } finally {
    submitting.value = false
  }
}

// 页面加载时获取数据
onMounted(() => {
  getEvaluationList()
  getStudentList()
})
</script>

<style scoped>
.student-evaluation-container {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.evaluation-tabs {
  margin-bottom: 20px;
}

.search-bar {
  margin-bottom: 10px;
}

.pagination {
  margin-top: 20px;
  text-align: right;
}

.evaluation-detail {
  padding: 10px 0;
}

.info-label {
  display: inline-block;
  width: 100px;
  font-weight: 500;
}

.evaluation-content {
  line-height: 1.8;
  white-space: pre-line;
  margin-bottom: 10px;
}

.evaluation-section {
  line-height: 1.8;
  white-space: pre-line;
  margin-bottom: 10px;
}
</style>
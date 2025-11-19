<template>
  <div class="weekly-report-container">
    <div class="page-header">
      <h2>周报管理</h2>
      <el-button 
        type="primary" 
        @click="handleAddReport"
        v-if="canSubmitReport"
      >
        <el-icon><CirclePlus /></el-icon> 新增周报
      </el-button>
    </div>

    <el-card>
      <!-- 周报列表 -->
      <el-table 
        :data="reportList" 
        border 
        v-loading="loading"
      >
        <el-table-column prop="reportWeek" label="周次" width="120" />
        <el-table-column prop="startDate" label="开始日期" width="140" />
        <el-table-column prop="endDate" label="结束日期" width="140" />
        <el-table-column prop="submitTime" label="提交时间" width="180" />
        <el-table-column 
          prop="status" 
          label="状态" 
          width="120"
        >
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200">
          <template #default="scope">
            <el-button 
              size="small" 
              @click="handleViewDetail(scope.row.id)"
            >
              查看
            </el-button>
            <el-button 
              size="small" 
              type="warning" 
              @click="handleEditReport(scope.row)"
              :disabled="!canEditReport(scope.row.status)"
            >
              编辑
            </el-button>
            <el-button 
              size="small" 
              type="success" 
              @click="handleResubmit(scope.row)"
              :disabled="scope.row.status !== 'rejected'"
            >
              重新提交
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

      <!-- 无数据提示 -->
      <div v-if="reportList.length === 0 && !loading" class="no-data">
        <el-icon :size="48" class="empty-icon"><Document /></el-icon>
        <p>暂无周报记录</p>
        <el-button 
          type="primary" 
          @click="handleAddReport"
          v-if="canSubmitReport"
        >
          新增周报
        </el-button>
      </div>
    </el-card>

    <!-- 周报编辑弹窗 -->
    <el-dialog 
      v-model="reportVisible" 
      :title="isEdit ? '编辑周报' : '新增周报'" 
      width="800px"
      destroy-on-close
    >
      <el-form 
        ref="reportFormRef" 
        :model="reportForm" 
        :rules="reportRules" 
        label-width="100px"
      >
        <el-form-item label="周次" prop="reportWeek">
          <el-input v-model="reportForm.reportWeek" disabled />
        </el-form-item>
        <el-form-item label="报告周期" prop="dateRange">
          <el-date-picker
            v-model="reportForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            disabled
          />
        </el-form-item>
        <el-form-item label="本周工作内容" prop="workContent">
          <el-input 
            v-model="reportForm.workContent" 
            type="textarea" 
            :rows="6" 
            placeholder="请详细描述本周完成的工作内容" 
          />
        </el-form-item>
        <el-form-item label="学习与收获" prop="learning">
          <el-input 
            v-model="reportForm.learning" 
            type="textarea" 
            :rows="4" 
            placeholder="请描述本周的学习成果和收获" 
          />
        </el-form-item>
        <el-form-item label="遇到的问题" prop="problems">
          <el-input 
            v-model="reportForm.problems" 
            type="textarea" 
            :rows="3" 
            placeholder="请描述本周遇到的问题和挑战" 
          />
        </el-form-item>
        <el-form-item label="下周计划" prop="nextPlan">
          <el-input 
            v-model="reportForm.nextPlan" 
            type="textarea" 
            :rows="3" 
            placeholder="请制定下周的工作计划" 
          />
        </el-form-item>
        <el-form-item label="导师评语" prop="comment" v-if="isEdit && reportForm.status !== 'draft'">
          <el-input 
            v-model="reportForm.comment" 
            type="textarea" 
            :rows="3" 
            disabled 
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="reportVisible = false">取消</el-button>
        <el-button 
          type="primary" 
          @click="submitReport"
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
import { CirclePlus, Document } from '@element-plus/icons-vue'
import { studentReportApi } from '@/api/student/reports'

// 状态管理
const loading = ref(false)
const submitting = ref(false)
const reportVisible = ref(false)
const isEdit = ref(false)
const reportList = ref([])
const total = ref(0)

// 分页参数
const pagination = reactive({
  page: 1,
  pageSize: 10
})

// 周报表单
const reportForm = reactive({
  id: '',
  reportWeek: '',
  dateRange: [],
  workContent: '',
  learning: '',
  problems: '',
  nextPlan: '',
  comment: ''
})

// 表单验证规则
const reportRules = {
  workContent: [
    { required: true, message: '请输入本周工作内容', trigger: 'blur' },
    { min: 100, message: '工作内容至少100字', trigger: 'blur' }
  ],
  learning: [
    { required: true, message: '请输入学习与收获', trigger: 'blur' },
    { min: 50, message: '学习与收获至少50字', trigger: 'blur' }
  ],
  nextPlan: [
    { required: true, message: '请输入下周计划', trigger: 'blur' },
    { min: 50, message: '下周计划至少50字', trigger: 'blur' }
  ]
}

// 表单引用
const reportFormRef = ref(null)

// 判断是否可以提交新周报（根据实习状态）
const canSubmitReport = computed(() => {
  // 实际项目中可根据实习状态判断
  return true
})

// 获取状态文本
const getStatusText = (status) => {
  const statusMap = {
    draft: '草稿',
    submitted: '已提交',
    approved: '已通过',
    rejected: '已驳回'
  }
  return statusMap[status] || '未知'
}

// 获取状态样式
const getStatusType = (status) => {
  const typeMap = {
    draft: 'info',
    submitted: 'primary',
    approved: 'success',
    rejected: 'danger'
  }
  return typeMap[status] || 'info'
}

// 判断是否可以编辑
const canEditReport = (status) => {
  return ['draft', 'rejected'].includes(status)
}

// 获取周报列表
const getReportList = async () => {
  try {
    loading.value = true
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize
    }
    const res = await studentReportApi.getReportList(params)
    reportList.value = res.data.records
    total.value = res.data.total
  } catch (error) {
    ElMessage.error('获取周报列表失败')
    console.error(error)
  } finally {
    loading.value = false
  }
}

// 分页处理
const handleSizeChange = (val) => {
  pagination.pageSize = val
  pagination.page = 1
  getReportList()
}

const handleCurrentChange = (val) => {
  pagination.page = val
  getReportList()
}

// 新增周报
const handleAddReport = () => {
  // 实际项目中可根据当前时间计算周次和日期范围
  const today = new Date()
  const weekStart = new Date(today)
  weekStart.setDate(today.getDate() - today.getDay() + 1) // 本周一
  const weekEnd = new Date(today)
  weekEnd.setDate(today.getDate() + (7 - today.getDay())) // 本周日

  // 重置表单
  reportForm.id = ''
  reportForm.reportWeek = `第${getWeekOfYear(today)}周`
  reportForm.dateRange = [weekStart, weekEnd]
  reportForm.workContent = ''
  reportForm.learning = ''
  reportForm.problems = ''
  reportForm.nextPlan = ''
  reportForm.comment = ''
  
  isEdit.value = false
  reportVisible.value = true
}

// 编辑周报
const handleEditReport = async (report) => {
  try {
    const res = await studentReportApi.getReportDetail(report.id)
    const data = res.data
    reportForm.id = data.id
    reportForm.reportWeek = data.reportWeek
    reportForm.dateRange = [new Date(data.startDate), new Date(data.endDate)]
    reportForm.workContent = data.workContent
    reportForm.learning = data.learning
    reportForm.problems = data.problems
    reportForm.nextPlan = data.nextPlan
    reportForm.comment = data.comment
    
    isEdit.value = true
    reportVisible.value = true
  } catch (error) {
    ElMessage.error('获取周报详情失败')
    console.error(error)
  }
}

// 查看周报详情
const handleViewDetail = async (id) => {
  try {
    const res = await studentReportApi.getReportDetail(id)
    const data = res.data
    reportForm.id = data.id
    reportForm.reportWeek = data.reportWeek
    reportForm.dateRange = [new Date(data.startDate), new Date(data.endDate)]
    reportForm.workContent = data.workContent
    reportForm.learning = data.learning
    reportForm.problems = data.problems
    reportForm.nextPlan = data.nextPlan
    reportForm.comment = data.comment
    
    isEdit.value = false
    reportVisible.value = true
  } catch (error) {
    ElMessage.error('获取周报详情失败')
    console.error(error)
  }
}

// 重新提交
const handleResubmit = (report) => {
  handleEditReport(report)
}

// 提交周报
const submitReport = async () => {
  try {
    await reportFormRef.value.validate()
    
    // 构建提交数据
    const submitData = {
      id: reportForm.id,
      reportWeek: reportForm.reportWeek,
      startDate: formatDate(reportForm.dateRange[0]),
      endDate: formatDate(reportForm.dateRange[1]),
      workContent: reportForm.workContent,
      learning: reportForm.learning,
      problems: reportForm.problems,
      nextPlan: reportForm.nextPlan
    }
    
    submitting.value = true
    if (isEdit.value) {
      await studentReportApi.updateReport(submitData)
      ElMessage.success('周报更新成功')
    } else {
      await studentReportApi.createReport(submitData)
      ElMessage.success('周报提交成功')
    }
    
    reportVisible.value = false
    getReportList()
  } catch (error) {
    if (error.name !== 'ValidationError') {
      ElMessage.error('操作失败，请重试')
      console.error(error)
    }
  } finally {
    submitting.value = false
  }
}

// 工具函数：获取当前是今年的第几周
const getWeekOfYear = (date) => {
  const firstDayOfYear = new Date(date.getFullYear(), 0, 1)
  const pastDaysOfYear = (date - firstDayOfYear) / 86400000
  return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7)
}

// 工具函数：格式化日期
const formatDate = (date) => {
  return date.toISOString().split('T')[0]
}

// 页面加载时获取数据
onMounted(() => {
  getReportList()
})
</script>

<style scoped>
.weekly-report-container {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.pagination {
  margin-top: 20px;
  text-align: right;
}

.no-data {
  text-align: center;
  padding: 50px 0;
  color: #999;
}

.empty-icon {
  margin-bottom: 15px;
  color: #ccc;
}

.el-textarea__inner {
  resize: vertical;
}
</style>
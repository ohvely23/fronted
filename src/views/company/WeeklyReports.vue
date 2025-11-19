<template>
  <div class="weekly-reports">
    <h2>周报管理</h2>
    <el-card>
      <div class="search-form">
        <el-row :gutter="20">
          <el-col :span="6">
            <el-input v-model="searchForm.studentName" placeholder="请输入实习生姓名" clearable disabled />
          </el-col>
          <el-col :span="6">
            <el-date-picker
              v-model="searchForm.weekDate"
              type="week"
              format="yyyy 第 WW 周"
              placeholder="选择周"
              clearable
            />
          </el-col>
          <el-col :span="4">
            <el-select v-model="searchForm.status" placeholder="周报状态" clearable>
              <el-option label="全部" value="" />
              <el-option label="未评价" value="0" />
              <el-option label="已评价" value="1" />
            </el-select>
          </el-col>
          <el-col :span="4">
            <el-button type="primary" @click="handleSearch">查询</el-button>
            <el-button @click="resetSearch">重置</el-button>
          </el-col>
        </el-row>
      </div>

      <el-table :data="reports" border style="width: 100%; margin-top: 20px" v-loading="loading">
        <el-table-column prop="studentName" label="实习生姓名" width="140" />
        <el-table-column prop="weekDate" label="所属周" width="160" />
        <el-table-column prop="submitTime" label="提交时间" width="180" />
        <el-table-column prop="status" label="状态" width="120">
          <template #default="scope">
            <el-tag :type="scope.row.status === 1 ? 'success' : 'info'">
              {{ scope.row.status === 1 ? '已评价' : '未评价' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200">
          <template #default="scope">
            <el-button size="small" @click="handleViewReport(scope.row)">查看详情</el-button>
            <el-button 
              size="small" 
              type="primary" 
              @click="handleEvaluateReport(scope.row)"
              v-if="scope.row.status === 0"
            >
              评价
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination" v-if="total > 0">
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="page"
          :page-sizes="[5, 10, 20, 50]"
          :page-size="size"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
        />
      </div>
    </el-card>

    <!-- 周报详情弹窗 -->
    <el-dialog 
      v-model="reportVisible" 
      :title="`${currentReport.studentName || ''}的周报详情`" 
      width="800px"
    >
      <div class="report-detail">
        <div class="report-header">
          <p><span class="label">实习生：</span>{{ currentReport.studentName }}</p>
          <p><span class="label">所属周：</span>{{ currentReport.weekDate }}</p>
          <p><span class="label">提交时间：</span>{{ currentReport.submitTime }}</p>
          <p><span class="label">状态：</span>
            <el-tag :type="currentReport.status === 1 ? 'success' : 'info'">
              {{ currentReport.status === 1 ? '已评价' : '未评价' }}
            </el-tag>
          </p>
        </div>
        
        <div class="report-section">
          <h4>本周工作内容</h4>
          <p>{{ currentReport.workContent }}</p>
        </div>
        
        <div class="report-section">
          <h4>完成情况</h4>
          <p>{{ currentReport.completion }}</p>
        </div>
        
        <div class="report-section">
          <h4>遇到的问题</h4>
          <p>{{ currentReport.problems || '无' }}</p>
        </div>
        
        <div class="report-section">
          <h4>下周计划</h4>
          <p>{{ currentReport.nextPlan }}</p>
        </div>
        
        <div class="report-section" v-if="currentReport.status === 1">
          <h4>企业评价</h4>
          <p>{{ currentReport.evaluation || '无' }}</p>
        </div>
      </div>
      <template #footer>
        <el-button @click="reportVisible = false">关闭</el-button>
        <el-button 
          type="primary" 
          @click="handleEvaluateReport(currentReport)"
          v-if="currentReport.status === 0"
        >
          评价
        </el-button>
      </template>
    </el-dialog>

    <!-- 评价周报弹窗 -->
    <el-dialog 
      v-model="evaluateVisible" 
      title="评价周报" 
      width="600px"
    >
      <el-form 
        ref="evaluateFormRef" 
        :model="evaluateForm" 
        :rules="evaluateRules" 
        label-width="100px"
      >
        <el-form-item label="周报所属周" prop="weekDate">
          <el-input v-model="evaluateForm.weekDate" disabled />
        </el-form-item>
        
        <el-form-item label="评价内容" prop="evaluation">
          <el-input 
            v-model="evaluateForm.evaluation" 
            type="textarea" 
            :rows="6" 
            placeholder="请输入对该周报的评价和建议" 
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="evaluateVisible = false">取消</el-button>
        <el-button type="primary" @click="submitEvaluation" :loading="submitting">提交评价</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { weeklyReportApi } from '@/api/company/weeklyReport'
import { internApi } from '@/api/company/intern'
import { useRoute, useRouter } from 'vue-router'

// 分页参数
const page = ref(1)
const size = ref(10)
const total = ref(0)
const loading = ref(false)
const submitting = ref(false)

// 搜索表单
const searchForm = reactive({
  studentName: '',
  weekDate: '',
  status: ''
})

// 周报列表
const reports = ref([])

// 弹窗状态和当前数据
const reportVisible = ref(false)
const evaluateVisible = ref(false)
const currentReport = ref({})
const evaluateForm = reactive({
  id: '',
  weekDate: '',
  evaluation: ''
})

// 表单验证规则
const evaluateRules = {
  evaluation: [
    { required: true, message: '请输入评价内容', trigger: 'blur' },
    { min: 10, max: 500, message: '评价内容长度在10-500个字符之间', trigger: 'blur' }
  ]
}

// 表单引用
const evaluateFormRef = ref()

// 路由相关
const route = useRoute()
const router = useRouter()

// 获取周报列表
const loadReports = async () => {
  try {
    loading.value = true
    const params = {
      internId: route.query.internId,
      ...searchForm,
      page: page.value,
      size: size.value
    }
    const response = await weeklyReportApi.getReports(params)
    reports.value = response.data.records
    total.value = response.data.total
  } catch (error) {
    console.error('获取周报列表失败:', error)
    ElMessage.error('获取周报列表失败')
  } finally {
    loading.value = false
  }
}

// 获取实习生姓名
const loadInternName = async () => {
  try {
    const internId = route.query.internId
    if (!internId) {
      ElMessage.error('未指定实习生')
      router.push('/interns')
      return
    }
    
    const response = await internApi.getInternDetail(internId)
    searchForm.studentName = response.data.studentName
  } catch (error) {
    console.error('获取实习生信息失败:', error)
    ElMessage.error('获取实习生信息失败')
  }
}

// 搜索
const handleSearch = () => {
  page.value = 1
  loadReports()
}

// 重置搜索
const resetSearch = () => {
  searchForm.weekDate = ''
  searchForm.status = ''
  page.value = 1
  loadReports()
}

// 分页大小变化
const handleSizeChange = (val) => {
  size.value = val
  page.value = 1
  loadReports()
}

// 当前页变化
const handleCurrentChange = (val) => {
  page.value = val
  loadReports()
}

// 查看周报详情
const handleViewReport = async (row) => {
  try {
    const response = await weeklyReportApi.getReportDetail(row.id)
    currentReport.value = response.data
    reportVisible.value = true
  } catch (error) {
    console.error('获取周报详情失败:', error)
    ElMessage.error('获取周报详情失败')
  }
}

// 评价周报
const handleEvaluateReport = (row) => {
  evaluateForm.id = row.id
  evaluateForm.weekDate = row.weekDate
  evaluateForm.evaluation = row.evaluation || ''
  evaluateVisible.value = true
}

// 提交评价
const submitEvaluation = async () => {
  try {
    if (evaluateFormRef.value) {
      await evaluateFormRef.value.validate()
    }
    
    submitting.value = true
    
    await weeklyReportApi.evaluateReport({
      id: evaluateForm.id,
      evaluation: evaluateForm.evaluation
    })
    
    ElMessage.success('评价提交成功')
    evaluateVisible.value = false
    loadReports()
    
    // 如果当前有打开的详情弹窗，也更新它
    if (reportVisible.value && currentReport.value.id === evaluateForm.id) {
      currentReport.value.status = 1
      currentReport.value.evaluation = evaluateForm.evaluation
    }
  } catch (error) {
    console.error('提交评价失败:', error)
    ElMessage.error('提交评价失败')
  } finally {
    submitting.value = false
  }
}

// 页面加载时获取数据
onMounted(() => {
  loadInternName()
  loadReports()
})
</script>

<style scoped>
.weekly-reports {
  padding: 20px;
}

.search-form {
  margin-bottom: 10px;
}

.pagination {
  margin-top: 20px;
  text-align: right;
}

.report-detail {
  padding: 10px;
}

.report-header {
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #eee;
}

.report-header .label {
  font-weight: bold;
  display: inline-block;
  width: 80px;
}

.report-section {
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #eee;
}

.report-section h4 {
  margin-bottom: 10px;
  color: #333;
  font-size: 16px;
}
</style>
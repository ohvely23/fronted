<template>
  <div class="job-management-container">
    <div class="page-header">
      <h2>岗位管理</h2>
      <el-button type="primary" @click="handleAddJob">
        <el-icon><Plus /></el-icon> 发布新岗位
      </el-button>
    </div>

    <el-card>
      <div class="search-form">
        <el-row :gutter="20">
          <el-col :span="6">
            <el-input v-model="searchForm.keyword" placeholder="请输入岗位名称关键词" clearable />
          </el-col>
          <el-col :span="4">
            <el-select v-model="searchForm.status" placeholder="岗位状态" clearable>
              <el-option label="全部" value="" />
              <el-option label="开放" value="1" />
              <el-option label="关闭" value="0" />
              <el-option label="已满" value="2" />
            </el-select>
          </el-col>
          <el-col :span="4">
            <el-button type="primary" @click="handleSearch">查询</el-button>
            <el-button @click="resetSearch">重置</el-button>
          </el-col>
        </el-row>
      </div>

      <el-table :data="jobList" border style="width: 100%; margin-top: 20px" v-loading="loading">
        <el-table-column prop="title" label="岗位名称" width="200" />
        <el-table-column prop="companyName" label="企业名称" width="180" />
        <el-table-column prop="salary" label="薪资范围" width="120" />
        <el-table-column prop="quota" label="招聘人数" width="100" />
        <el-table-column prop="remainingQuota" label="剩余名额" width="100" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)">
              {{ formatStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="publishTime" label="发布时间" width="180" />
        <el-table-column label="操作" width="240">
          <template #default="scope">
            <el-button size="small" @click="handleViewJob(scope.row)">查看</el-button>
            <el-button size="small" type="primary" @click="handleEditJob(scope.row)">编辑</el-button>
            <el-button 
              size="small" 
              :type="scope.row.status === 1 ? 'warning' : 'success'" 
              @click="handleChangeStatus(scope.row)"
            >
              {{ scope.row.status === 1 ? '关闭' : '开放' }}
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

    <!-- 岗位表单弹窗 -->
    <el-dialog 
      v-model="jobDialogVisible" 
      :title="jobForm.id ? '编辑岗位' : '发布新岗位'" 
      width="700px"
    >
      <el-form 
        ref="jobFormRef" 
        :model="jobForm" 
        :rules="jobRules" 
        label-width="100px"
        class="job-form"
      >
        <el-form-item label="岗位名称" prop="title">
          <el-input v-model="jobForm.title" placeholder="请输入岗位名称" />
        </el-form-item>
        <el-form-item label="薪资范围" prop="salary">
          <el-input v-model="jobForm.salary" placeholder="请输入薪资范围，如：3k-5k" />
        </el-form-item>
        <el-form-item label="招聘人数" prop="quota">
          <el-input v-model.number="jobForm.quota" type="number" min="1" placeholder="请输入招聘人数" />
        </el-form-item>
        <el-form-item label="岗位描述" prop="description">
          <el-input 
            v-model="jobForm.description" 
            type="textarea" 
            :rows="4" 
            placeholder="请输入岗位描述" 
          />
        </el-form-item>
        <el-form-item label="任职要求" prop="requirements">
          <el-input 
            v-model="jobForm.requirements" 
            type="textarea" 
            :rows="4" 
            placeholder="请输入任职要求" 
          />
        </el-form-item>
        <el-form-item label="岗位状态" prop="status" v-if="jobForm.id">
          <el-select v-model="jobForm.status" placeholder="请选择状态">
            <el-option label="开放" :value="1" />
            <el-option label="关闭" :value="0" />
            <el-option label="已满" :value="2" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="jobDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveJob" :loading="saving">保存</el-button>
      </template>
    </el-dialog>

    <!-- 岗位详情弹窗 -->
    <el-dialog 
      v-model="jobDetailVisible" 
      title="岗位详情" 
      width="800px"
    >
      <div class="job-detail">
        <h3>{{ jobDetail.title }}</h3>
        <div class="detail-info">
          <p><span class="label">企业名称：</span>{{ jobDetail.companyName }}</p>
          <p><span class="label">薪资范围：</span>{{ jobDetail.salary }}</p>
          <p><span class="label">招聘人数：</span>{{ jobDetail.quota }}人（剩余{{ jobDetail.remainingQuota }}人）</p>
          <p><span class="label">发布时间：</span>{{ jobDetail.publishTime }}</p>
          <p><span class="label">岗位状态：</span>{{ formatStatusText(jobDetail.status) }}</p>
        </div>
        <div class="detail-section">
          <h4>岗位描述</h4>
          <p>{{ jobDetail.description }}</p>
        </div>
        <div class="detail-section">
          <h4>任职要求</h4>
          <p>{{ jobDetail.requirements }}</p>
        </div>
        
        <div class="applicants-list" v-if="jobDetail.id">
          <h4>申请人列表 ({{ applicants.length }})</h4>
          <el-table :data="applicants" border style="width: 100%; margin-top: 10px;">
            <el-table-column prop="studentName" label="学生姓名" width="120" />
            <el-table-column prop="studentMajor" label="专业" width="120" />
            <el-table-column prop="applyTime" label="申请时间" width="180" />
            <el-table-column prop="status" label="状态" width="100">
              <template #default="scope">
                <el-tag :type="getApplicationStatusType(scope.row.status)">
                  {{ formatApplicationStatusText(scope.row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="100">
              <template #default="scope">
                <el-button size="small" @click="handleViewApplicant(scope.row)">查看</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </el-dialog>
    
    <!-- 申请人详情弹窗 -->
    <el-dialog 
      v-model="applicantDetailVisible" 
      title="申请人详情" 
      width="700px"
    >
      <div class="applicant-detail">
        <h4>基本信息</h4>
        <p><span class="label">姓名：</span>{{ currentApplicant.studentName }}</p>
        <p><span class="label">学校：</span>{{ currentApplicant.studentSchool }}</p>
        <p><span class="label">专业：</span>{{ currentApplicant.studentMajor }}</p>
        <p><span class="label">年级：</span>{{ currentApplicant.studentGrade }}</p>
        <p><span class="label">联系电话：</span>{{ currentApplicant.studentPhone }}</p>
        <p><span class="label">邮箱：</span>{{ currentApplicant.studentEmail }}</p>
        
        <div class="detail-section">
          <h4>自我介绍</h4>
          <p>{{ currentApplicant.selfIntroduction }}</p>
        </div>
        
        <div class="detail-section">
          <h4>实习期望</h4>
          <p>{{ currentApplicant.expectation }}</p>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { Plus } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { jobApi } from '@/api/company/job'
import { applicationApi } from '@/api/company/application'

// 分页参数
const page = ref(1)
const size = ref(10)
const total = ref(0)
const loading = ref(false)
const saving = ref(false)

// 搜索表单
const searchForm = reactive({
  keyword: '',
  status: ''
})

// 岗位列表
const jobList = ref([])

// 弹窗状态
const jobDialogVisible = ref(false)
const jobDetailVisible = ref(false)
const applicantDetailVisible = ref(false)

// 岗位表单
const jobForm = ref({
  title: '',
  salary: '',
  quota: 1,
  description: '',
  requirements: '',
  status: 1
})

// 岗位详情和申请人列表
const jobDetail = ref({})
const applicants = ref([])
const currentApplicant = ref({})

// 表单验证规则
const jobRules = {
  title: [
    { required: true, message: '请输入岗位名称', trigger: 'blur' },
    { max: 100, message: '岗位名称不能超过100个字符', trigger: 'blur' }
  ],
  salary: [
    { required: true, message: '请输入薪资范围', trigger: 'blur' }
  ],
  quota: [
    { required: true, message: '请输入招聘人数', trigger: 'blur' },
    { type: 'number', min: 1, message: '招聘人数不能小于1', trigger: 'blur' }
  ],
  description: [
    { required: true, message: '请输入岗位描述', trigger: 'blur' }
  ],
  requirements: [
    { required: true, message: '请输入任职要求', trigger: 'blur' }
  ]
}

// 表单引用
const jobFormRef = ref()

// 监听岗位详情变化，加载申请人列表
watch(() => jobDetail.value.id, (newVal) => {
  if (newVal) {
    loadApplicants(newVal)
  } else {
    applicants.value = []
  }
})

// 获取状态标签类型
const getStatusType = (status) => {
  switch (status) {
    case 1: return 'success'  // 绿色-开放
    case 0: return 'info'     // 灰色-关闭
    case 2: return 'warning'  // 黄色-已满
    default: return 'danger'  // 红色-未知
  }
}

// 格式化状态文本
const formatStatusText = (status) => {
  switch (status) {
    case 1: return '开放'
    case 0: return '关闭'
    case 2: return '已满'
    default: return '未知'
  }
}

// 获取申请状态标签类型
const getApplicationStatusType = (status) => {
  switch (status) {
    case 0: return 'info'     // 待处理
    case 1: return 'success'  // 已录用
    case 2: return 'warning'  // 面试中
    case 3: return 'danger'   // 已拒绝
    default: return 'info'
  }
}

// 格式化申请状态文本
const formatApplicationStatusText = (status) => {
  switch (status) {
    case 0: return '待处理'
    case 1: return '已录用'
    case 2: return '面试中'
    case 3: return '已拒绝'
    default: return '未知'
  }
}

// 获取岗位列表
const loadJobs = async () => {
  try {
    loading.value = true
    const params = {
      ...searchForm,
      page: page.value,
      size: size.value
    }
    const response = await jobApi.getJobs(params)
    jobList.value = response.data.records
    total.value = response.data.total
  } catch (error) {
    console.error('获取岗位列表失败:', error)
    ElMessage.error('获取岗位列表失败')
  } finally {
    loading.value = false
  }
}

// 获取岗位申请人
const loadApplicants = async (jobId) => {
  try {
    const response = await jobApi.getJobApplicants(jobId)
    applicants.value = response.data
  } catch (error) {
    console.error('获取岗位申请人失败:', error)
    ElMessage.error('获取岗位申请人失败')
  }
}

// 搜索
const handleSearch = () => {
  page.value = 1
  loadJobs()
}

// 重置搜索
const resetSearch = () => {
  searchForm.keyword = ''
  searchForm.status = ''
  page.value = 1
  loadJobs()
}

// 分页大小变化
const handleSizeChange = (val) => {
  size.value = val
  page.value = 1
  loadJobs()
}

// 当前页变化
const handleCurrentChange = (val) => {
  page.value = val
  loadJobs()
}

// 添加岗位
const handleAddJob = () => {
  jobForm.value = {
    title: '',
    salary: '',
    quota: 1,
    description: '',
    requirements: '',
    status: 1
  }
  jobDialogVisible.value = true
}

// 编辑岗位
const handleEditJob = async (row) => {
  try {
    const response = await jobApi.getJobDetail(row.id)
    jobForm.value = { ...response.data }
    jobDialogVisible.value = true
  } catch (error) {
    console.error('获取岗位详情失败:', error)
    ElMessage.error('获取岗位详情失败')
  }
}

// 查看岗位详情
const handleViewJob = async (row) => {
  try {
    const response = await jobApi.getJobDetail(row.id)
    jobDetail.value = response.data
    jobDetailVisible.value = true
  } catch (error) {
    console.error('获取岗位详情失败:', error)
    ElMessage.error('获取岗位详情失败')
  }
}

// 查看申请人详情
const handleViewApplicant = async (row) => {
  try {
    const response = await applicationApi.getApplicationDetail(row.id)
    currentApplicant.value = response.data
    applicantDetailVisible.value = true
  } catch (error) {
    console.error('获取申请人详情失败:', error)
    ElMessage.error('获取申请人详情失败')
  }
}

// 保存岗位
const handleSaveJob = async () => {
  try {
    if (jobFormRef.value) {
      await jobFormRef.value.validate()
    }
    
    saving.value = true
    
    if (jobForm.value.id) {
      // 编辑岗位
      await jobApi.updateJob(jobForm.value)
      ElMessage.success('岗位更新成功')
    } else {
      // 新增岗位
      await jobApi.createJob(jobForm.value)
      ElMessage.success('岗位发布成功')
    }
    jobDialogVisible.value = false
    loadJobs()
  } catch (error) {
    console.error('保存岗位失败:', error)
    ElMessage.error('保存岗位失败')
  } finally {
    saving.value = false
  }
}

// 更改岗位状态
const handleChangeStatus = async (row) => {
  const newStatus = row.status === 1 ? 0 : 1
  const statusText = newStatus === 1 ? '开放' : '关闭'
  
  try {
    await ElMessageBox.confirm(
      `确定要${statusText}该岗位吗？`,
      '确认操作',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    await jobApi.updateJobStatus(row.id, newStatus)
    ElMessage.success(`岗位已${statusText}`)
    loadJobs()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('更改岗位状态失败:', error)
      ElMessage.error('更改岗位状态失败')
    }
  }
}

// 页面加载时获取岗位列表
onMounted(() => {
  loadJobs()
})
</script>

<style scoped>
.job-management-container {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.search-form {
  margin-bottom: 10px;
}

.pagination {
  margin-top: 20px;
  text-align: right;
}

.job-form {
  margin-top: 20px;
}

.job-detail {
  padding: 10px;
}

.job-detail h3 {
  text-align: center;
  margin-bottom: 20px;
  color: #165DFF;
}

.detail-info {
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #eee;
}

.detail-info .label {
  font-weight: bold;
  display: inline-block;
  width: 100px;
}

.detail-section {
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #eee;
}

.detail-section h4 {
  margin-bottom: 10px;
  color: #333;
  font-size: 16px;
}

.applicants-list {
  margin-top: 20px;
}

.applicant-detail {
  padding: 10px;
}

.applicant-detail h4 {
  margin: 15px 0 10px;
  color: #333;
  font-size: 16px;
}

.applicant-detail .label {
  font-weight: bold;
  display: inline-block;
  width: 80px;
}
</style>
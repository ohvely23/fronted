<template>
  <div class="job-list-container">
    <div class="page-header">
      <h2>实习岗位列表</h2>
    </div>

    <el-card>
      <!-- 搜索筛选区 -->
      <div class="search-bar">
        <el-row :gutter="20">
          <el-col :span="6">
            <el-input v-model="searchForm.keyword" placeholder="岗位名称/企业名称" clearable />
          </el-col>
          <el-col :span="5">
            <el-select v-model="searchForm.category" placeholder="岗位类型" clearable>
              <el-option label="全部类型" value="" />
              <el-option label="技术开发" value="tech" />
              <el-option label="产品运营" value="product" />
              <el-option label="设计创意" value="design" />
              <el-option label="市场销售" value="marketing" />
            </el-select>
          </el-col>
          <el-col :span="5">
            <el-select v-model="searchForm.city" placeholder="工作城市" clearable>
              <el-option label="全部城市" value="" />
              <el-option label="北京" value="beijing" />
              <el-option label="上海" value="shanghai" />
              <el-option label="广州" value="guangzhou" />
              <el-option label="深圳" value="shenzhen" />
              <el-option label="远程" value="remote" />
            </el-select>
          </el-col>
          <el-col :span="4">
            <el-button type="primary" @click="handleSearch">搜索</el-button>
            <el-button @click="resetSearch">重置</el-button>
          </el-col>
        </el-row>
      </div>

      <!-- 岗位列表 -->
      <el-table 
        :data="jobList" 
        border 
        style="margin-top: 20px"
        v-loading="loading"
      >
        <el-table-column prop="title" label="岗位名称" width="200" />
        <el-table-column prop="companyName" label="企业名称" width="180" />
        <el-table-column prop="category" label="岗位类型" width="120" />
        <el-table-column prop="city" label="工作城市" width="120" />
        <el-table-column prop="salary" label="实习薪资" width="120" />
        <el-table-column prop="startDate" label="开始日期" width="140" />
        <el-table-column prop="endDate" label="结束日期" width="140" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.status === 'open' ? 'success' : 'info'">
              {{ scope.row.status === 'open' ? '可申请' : '已截止' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180">
          <template #default="scope">
            <el-button size="small" @click="handleViewDetail(scope.row.id)">查看详情</el-button>
            <el-button 
              size="small" 
              type="primary" 
              @click="handleApply(scope.row)"
              :disabled="scope.row.status !== 'open'"
            >
              申请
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

    <!-- 岗位详情弹窗 -->
    <el-dialog 
      v-model="detailVisible" 
      title="岗位详情" 
      width="700px"
      destroy-on-close
    >
      <div v-if="currentJob" class="job-detail">
        <el-row>
          <el-col :span="24">
            <h3>{{ currentJob.title }} - {{ currentJob.companyName }}</h3>
            <div class="job-meta">
              <span class="meta-tag">{{ currentJob.city }}</span>
              <span class="meta-tag">{{ currentJob.salary }}</span>
              <span class="meta-tag">{{ currentJob.category }}</span>
              <span class="meta-tag">发布时间: {{ currentJob.publishTime }}</span>
            </div>
          </el-col>
        </el-row>

        <el-divider content-position="left">岗位职责</el-divider>
        <div class="job-content">{{ currentJob.responsibilities }}</div>

        <el-divider content-position="left">任职要求</el-divider>
        <div class="job-content">{{ currentJob.requirements }}</div>

        <el-divider content-position="left">实习信息</el-divider>
        <el-row :gutter="20" class="job-info">
          <el-col :span="12">
            <p><span class="info-label">开始日期:</span> {{ currentJob.startDate }}</p>
            <p><span class="info-label">结束日期:</span> {{ currentJob.endDate }}</p>
          </el-col>
          <el-col :span="12">
            <p><span class="info-label">每周工时:</span> {{ currentJob.weeklyHours }}小时</p>
            <p><span class="info-label">招聘人数:</span> {{ currentJob.quota }}人</p>
          </el-col>
        </el-row>

        <el-divider content-position="left">企业信息</el-divider>
        <p><span class="info-label">企业名称:</span> {{ currentJob.companyName }}</p>
        <p><span class="info-label">企业规模:</span> {{ currentJob.companyScale }}</p>
        <p><span class="info-label">企业简介:</span> {{ currentJob.companyIntro }}</p>
      </div>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
        <el-button 
          type="primary" 
          @click="handleApply(currentJob)"
          v-if="currentJob?.status === 'open'"
        >
          申请该岗位
        </el-button>
      </template>
    </el-dialog>

    <!-- 申请岗位弹窗 -->
    <el-dialog 
      v-model="applyVisible" 
      title="申请岗位" 
      width="600px"
      destroy-on-close
    >
      <el-form 
        ref="applyFormRef" 
        :model="applyForm" 
        :rules="applyRules" 
        label-width="100px"
      >
        <el-form-item label="岗位名称" prop="jobTitle">
          <el-input v-model="applyForm.jobTitle" disabled />
        </el-form-item>
        <el-form-item label="企业名称" prop="companyName">
          <el-input v-model="applyForm.companyName" disabled />
        </el-form-item>
        <el-form-item label="个人优势" prop="advantages">
          <el-input 
            v-model="applyForm.advantages" 
            type="textarea" 
            :rows="4" 
            placeholder="请简述你的优势和相关经验（50-300字）" 
          />
        </el-form-item>
        <el-form-item label="实习时间" prop="availableTime">
          <el-input 
            v-model="applyForm.availableTime" 
            placeholder="请说明你能开始实习的时间和每周可实习天数" 
          />
        </el-form-item>
        <el-form-item label="上传简历" prop="resumeFile">
          <el-upload
            class="upload-resume"
            action=""
            :auto-upload="false"
            :on-change="handleFileChange"
            :file-list="fileList"
            accept=".pdf,.doc,.docx"
          >
            <el-button type="primary">选择文件</el-button>
            <template #tip>支持PDF、Word格式，大小不超过5MB</template>
          </el-upload>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="applyVisible = false">取消</el-button>
        <el-button 
          type="primary" 
          @click="submitApplication"
          :loading="submitting"
        >
          提交申请
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRouter, useRoute } from 'vue-router'
import { studentJobApi } from '@/api/student/job'

// 路由相关
const router = useRouter()
const route = useRoute()

// 状态管理
const loading = ref(false)
const submitting = ref(false)
const detailVisible = ref(false)
const applyVisible = ref(false)
const jobList = ref([])
const total = ref(0)
const currentJob = ref(null)
const fileList = ref([])

// 搜索表单
const searchForm = reactive({
  keyword: '',
  category: '',
  city: ''
})

// 分页参数
const pagination = reactive({
  page: 1,
  pageSize: 10
})

// 申请表单
const applyForm = reactive({
  jobId: '',
  jobTitle: '',
  companyName: '',
  advantages: '',
  availableTime: '',
  resumeFile: null
})

// 表单验证规则
const applyRules = {
  advantages: [
    { required: true, message: '请输入个人优势', trigger: 'blur' },
    { min: 50, max: 300, message: '请输入50-300字的内容', trigger: 'blur' }
  ],
  availableTime: [
    { required: true, message: '请说明可实习时间', trigger: 'blur' }
  ],
  resumeFile: [
    { required: true, message: '请上传简历', trigger: 'change' }
  ]
}

// 表单引用
const applyFormRef = ref(null)

// 监听路由参数（从企业详情页跳转）
watch(() => route.query.companyId, (val) => {
  if (val) {
    // 如果有企业ID参数，优先按企业筛选
    searchForm.companyId = val
    handleSearch()
  }
}, { immediate: true })

// 获取岗位列表
const getJobList = async () => {
  try {
    loading.value = true
    const params = {
      ...searchForm,
      page: pagination.page,
      pageSize: pagination.pageSize
    }
    const res = await studentJobApi.getJobList(params)
    jobList.value = res.data.records
    total.value = res.data.total
  } catch (error) {
    ElMessage.error('获取岗位列表失败')
    console.error(error)
  } finally {
    loading.value = false
  }
}

// 搜索处理
const handleSearch = () => {
  pagination.page = 1
  getJobList()
}

// 重置搜索
const resetSearch = () => {
  searchForm.keyword = ''
  searchForm.category = ''
  searchForm.city = ''
  pagination.page = 1
  getJobList()
}

// 分页处理
const handleSizeChange = (val) => {
  pagination.pageSize = val
  pagination.page = 1
  getJobList()
}

const handleCurrentChange = (val) => {
  pagination.page = val
  getJobList()
}

// 查看岗位详情
const handleViewDetail = async (id) => {
  try {
    const res = await studentJobApi.getJobDetail(id)
    currentJob.value = res.data
    detailVisible.value = true
  } catch (error) {
    ElMessage.error('获取岗位详情失败')
    console.error(error)
  }
}

// 处理申请
const handleApply = (job) => {
  applyForm.jobId = job.id
  applyForm.jobTitle = job.title
  applyForm.companyName = job.companyName
  applyForm.advantages = ''
  applyForm.availableTime = ''
  applyForm.resumeFile = null
  fileList.value = []
  applyVisible.value = true
}

// 文件上传处理
const handleFileChange = (file) => {
  // 验证文件大小
  if (file.size > 5 * 1024 * 1024) {
    ElMessage.error('文件大小不能超过5MB')
    fileList.value = []
    return
  }
  // 验证文件类型
  const ext = file.name.split('.').pop().toLowerCase()
  if (!['pdf', 'doc', 'docx'].includes(ext)) {
    ElMessage.error('只支持PDF、Word格式文件')
    fileList.value = []
    return
  }
  fileList.value = [file]
  applyForm.resumeFile = file.raw
}

// 提交申请
const submitApplication = async () => {
  try {
    await applyFormRef.value.validate()
    
    // 构建FormData
    const formData = new FormData()
    formData.append('jobId', applyForm.jobId)
    formData.append('advantages', applyForm.advantages)
    formData.append('availableTime', applyForm.availableTime)
    formData.append('resumeFile', applyForm.resumeFile)
    
    submitting.value = true
    await studentJobApi.applyJob(formData)
    ElMessage.success('申请提交成功')
    applyVisible.value = false
    // 刷新列表
    getJobList()
  } catch (error) {
    if (error.name !== 'ValidationError') {
      ElMessage.error('申请提交失败，请重试')
      console.error(error)
    }
  } finally {
    submitting.value = false
  }
}

// 页面加载时获取数据
onMounted(() => {
  getJobList()
})
</script>

<style scoped>
.job-list-container {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.search-bar {
  margin-bottom: 10px;
}

.pagination {
  margin-top: 20px;
  text-align: right;
}

.job-detail {
  padding: 10px 0;
}

.job-meta {
  margin: 15px 0;
}

.meta-tag {
  display: inline-block;
  background-color: #f5f7fa;
  padding: 3px 10px;
  border-radius: 4px;
  margin-right: 10px;
  margin-bottom: 5px;
  font-size: 14px;
}

.job-content {
  line-height: 1.8;
  white-space: pre-line; /* 保留换行 */
}

.job-info {
  margin-top: 10px;
}

.info-label {
  display: inline-block;
  width: 100px;
  font-weight: 500;
}

.upload-resume {
  margin-top: 5px;
}
</style>
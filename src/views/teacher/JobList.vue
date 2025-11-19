<template>
  <div class="job-list-container">
    <div class="page-header">
      <h2>岗位推荐管理</h2>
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
        <el-table-column 
          prop="status" 
          label="状态" 
          width="100"
        >
          <template #default="scope">
            <el-tag :type="scope.row.status === 'open' ? 'success' : 'info'">
              {{ scope.row.status === 'open' ? '可申请' : '已截止' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200">
          <template #default="scope">
            <el-button size="small" @click="handleViewDetail(scope.row.id)">查看详情</el-button>
            <el-button 
              size="small" 
              type="primary" 
              @click="handleRecommend(scope.row)"
            >
              推荐给学生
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
    </el-dialog>

    <!-- 推荐弹窗 -->
    <el-dialog 
      v-model="recommendVisible" 
      title="推荐岗位给学生" 
      width="600px"
      destroy-on-close
    >
      <el-form 
        ref="recommendFormRef" 
        :model="recommendForm" 
        :rules="recommendRules" 
        label-width="100px"
      >
        <el-form-item label="岗位名称" prop="jobTitle">
          <el-input v-model="recommendForm.jobTitle" disabled />
        </el-form-item>
        <el-form-item label="企业名称" prop="companyName">
          <el-input v-model="recommendForm.companyName" disabled />
        </el-form-item>
        <el-form-item label="推荐学生" prop="studentIds">
          <el-select 
            v-model="recommendForm.studentIds" 
            multiple 
            placeholder="选择学生" 
            clearable
            style="width: 100%;"
          >
            <el-option 
              v-for="student in studentList" 
              :key="student.id" 
              :label="student.name + '（' + student.studentId + '）'" 
              :value="student.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="推荐理由" prop="reason">
          <el-input 
            v-model="recommendForm.reason" 
            type="textarea" 
            :rows="4" 
            placeholder="请输入推荐理由（选填）" 
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="recommendVisible = false">取消</el-button>
        <el-button 
          type="primary" 
          @click="submitRecommendation"
          :loading="submitting"
        >
          提交推荐
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { teacherJobApi } from '@/api/teacher/job'
import { teacherStudentApi } from '@/api/teacher/student'
import { teacherRecommendationApi } from '@/api/teacher/recommendation'

// 状态管理
const loading = ref(false)
const detailVisible = ref(false)
const recommendVisible = ref(false)
const submitting = ref(false)
const jobList = ref([])
const total = ref(0)
const currentJob = ref(null)
const studentList = ref([])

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

// 推荐表单
const recommendForm = reactive({
  jobId: '',
  jobTitle: '',
  companyName: '',
  studentIds: [],
  reason: ''
})

// 表单验证规则
const recommendRules = {
  studentIds: [{ required: true, message: '请选择至少一名学生', trigger: 'blur' }]
}

// 表单引用
const recommendFormRef = ref(null)

// 获取岗位列表
const getJobList = async () => {
  try {
    loading.value = true
    const params = {
      ...searchForm,
      page: pagination.page,
      pageSize: pagination.pageSize
    }
    const res = await teacherJobApi.getJobList(params)
    jobList.value = res.data.records
    total.value = res.data.total
  } catch (error) {
    ElMessage.error('获取岗位列表失败')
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
    const res = await teacherJobApi.getJobDetail(id)
    currentJob.value = res.data
    detailVisible.value = true
  } catch (error) {
    ElMessage.error('获取岗位详情失败')
    console.error(error)
  }
}

// 推荐岗位
const handleRecommend = (job) => {
  recommendForm.jobId = job.id
  recommendForm.jobTitle = job.title
  recommendForm.companyName = job.companyName
  recommendForm.studentIds = []
  recommendForm.reason = ''
  recommendVisible.value = true
}

// 提交推荐
const submitRecommendation = async () => {
  try {
    await recommendFormRef.value.validate()
    submitting.value = true
    await teacherRecommendationApi.recommendJob({
      jobId: recommendForm.jobId,
      studentIds: recommendForm.studentIds,
      reason: recommendForm.reason
    })
    ElMessage.success('推荐成功')
    recommendVisible.value = false
  } catch (error) {
    if (error.name !== 'ValidationError') {
      ElMessage.error('推荐失败，请重试')
      console.error(error)
    }
  } finally {
    submitting.value = false
  }
}

// 页面加载时获取数据
onMounted(() => {
  getJobList()
  getStudentList()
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
</style>
<template>
  <div class="student-applications-container">
    <div class="page-header">
      <h2>学生实习申请管理</h2>
    </div>

    <el-card>
      <!-- 搜索筛选区 -->
      <div class="search-bar">
        <el-row :gutter="20">
          <el-col :span="5">
            <el-input v-model="searchForm.studentName" placeholder="学生姓名" clearable />
          </el-col>
          <el-col :span="5">
            <el-input v-model="searchForm.companyName" placeholder="企业名称" clearable />
          </el-col>
          <el-col :span="5">
            <el-input v-model="searchForm.jobTitle" placeholder="岗位名称" clearable />
          </el-col>
          <el-col :span="5">
            <el-select v-model="searchForm.status" placeholder="申请状态" clearable>
              <el-option label="全部状态" value="" />
              <el-option label="待审核" value="pending" />
              <el-option label="已同意" value="approved" />
              <el-option label="已拒绝" value="rejected" />
            </el-select>
          </el-col>
          <el-col :span="4">
            <el-button type="primary" @click="handleSearch">搜索</el-button>
            <el-button @click="resetSearch">重置</el-button>
          </el-col>
        </el-row>
      </div>

      <!-- 申请列表 -->
      <el-table 
        :data="applicationList" 
        border 
        style="margin-top: 20px"
        v-loading="loading"
      >
        <el-table-column prop="studentName" label="学生姓名" width="120" />
        <el-table-column prop="studentId" label="学号" width="120" />
        <el-table-column prop="companyName" label="企业名称" width="180" />
        <el-table-column prop="jobTitle" label="岗位名称" width="180" />
        <el-table-column prop="applyTime" label="申请时间" width="180" />
        <el-table-column 
          prop="status" 
          label="申请状态" 
          width="120"
        >
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220">
          <template #default="scope">
            <el-button size="small" @click="handleViewDetail(scope.row.id)">查看详情</el-button>
            <el-button 
              size="small" 
              type="success" 
              @click="handleApprove(scope.row)"
              :disabled="scope.row.status !== 'pending'"
            >
              同意
            </el-button>
            <el-button 
              size="small" 
              type="danger" 
              @click="handleReject(scope.row)"
              :disabled="scope.row.status !== 'pending'"
            >
              拒绝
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

    <!-- 申请详情弹窗 -->
    <el-dialog 
      v-model="detailVisible" 
      title="申请详情" 
      width="700px"
      destroy-on-close
    >
      <div v-if="currentApplication" class="application-detail">
        <el-row :gutter="20">
          <el-col :span="12">
            <h4>学生信息</h4>
            <p><span class="info-label">姓名：</span>{{ currentApplication.studentName }}</p>
            <p><span class="info-label">学号：</span>{{ currentApplication.studentId }}</p>
            <p><span class="info-label">专业：</span>{{ currentApplication.studentMajor }}</p>
            <p><span class="info-label">年级：</span>{{ currentApplication.studentGrade }}</p>
            <p><span class="info-label">联系电话：</span>{{ currentApplication.studentPhone }}</p>
            <p><span class="info-label">邮箱：</span>{{ currentApplication.studentEmail }}</p>
          </el-col>
          <el-col :span="12">
            <h4>岗位信息</h4>
            <p><span class="info-label">企业名称：</span>{{ currentApplication.companyName }}</p>
            <p><span class="info-label">岗位名称：</span>{{ currentApplication.jobTitle }}</p>
            <p><span class="info-label">工作城市：</span>{{ currentApplication.jobCity }}</p>
            <p><span class="info-label">实习薪资：</span>{{ currentApplication.jobSalary }}</p>
            <p><span class="info-label">开始日期：</span>{{ currentApplication.jobStartDate }}</p>
            <p><span class="info-label">结束日期：</span>{{ currentApplication.jobEndDate }}</p>
          </el-col>
        </el-row>

        <el-divider content-position="left">申请信息</el-divider>
        <p><span class="info-label">申请时间：</span>{{ currentApplication.applyTime }}</p>
        <p><span class="info-label">个人优势：</span>{{ currentApplication.advantages }}</p>
        <p><span class="info-label">可实习时间：</span>{{ currentApplication.availableTime }}</p>
        
        <el-divider content-position="left">简历预览</el-divider>
        <div class="resume-preview">
          <el-button 
            type="primary" 
            @click="handleDownloadResume"
            v-if="currentApplication.resumeUrl"
          >
            <el-icon><Download /></el-icon> 下载简历
          </el-button>
          <p v-else>未上传简历</p>
        </div>

        <el-divider content-position="left" v-if="currentApplication.status !== 'pending'">审核信息</el-divider>
        <div v-if="currentApplication.status !== 'pending'">
          <p><span class="info-label">审核状态：</span>
            <el-tag :type="getStatusType(currentApplication.status)">
              {{ getStatusText(currentApplication.status) }}
            </el-tag>
          </p>
          <p><span class="info-label">审核时间：</span>{{ currentApplication.auditTime }}</p>
          <p><span class="info-label">审核意见：</span>{{ currentApplication.auditOpinion }}</p>
        </div>
      </div>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
        <el-button 
          type="success" 
          @click="handleApprove(currentApplication)"
          v-if="currentApplication?.status === 'pending'"
        >
          同意申请
        </el-button>
        <el-button 
          type="danger" 
          @click="handleReject(currentApplication)"
          v-if="currentApplication?.status === 'pending'"
        >
          拒绝申请
        </el-button>
      </template>
    </el-dialog>

    <!-- 审核弹窗 -->
    <el-dialog 
      v-model="auditVisible" 
      :title="auditType === 'approve' ? '同意申请' : '拒绝申请'" 
      width="500px"
      destroy-on-close
    >
      <el-form 
        ref="auditFormRef" 
        :model="auditForm" 
        :rules="auditRules" 
        label-width="100px"
      >
        <el-form-item label="审核意见" prop="opinion">
          <el-input 
            v-model="auditForm.opinion" 
            type="textarea" 
            :rows="4" 
            placeholder="请输入审核意见" 
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="auditVisible = false">取消</el-button>
        <el-button 
          :type="auditType === 'approve' ? 'success' : 'danger'" 
          @click="submitAudit"
          :loading="submitting"
        >
          {{ auditType === 'approve' ? '确认同意' : '确认拒绝' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox, ElNotification } from 'element-plus'
import { Download } from '@element-plus/icons-vue'
import { teacherApplicationApi } from '@/api/teacher/application'

// 状态管理
const loading = ref(false)
const submitting = ref(false)
const detailVisible = ref(false)
const auditVisible = ref(false)
const applicationList = ref([])
const total = ref(0)
const currentApplication = ref(null)
const auditType = ref('') // 'approve' 或 'reject'

// 搜索表单
const searchForm = reactive({
  studentName: '',
  companyName: '',
  jobTitle: '',
  status: ''
})

// 分页参数
const pagination = reactive({
  page: 1,
  pageSize: 10
})

// 审核表单
const auditForm = reactive({
  applicationId: '',
  opinion: ''
})

// 表单验证规则
const auditRules = {
  opinion: [
    { required: true, message: '请输入审核意见', trigger: 'blur' },
    { min: 10, message: '审核意见至少10字', trigger: 'blur' }
  ]
}

// 表单引用
const auditFormRef = ref(null)

// 获取状态文本
const getStatusText = (status) => {
  const statusMap = {
    pending: '待审核',
    approved: '已同意',
    rejected: '已拒绝'
  }
  return statusMap[status] || '未知'
}

// 获取状态样式
const getStatusType = (status) => {
  const typeMap = {
    pending: 'info',
    approved: 'success',
    rejected: 'danger'
  }
  return typeMap[status] || 'info'
}

// 获取申请列表
const getApplicationList = async () => {
  try {
    loading.value = true
    const params = {
      ...searchForm,
      page: pagination.page,
      pageSize: pagination.pageSize
    }
    const res = await teacherApplicationApi.getApplicationList(params)
    applicationList.value = res.data.records
    total.value = res.data.total
  } catch (error) {
    ElMessage.error('获取申请列表失败')
    console.error(error)
  } finally {
    loading.value = false
  }
}

// 搜索处理
const handleSearch = () => {
  pagination.page = 1
  getApplicationList()
}

// 重置搜索
const resetSearch = () => {
  searchForm.studentName = ''
  searchForm.companyName = ''
  searchForm.jobTitle = ''
  searchForm.status = ''
  pagination.page = 1
  getApplicationList()
}

// 分页处理
const handleSizeChange = (val) => {
  pagination.pageSize = val
  pagination.page = 1
  getApplicationList()
}

const handleCurrentChange = (val) => {
  pagination.page = val
  getApplicationList()
}

// 查看申请详情
const handleViewDetail = async (id) => {
  try {
    const res = await teacherApplicationApi.getApplicationDetail(id)
    currentApplication.value = res.data
    detailVisible.value = true
  } catch (error) {
    ElMessage.error('获取申请详情失败')
    console.error(error)
  }
}

// 同意申请
const handleApprove = (application) => {
  auditType.value = 'approve'
  auditForm.applicationId = application.id
  auditForm.opinion = ''
  auditVisible.value = true
}

// 拒绝申请
const handleReject = (application) => {
  auditType.value = 'reject'
  auditForm.applicationId = application.id
  auditForm.opinion = ''
  auditVisible.value = true
}

// 提交审核
const submitAudit = async () => {
  try {
    await auditFormRef.value.validate()
    submitting.value = true
    await teacherApplicationApi.auditApplication({
      id: auditForm.applicationId,
      status: auditType.value === 'approve' ? 'approved' : 'rejected',
      opinion: auditForm.opinion
    })
    ElMessage.success(`${auditType.value === 'approve' ? '同意' : '拒绝'}申请成功`)
    auditVisible.value = false
    detailVisible.value = false
    getApplicationList()
  } catch (error) {
    if (error.name !== 'ValidationError') {
      ElMessage.error('审核操作失败，请重试')
      console.error(error)
    }
  } finally {
    submitting.value = false
  }
}

// 下载简历
const handleDownloadResume = () => {
  try {
    const link = document.createElement('a')
    link.href = currentApplication.value.resumeUrl
    link.download = `${currentApplication.value.studentName}_简历`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    ElNotification.success({
      title: '下载成功',
      message: '简历正在下载中'
    })
  } catch (error) {
    ElMessage.error('下载失败，请重试')
    console.error(error)
  }
}

// 页面加载时获取数据
onMounted(() => {
  getApplicationList()
})
</script>

<style scoped>
.student-applications-container {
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

.application-detail {
  padding: 10px 0;
}

.info-label {
  display: inline-block;
  width: 100px;
  font-weight: 500;
}

.resume-preview {
  margin-top: 10px;
}
</style>
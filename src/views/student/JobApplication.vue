<template>
  <div class="job-application-container">
    <div class="page-header">
      <h2>我的实习申请</h2>
    </div>

    <el-card>
      <el-table :data="applications" border>
        <el-table-column prop="id" label="申请ID" width="100" />
        <el-table-column prop="companyName" label="企业名称" width="200" />
        <el-table-column prop="jobTitle" label="岗位名称" width="200" />
        <el-table-column prop="applyTime" label="申请时间" width="180" />
        <el-table-column prop="status" label="状态" width="120">
          <template #default="scope">
            <el-tag 
              :type="statusTypeMap[scope.row.status]"
            >
              {{ scope.row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="feedback" label="企业反馈" />
        <el-table-column label="操作" width="180">
          <template #default="scope">
            <el-button 
              size="small" 
              type="text" 
              @click="viewJobDetail(scope.row.jobId)"
              v-if="scope.row.status !== '已拒绝'"
            >
              查看岗位
            </el-button>
            <el-button 
              size="small" 
              type="danger" 
              text 
              @click="handleCancelApplication(scope.row.id)"
              v-if="['待审核', '审核中'].includes(scope.row.status)"
            >
              取消申请
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.size"
        :total="pagination.total"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handlePageChange"
        style="margin-top: 15px; text-align: right;"
      />
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElConfirm } from 'element-plus'
import { useRouter } from 'vue-router'
// 修正API导入（与实际导出匹配）
import { studentJobApi } from '@/api/student/job'

const router = useRouter()

// 申请列表数据
const applications = ref([])
// 分页配置
const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

// 状态与标签类型映射
const statusTypeMap = {
  '待审核': 'info',
  '审核中': 'processing',
  '已通过': 'success',
  '已拒绝': 'danger'
}

// 获取我的申请列表
onMounted(async () => {
  try {
    const params = {
      page: pagination.value.page,
      size: pagination.value.size
    }

    const res = awaitstudentJobApi.getRecentApplications(params)
    applications.value = res.data.list
    pagination.value.total = res.data.total
  }catch (error) {
    ElMessage.error('获取申请列表失败：' + (error.response?.data?.msg || error.message))
  }
})

// 查看岗位详情
const viewJobDetail = (jobId) => {
  router.push(`/student/jobs/${jobId}`)
}

onMounted(async () => {
  // 从当前路由参数中获取jobId（假设路由路径为/student/jobs/:jobId）
  const jobId = route.params.jobId
  if (!jobId) {
    ElMessage.warning('未获取到岗位ID')
    return
  }

  try {
    // 调用studentJobApi中的getJobDetail函数，传入jobId
    const res = await studentJobApi.getJobDetail(jobId)
    jobDetail.value = res.data // 存储详情数据到响应式变量
  } catch (error) {
    console.error('获取岗位详情失败:', error)
    ElMessage.error('获取岗位详情失败，请重试')
  }
})

// 取消申请
const handleCancelApplication = (applicationId) => {
  ElConfirm('确定要取消该申请吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await cancelApplication(applicationId)
      ElMessage.success('申请已取消')
      fetchApplications() // 重新加载列表
    } catch (error) {
      ElMessage.error('取消失败：' + (error.response?.data?.msg || error.message))
    }
  }).catch(() => {
    // 取消操作
  })
}

// 分页事件
const handleSizeChange = (size) => {
  pagination.size = size
  fetchApplications()
}
const handlePageChange = (page) => {
  pagination.page = page
  fetchApplications()
}

// 初始化加载
onMounted(fetchApplications)
</script>

<style scoped>
.job-application-container {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #eee;
}

.el-table {
  margin-bottom: 15px;
}
</style>
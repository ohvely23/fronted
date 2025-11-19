<template>
  <div class="applications">
    <h2>求职管理</h2>
    <el-card>
      <div class="search-form">
        <el-row :gutter="20">
          <el-col :span="6">
            <el-input v-model="searchForm.studentName" placeholder="请输入学生姓名" clearable />
          </el-col>
          <el-col :span="6">
            <el-input v-model="searchForm.jobTitle" placeholder="请输入岗位名称" clearable />
          </el-col>
          <el-col :span="4">
            <el-select v-model="searchForm.status" placeholder="申请状态" clearable>
              <el-option label="全部" value="" />
              <el-option label="待处理" value="0" />
              <el-option label="已录用" value="1" />
              <el-option label="面试中" value="2" />
              <el-option label="已拒绝" value="3" />
            </el-select>
          </el-col>
          <el-col :span="4">
            <el-button type="primary" @click="handleSearch">查询</el-button>
            <el-button @click="resetSearch">重置</el-button>
          </el-col>
        </el-row>
      </div>

      <el-table :data="applications" border style="width: 100%; margin-top: 20px" v-loading="loading">
        <el-table-column prop="studentName" label="学生姓名" width="120" />
        <el-table-column prop="studentMajor" label="专业" width="120" />
        <el-table-column prop="studentGrade" label="年级" width="100" />
        <el-table-column prop="jobTitle" label="岗位名称" width="180" />
        <el-table-column prop="applyTime" label="申请时间" width="180" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)">
              {{ formatStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="240">
          <template #default="scope">
            <el-button size="small" @click="handleViewApplication(scope.row)">查看详情</el-button>
            <el-button 
              size="small" 
              type="success" 
              @click="handleUpdateStatus(scope.row, 1)"
              v-if="scope.row.status === 0 || scope.row.status === 2"
            >
              录用
            </el-button>
            <el-button 
              size="small" 
              type="warning" 
              @click="handleUpdateStatus(scope.row, 2)"
              v-if="scope.row.status === 0"
            >
              面试
            </el-button>
            <el-button 
              size="small" 
              type="danger" 
              @click="handleUpdateStatus(scope.row, 3)"
              v-if="scope.row.status === 0 || scope.row.status === 2"
            >
              拒绝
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

    <!-- 申请详情弹窗 -->
    <el-dialog 
      v-model="applicationDetailVisible" 
      title="申请详情" 
      width="800px"
    >
      <div class="application-detail">
        <el-row :gutter="20">
          <el-col :span="12">
            <h4>学生信息</h4>
            <p><span class="label">姓名：</span>{{ currentApplication.studentName }}</p>
            <p><span class="label">学校：</span>{{ currentApplication.studentSchool }}</p>
            <p><span class="label">专业：</span>{{ currentApplication.studentMajor }}</p>
            <p><span class="label">年级：</span>{{ currentApplication.studentGrade }}</p>
            <p><span class="label">联系电话：</span>{{ currentApplication.studentPhone }}</p>
            <p><span class="label">邮箱：</span>{{ currentApplication.studentEmail }}</p>
          </el-col>
          <el-col :span="12">
            <h4>岗位信息</h4>
            <p><span class="label">岗位名称：</span>{{ currentApplication.jobTitle }}</p>
            <p><span class="label">企业名称：</span>{{ currentApplication.companyName }}</p>
            <p><span class="label">薪资范围：</span>{{ currentApplication.jobSalary }}</p>
            <p><span class="label">申请时间：</span>{{ currentApplication.applyTime }}</p>
            <p><span class="label">当前状态：</span>
              <el-tag :type="getStatusType(currentApplication.status)">
                {{ formatStatusText(currentApplication.status) }}
              </el-tag>
            </p>
          </el-col>
        </el-row>
        
        <div class="detail-section">
          <h4>自我介绍</h4>
          <p>{{ currentApplication.selfIntroduction }}</p>
        </div>
        
        <div class="detail-section">
          <h4>实习期望</h4>
          <p>{{ currentApplication.expectation }}</p>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { applicationApi } from '@/api/company/application'

// 分页参数
const page = ref(1)
const size = ref(10)
const total = ref(0)
const loading = ref(false)

// 搜索表单
const searchForm = reactive({
  studentName: '',
  jobTitle: '',
  status: ''
})

// 申请列表
const applications = ref([])

// 弹窗状态和当前申请详情
const applicationDetailVisible = ref(false)
const currentApplication = ref({})

// 获取状态标签类型
const getStatusType = (status) => {
  switch (status) {
    case 0: return 'info'     // 待处理
    case 1: return 'success'  // 已录用
    case 2: return 'warning'  // 面试中
    case 3: return 'danger'   // 已拒绝
    default: return 'info'
  }
}

// 格式化状态文本
const formatStatusText = (status) => {
  switch (status) {
    case 0: return '待处理'
    case 1: return '已录用'
    case 2: return '面试中'
    case 3: return '已拒绝'
    default: return '未知'
  }
}

// 获取申请列表
const loadApplications = async () => {
  try {
    loading.value = true
    const params = {
      ...searchForm,
      page: page.value,
      size: size.value
    }
    const response = await applicationApi.getApplications(params)
    applications.value = response.data.records
    total.value = response.data.total
  } catch (error) {
    console.error('获取申请列表失败:', error)
    ElMessage.error('获取申请列表失败')
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  page.value = 1
  loadApplications()
}

// 重置搜索
const resetSearch = () => {
  searchForm.studentName = ''
  searchForm.jobTitle = ''
  searchForm.status = ''
  page.value = 1
  loadApplications()
}

// 分页大小变化
const handleSizeChange = (val) => {
  size.value = val
  page.value = 1
  loadApplications()
}

// 当前页变化
const handleCurrentChange = (val) => {
  page.value = val
  loadApplications()
}

// 查看申请详情
const handleViewApplication = async (row) => {
  try {
    const response = await applicationApi.getApplicationDetail(row.id)
    currentApplication.value = response.data
    applicationDetailVisible.value = true
  } catch (error) {
    console.error('获取申请详情失败:', error)
    ElMessage.error('获取申请详情失败')
  }
}

// 更新申请状态
const handleUpdateStatus = async (row, status) => {
  const statusText = formatStatusText(status)
  
  try {
    await ElMessageBox.confirm(
      `确定要将该申请状态改为${statusText}吗？`,
      '确认操作',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    await applicationApi.updateApplicationStatus(row.id, status)
    ElMessage.success(`申请已${statusText}`)
    loadApplications()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('更新申请状态失败:', error)
      ElMessage.error('更新申请状态失败')
    }
  }
}

onMounted(() => {
  loadApplications()
})
</script>

<style scoped>
.applications {
  padding: 20px;
}

.search-form {
  margin-bottom: 10px;
}

.pagination {
  margin-top: 20px;
  text-align: right;
}

.application-detail {
  padding: 10px;
}

.application-detail h4 {
  margin: 15px 0 10px;
  color: #333;
  font-size: 16px;
}

.label {
  font-weight: bold;
  display: inline-block;
  width: 80px;
}

.detail-section {
  margin-top: 20px;
  padding-top: 10px;
  border-top: 1px solid #eee;
}
</style>
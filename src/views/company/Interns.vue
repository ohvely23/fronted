<template>
  <div class="interns-management">
    <h2>实习生管理</h2>
    <el-card>
      <div class="search-form">
        <el-row :gutter="20">
          <el-col :span="6">
            <el-input v-model="searchForm.studentName" placeholder="请输入实习生姓名" clearable />
          </el-col>
          <el-col :span="6">
            <el-select v-model="searchForm.jobId" placeholder="所属岗位" clearable>
              <el-option label="全部岗位" value="" />
              <el-option 
                v-for="job in jobList" 
                :key="job.id" 
                :label="job.title" 
                :value="job.id" 
              />
            </el-select>
          </el-col>
          <el-col :span="4">
            <el-button type="primary" @click="handleSearch">查询</el-button>
            <el-button @click="resetSearch">重置</el-button>
          </el-col>
        </el-row>
      </div>

      <el-table :data="interns" border style="width: 100%; margin-top: 20px" v-loading="loading">
        <el-table-column prop="studentName" label="姓名" width="120" />
        <el-table-column prop="studentMajor" label="专业" width="120" />
        <el-table-column prop="studentGrade" label="年级" width="100" />
        <el-table-column prop="jobTitle" label="岗位名称" width="180" />
        <el-table-column prop="startDate" label="开始日期" width="160" />
        <el-table-column prop="endDate" label="结束日期" width="160" />
        <el-table-column prop="status" label="实习状态" width="120">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)">
              {{ formatStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280">
          <template #default="scope">
            <el-button size="small" @click="handleViewDetail(scope.row)">查看详情</el-button>
            <el-button size="small" type="primary" @click="handleViewWeekly(scope.row)">查看周报</el-button>
            <el-button size="small" type="success" @click="handleEvaluate(scope.row)">评价学生</el-button>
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

    <!-- 实习生详情弹窗 -->
    <el-dialog 
      v-model="detailVisible" 
      title="实习生详情" 
      width="700px"
    >
      <div class="intern-detail">
        <h4>基本信息</h4>
        <p><span class="label">姓名：</span>{{ currentIntern.studentName }}</p>
        <p><span class="label">学校：</span>{{ currentIntern.studentSchool }}</p>
        <p><span class="label">专业：</span>{{ currentIntern.studentMajor }}</p>
        <p><span class="label">年级：</span>{{ currentIntern.studentGrade }}</p>
        <p><span class="label">联系电话：</span>{{ currentIntern.studentPhone }}</p>
        <p><span class="label">邮箱：</span>{{ currentIntern.studentEmail }}</p>
        <p><span class="label">导师：</span>{{ currentIntern.teacherName }}</p>
        
        <div class="detail-section">
          <h4>实习信息</h4>
          <p><span class="label">岗位名称：</span>{{ currentIntern.jobTitle }}</p>
          <p><span class="label">开始日期：</span>{{ currentIntern.startDate }}</p>
          <p><span class="label">结束日期：</span>{{ currentIntern.endDate }}</p>
          <p><span class="label">实习状态：</span>
            <el-tag :type="getStatusType(currentIntern.status)">
              {{ formatStatusText(currentIntern.status) }}
            </el-tag>
          </p>
        </div>
        
        <div class="detail-section">
          <h4>导师评价</h4>
          <p>{{ currentIntern.teacherEvaluation || '暂无评价' }}</p>
        </div>
        
        <div class="detail-section">
          <h4>企业评价</h4>
          <p>{{ currentIntern.companyEvaluation || '暂无评价' }}</p>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { internApi } from '@/api/company/intern'
import { jobApi } from '@/api/company/job'

// 分页参数
const page = ref(1)
const size = ref(10)
const total = ref(0)
const loading = ref(false)

// 搜索表单
const searchForm = reactive({
  studentName: '',
  jobId: ''
})

// 实习生列表和企业岗位列表
const interns = ref([])
const jobList = ref([])

// 弹窗状态和当前实习生信息
const detailVisible = ref(false)
const currentIntern = ref({})

// 获取状态标签类型
const getStatusType = (status) => {
  switch (status) {
    case 1: return 'success'  // 实习中
    case 2: return 'warning'  // 已延期
    case 3: return 'info'     // 已结束
    default: return 'info'    // 未知
  }
}

// 格式化状态文本
const formatStatusText = (status) => {
  switch (status) {
    case 1: return '实习中'
    case 2: return '已延期'
    case 3: return '已结束'
    default: return '未知'
  }
}

// 获取实习生列表
const loadInterns = async () => {
  try {
    loading.value = true
    const params = {
      ...searchForm,
      page: page.value,
      size: size.value
    }
    const response = await internApi.getInterns(params)
    interns.value = response.data.records
    total.value = response.data.total
  } catch (error) {
    console.error('获取实习生列表失败:', error)
    ElMessage.error('获取实习生列表失败')
  } finally {
    loading.value = false
  }
}

// 获取企业岗位列表
const loadJobs = async () => {
  try {
    const response = await jobApi.getCompanyJobs()
    jobList.value = response.data
  } catch (error) {
    console.error('获取企业岗位列表失败:', error)
    ElMessage.error('获取企业岗位列表失败')
  }
}

// 搜索
const handleSearch = () => {
  page.value = 1
  loadInterns()
}

// 重置搜索
const resetSearch = () => {
  searchForm.studentName = ''
  searchForm.jobId = ''
  page.value = 1
  loadInterns()
}

// 分页大小变化
const handleSizeChange = (val) => {
  size.value = val
  page.value = 1
  loadInterns()
}

// 当前页变化
const handleCurrentChange = (val) => {
  page.value = val
  loadInterns()
}

// 查看实习生详情
const handleViewDetail = async (row) => {
  try {
    const response = await internApi.getInternDetail(row.id)
    currentIntern.value = response.data
    detailVisible.value = true
  } catch (error) {
    console.error('获取实习生详情失败:', error)
    ElMessage.error('获取实习生详情失败')
  }
}

// 查看周报
const handleViewWeekly = (row) => {
  // 跳转到周报页面，并传递实习生ID
  window.location.href = `/weekly-reports?internId=${row.id}`
}

// 评价学生
const handleEvaluate = (row) => {
  // 跳转到评价页面，并传递实习生ID
  window.location.href = `/student-evaluation?internId=${row.id}`
}

// 页面加载时获取数据
onMounted(() => {
  loadInterns()
  loadJobs()
})
</script>

<style scoped>
.interns-management {
  padding: 20px;
}

.search-form {
  margin-bottom: 10px;
}

.pagination {
  margin-top: 20px;
  text-align: right;
}

.intern-detail {
  padding: 10px;
}

.intern-detail h4 {
  margin: 15px 0 10px;
  color: #333;
  font-size: 16px;
}

.label {
  font-weight: bold;
  display: inline-block;
  width: 100px;
}

.detail-section {
  margin-top: 20px;
  padding-top: 10px;
  border-top: 1px solid #eee;
}
</style>
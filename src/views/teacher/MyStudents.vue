<template>
  <div class="my-students-container">
    <div class="page-header">
      <h2>我的学生</h2>
    </div>

    <el-card>
      <!-- 搜索筛选区 -->
      <div class="search-bar">
        <el-row :gutter="20">
          <el-col :span="6">
            <el-input v-model="searchForm.name" placeholder="学生姓名" clearable />
          </el-col>
          <el-col :span="5">
            <el-select v-model="searchForm.internshipStatus" placeholder="实习状态" clearable>
              <el-option label="全部状态" value="" />
              <el-option label="未开始实习" value="not_started" />
              <el-option label="正在实习" value="in_progress" />
              <el-option label="已完成实习" value="completed" />
            </el-select>
          </el-col>
          <el-col :span="5">
            <el-select v-model="searchForm.major" placeholder="专业" clearable>
              <el-option label="全部专业" value="" />
              <el-option label="计算机科学" value="computer_science" />
              <el-option label="软件工程" value="software_engineering" />
              <el-option label="数据科学" value="data_science" />
              <el-option label="电子信息" value="electronic_info" />
            </el-select>
          </el-col>
          <el-col :span="4">
            <el-button type="primary" @click="handleSearch">搜索</el-button>
            <el-button @click="resetSearch">重置</el-button>
          </el-col>
        </el-row>
      </div>

      <!-- 学生列表 -->
      <el-table 
        :data="studentList" 
        border 
        style="margin-top: 20px"
        v-loading="loading"
      >
        <el-table-column prop="studentId" label="学号" width="120" />
        <el-table-column prop="name" label="姓名" width="100" />
        <el-table-column prop="major" label="专业" width="150" />
        <el-table-column prop="grade" label="年级" width="100" />
        <el-table-column prop="internshipStatus" label="实习状态" width="140">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.internshipStatus)">
              {{ getStatusText(scope.row.internshipStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="companyName" label="实习企业" width="180" />
        <el-table-column prop="latestReportTime" label="最新周报" width="160">
          <template #default="scope">
            <span v-if="scope.row.latestReportTime">{{ scope.row.latestReportTime }}</span>
            <span v-else class="text-gray">未提交</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200">
          <template #default="scope">
            <el-button size="small" @click="handleViewDetail(scope.row.id)">详情</el-button>
            <el-button size="small" type="primary" @click="handleViewReports(scope.row.id)">查看周报</el-button>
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

    <!-- 学生详情弹窗 -->
    <el-dialog 
      v-model="detailVisible" 
      title="学生详情" 
      width="700px"
      destroy-on-close
    >
      <div v-if="currentStudent" class="student-detail">
        <el-row :gutter="20">
          <el-col :span="10">
            <el-avatar 
              :src="currentStudent.avatar || defaultAvatar" 
              size="100" 
              class="student-avatar"
            />
            <div class="student-basic">
              <h3>{{ currentStudent.name }}（{{ currentStudent.studentId }}）</h3>
              <p>专业：{{ currentStudent.major }} | 年级：{{ currentStudent.grade }}</p>
              <p>联系电话：{{ currentStudent.phone }}</p>
              <p>邮箱：{{ currentStudent.email }}</p>
            </div>
          </el-col>
          <el-col :span="14">
            <div class="internship-info">
              <h4>实习信息</h4>
              <p v-if="currentStudent.internshipStatus === 'in_progress'">
                <span class="info-label">企业名称：</span>{{ currentStudent.companyName }}
              </p>
              <p v-if="currentStudent.internshipStatus === 'in_progress'">
                <span class="info-label">岗位名称：</span>{{ currentStudent.jobTitle }}
              </p>
              <p v-if="currentStudent.internshipStatus === 'in_progress' || currentStudent.internshipStatus === 'completed'">
                <span class="info-label">开始时间：</span>{{ currentStudent.internshipStart }}
              </p>
              <p v-if="currentStudent.internshipStatus === 'completed'">
                <span class="info-label">结束时间：</span>{{ currentStudent.internshipEnd }}
              </p>
              <p>
                <span class="info-label">实习状态：</span>
                <el-tag :type="getStatusType(currentStudent.internshipStatus)">
                  {{ getStatusText(currentStudent.internshipStatus) }}
                </el-tag>
              </p>
            </div>
          </el-col>
        </el-row>

        <el-divider content-position="left">实习进度</el-divider>
        <el-progress 
          :percentage="currentStudent.internshipProgress || 0" 
          stroke-width="8"
        />
        <div class="progress-text">
          <span>已完成 {{ currentStudent.completedWeeks || 0 }} 周 / 共 {{ currentStudent.totalWeeks || 0 }} 周</span>
        </div>

        <el-divider content-position="left">周报提交情况</el-divider>
        <el-table :data="currentStudent.reportRecords" border size="small">
          <el-table-column prop="reportWeek" label="周次" width="80" />
          <el-table-column prop="submitTime" label="提交时间" width="160" />
          <el-table-column prop="status" label="状态" width="100">
            <template #default="scope">
              <el-tag :type="getReportStatusType(scope.row.status)">
                {{ getReportStatusText(scope.row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="100">
            <template #default="scope">
              <el-button size="small" @click="handleViewSingleReport(scope.row.id)">查看</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { teacherStudentApi } from '@/api/teacher/student'

// 状态管理
const loading = ref(false)
const detailVisible = ref(false)
const studentList = ref([])
const total = ref(0)
const currentStudent = ref(null)
const defaultAvatar = 'https://cube.elemecdn.com/3/7c/3ea6beec643bed48b946710c933jpeg.jpeg'

// 搜索表单
const searchForm = reactive({
  name: '',
  internshipStatus: '',
  major: ''
})

// 分页参数
const pagination = reactive({
  page: 1,
  pageSize: 10
})

// 获取状态文本
const getStatusText = (status) => {
  const statusMap = {
    not_started: '未开始实习',
    in_progress: '正在实习',
    completed: '已完成实习'
  }
  return statusMap[status] || '未知'
}

// 获取状态样式
const getStatusType = (status) => {
  const typeMap = {
    not_started: 'info',
    in_progress: 'primary',
    completed: 'success'
  }
  return typeMap[status] || 'info'
}

// 获取周报状态文本
const getReportStatusText = (status) => {
  const statusMap = {
    submitted: '已提交',
    approved: '已通过',
    rejected: '已驳回'
  }
  return statusMap[status] || '未知'
}

// 获取周报状态样式
const getReportStatusType = (status) => {
  const typeMap = {
    submitted: 'primary',
    approved: 'success',
    rejected: 'danger'
  }
  return typeMap[status] || 'info'
}

// 获取学生列表
const getStudentList = async () => {
  try {
    loading.value = true
    const params = {
      ...searchForm,
      page: pagination.page,
      pageSize: pagination.pageSize
    }
    const res = await teacherStudentApi.getStudentList(params)
    studentList.value = res.data.records
    total.value = res.data.total
  } catch (error) {
    ElMessage.error('获取学生列表失败')
    console.error(error)
  } finally {
    loading.value = false
  }
}

// 搜索处理
const handleSearch = () => {
  pagination.page = 1
  getStudentList()
}

// 重置搜索
const resetSearch = () => {
  searchForm.name = ''
  searchForm.internshipStatus = ''
  searchForm.major = ''
  pagination.page = 1
  getStudentList()
}

// 分页处理
const handleSizeChange = (val) => {
  pagination.pageSize = val
  pagination.page = 1
  getStudentList()
}

const handleCurrentChange = (val) => {
  pagination.page = val
  getStudentList()
}

// 查看学生详情
const handleViewDetail = async (id) => {
  try {
    const res = await teacherStudentApi.getStudentDetail(id)
    currentStudent.value = res.data
    detailVisible.value = true
  } catch (error) {
    ElMessage.error('获取学生详情失败')
    console.error(error)
  }
}

// 查看学生周报
const handleViewReports = (studentId) => {
  // 实际项目中可跳转到周报列表页
  ElMessage.info(`查看学生${studentId}的周报列表`)
}

// 查看单篇周报
const handleViewSingleReport = (reportId) => {
  // 实际项目中可跳转到周报详情页
  ElMessage.info(`查看周报${reportId}详情`)
}

// 页面加载时获取数据
onMounted(() => {
  getStudentList()
})
</script>

<style scoped>
.my-students-container {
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

.text-gray {
  color: #999;
}

.student-detail {
  padding: 10px 0;
}

.student-avatar {
  margin-bottom: 15px;
}

.student-basic {
  margin-bottom: 20px;
}

.internship-info {
  background-color: #f5f7fa;
  padding: 15px;
  border-radius: 4px;
  height: fit-content;
}

.info-label {
  display: inline-block;
  width: 100px;
  font-weight: 500;
}

.progress-text {
  text-align: right;
  margin-top: 5px;
  font-size: 14px;
  color: #666;
}
</style>
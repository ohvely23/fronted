<template>
  <div class="dashboard">
    <h2>企业中心</h2>
    <el-row :gutter="20">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-info">
            <p class="stat-label">总岗位数</p>
            <p class="stat-value">{{ totalJobs }}</p>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-info">
            <p class="stat-label">开放岗位</p>
            <p class="stat-value">{{ activeJobs }}</p>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-info">
            <p class="stat-label">收到申请</p>
            <p class="stat-value">{{ totalApplications }}</p>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-info">
            <p class="stat-label">当前实习生</p>
            <p class="stat-value">{{ currentInterns }}</p>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px;">
      <el-col :span="12">
        <el-card>
          <div slot="header">近期申请</div>
          <el-table :data="recentApplications" border style="width: 100%;">
            <el-table-column prop="studentName" label="学生姓名" width="120" />
            <el-table-column prop="jobTitle" label="岗位名称" width="180" />
            <el-table-column prop="applyTime" label="申请时间" width="180" />
            <el-table-column prop="status" label="状态" width="100">
              <template #default="scope">
                <el-tag :type="getStatusType(scope.row.status)">
                  {{ formatStatusText(scope.row.status) }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <div slot="header">岗位数据</div>
          <el-chart :option="jobChartOption" height="300px"></el-chart>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { dashboardApi } from '@/api/company/dashboard'

// 统计数据
const totalJobs = ref(0)
const activeJobs = ref(0)
const totalApplications = ref(0)
const currentInterns = ref(0)

// 近期申请
const recentApplications = ref([])

// 图表数据
const jobChartOption = ref({
  title: {
    text: '岗位申请分布',
    left: 'center'
  },
  tooltip: {
    trigger: 'item'
  },
  legend: {
    orient: 'vertical',
    left: 'left'
  },
  series: [
    {
      name: '申请数量',
      type: 'pie',
      radius: '70%',
      data: [],
      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: 'rgba(0, 0, 0, 0.5)'
        }
      }
    }
  ]
})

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

// 获取仪表盘数据
const getDashboardData = async () => {
  try {
    const response = await dashboardApi.getDashboardStats()
    const data = response.data
    
    // 更新统计数据
    totalJobs.value = data.totalJobs
    activeJobs.value = data.activeJobs
    totalApplications.value = data.totalApplications
    currentInterns.value = data.currentInterns
    
    // 更新近期申请
    recentApplications.value = data.recentApplications
    
    // 更新图表数据
    jobChartOption.value.series[0].data = data.jobApplicationStats
  } catch (error) {
    console.error('获取仪表盘数据失败:', error)
    ElMessage.error('获取仪表盘数据失败')
  }
}

onMounted(() => {
  getDashboardData()
})
</script>

<style scoped>
.dashboard {
  padding: 20px;
}

.stat-card {
  height: 100%;
}

.stat-info {
  text-align: center;
  padding: 20px 0;
}

.stat-label {
  color: #666;
  font-size: 14px;
  margin-bottom: 10px;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #165DFF;
}
</style>
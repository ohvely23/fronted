<template>
  <div class="dashboard-container">
    <div class="page-header">
      <h2>教师工作台</h2>
    </div>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-label">负责学生总数</div>
            <div class="stat-value">{{ stats.totalStudents }}</div>
            <div class="stat-desc">较上月 <span class="text-green">+{{ stats.studentsGrowth }}%</span></div>
          </div>
          <div class="stat-icon">
            <el-icon><UserFilled /></el-icon>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-label">已实习学生</div>
            <div class="stat-value">{{ stats.internshipStudents }}</div>
            <div class="stat-desc">实习率 {{ (stats.internshipRate * 100).toFixed(1) }}%</div>
          </div>
          <div class="stat-icon">
            <el-icon><Briefcase /></el-icon>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-label">待审核周报</div>
            <div class="stat-value">{{ stats.pendingReports }}</div>
            <div class="stat-desc">需在 <span class="text-red">3天内</span> 完成审核</div>
          </div>
          <div class="stat-icon">
            <el-icon><Document /></el-icon>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-label">岗位申请数</div>
            <div class="stat-value">{{ stats.totalApplications }}</div>
            <div class="stat-desc">本周新增 {{ stats.weeklyApplications }}</div>
          </div>
          <div class="stat-icon">
            <el-icon><Ticket /></el-icon>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图表与列表区域 -->
    <el-row :gutter="20" class="content-row">
      <!-- 实习状态分布 -->
      <el-col :span="10">
        <el-card>
          <div slot="header">学生实习状态分布</div>
          <div class="chart-container">
            <el-progress 
              v-for="(item, index) in statusDistribution" 
              :key="index"
              :percentage="item.percentage"
              :label="`${item.label} (${item.count})`"
              :stroke-width="8"
              style="margin-bottom: 15px"
            />
          </div>
        </el-card>
      </el-col>

      <!-- 待处理任务 -->
      <el-col :span="14">
        <el-card>
          <div slot="header">
            待处理任务
            <el-button type="text" size="small" class="more-btn" @click="handleViewAllTasks">查看全部</el-button>
          </div>
          <el-table :data="pendingTasks" border>
            <el-table-column prop="title" label="任务名称" width="300" />
            <el-table-column prop="relatedStudent" label="关联学生" width="150" />
            <el-table-column prop="deadline" label="截止时间" width="160" />
            <el-table-column label="操作" width="120">
              <template #default="scope">
                <el-button size="small" type="primary" @click="handleProcessTask(scope.row)">处理</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { UserFilled, Briefcase, Document, Ticket } from '@element-plus/icons-vue'
import { teacherDashboardApi } from '@/api/teacher/dashboard'

// 统计数据
const stats = ref({
  totalStudents: 0,
  studentsGrowth: 0,
  internshipStudents: 0,
  internshipRate: 0,
  pendingReports: 0,
  totalApplications: 0,
  weeklyApplications: 0
})

// 状态分布
const statusDistribution = ref([
  { label: '已落实实习', count: 0, percentage: 0 },
  { label: '正在申请中', count: 0, percentage: 0 },
  { label: '未开始实习', count: 0, percentage: 0 },
  { label: '已完成实习', count: 0, percentage: 0 }
])

// 待处理任务
const pendingTasks = ref([])

// 获取仪表盘数据
const getDashboardData = async () => {
  try {
    const res = await teacherDashboardApi.getStats()
    stats.value = res.data.stats
    statusDistribution.value = res.data.statusDistribution
    pendingTasks.value = res.data.pendingTasks
  } catch (error) {
    ElMessage.error('获取仪表盘数据失败')
    console.error(error)
  }
}

// 查看全部任务
const handleViewAllTasks = () => {
  // 实际项目中可跳转到任务列表页
  ElMessage.info('跳转至全部任务页面')
}

// 处理任务
const handleProcessTask = (task) => {
  // 根据任务类型跳转不同页面
  if (task.type === 'report') {
    // 跳转到周报审核页
    ElMessage.info(`处理周报：${task.title}`)
  } else if (task.type === 'application') {
    // 跳转到申请审核页
    ElMessage.info(`处理申请：${task.title}`)
  }
}

// 页面加载时获取数据
onMounted(() => {
  getDashboardData()
})
</script>

<style scoped>
.dashboard-container {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.stats-row {
  margin-bottom: 20px;
}

.stat-card {
  position: relative;
  overflow: hidden;
  height: 100%;
}

.stat-content {
  padding: 15px 10px 15px 15px;
}

.stat-label {
  color: #666;
  font-size: 14px;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 5px;
}

.stat-desc {
  font-size: 12px;
  color: #999;
}

.text-green {
  color: #52c41a;
}

.text-red {
  color: #f5222d;
}

.stat-icon {
  position: absolute;
  right: 15px;
  top: 50%;
  transform: translateY(-50%);
  color: rgba(0, 0, 0, 0.1);
  font-size: 40px;
}

.content-row {
  margin-top: 20px;
}

.chart-container {
  padding: 10px 0;
}

.more-btn {
  float: right;
  padding: 3px 0;
}
</style>
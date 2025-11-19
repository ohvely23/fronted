<template>
  <div class="dashboard-container">
    <div class="page-header">
      <h2>系统数据概览</h2>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-card-group">
      <el-card class="stats-card">
        <div class="stats-item">
          <div class="stats-label">总用户数</div>
          <div class="stats-value">{{ totalUsers }}</div>
          <div class="stats-desc">较昨日 +2.3%</div>
        </div>
      </el-card>
      <el-card class="stats-card">
        <div class="stats-item">
          <div class="stats-label">企业数</div>
          <div class="stats-value">{{ totalCompanies }}</div>
          <div class="stats-desc">较昨日 +1.1%</div>
        </div>
      </el-card>
      <el-card class="stats-card">
        <div class="stats-item">
          <div class="stats-label">岗位总数</div>
          <div class="stats-value">{{ totalJobs }}</div>
          <div class="stats-desc">较昨日 +5.7%</div>
        </div>
      </el-card>
      <el-card class="stats-card">
        <div class="stats-item">
          <div class="stats-label">申请总数</div>
          <div class="stats-value">{{ totalApplications }}</div>
          <div class="stats-desc">较昨日 +8.2%</div>
        </div>
      </el-card>
    </div>

    <!-- 图表区域 -->
    <div class="charts-container">
      <el-card class="chart-card">
        <div slot="header">用户角色分布</div>
        <div class="chart-wrapper">
          <el-chart :option="roleChartOption" />
        </div>
      </el-card>
      <el-card class="chart-card">
        <div slot="header">月度岗位发布趋势</div>
        <div class="chart-wrapper">
          <el-chart :option="jobTrendOption" />
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
// import { ElChart } from 'element-plus'
import { getDashboardStats } from '@/api/admin/admin' // 需封装统计接口

// 统计数据
const totalUsers = ref(0)
const totalCompanies = ref(0)
const totalJobs = ref(0)
const totalApplications = ref(0)

// 角色分布图表配置
const roleChartOption = ref({
  tooltip: { trigger: 'item' },
  legend: { top: '5%', left: 'center' },
  series: [
    {
      name: '角色类型',
      type: 'pie',
      radius: ['40%', '70%'],
      avoidLabelOverlap: false,
      itemStyle: {
        borderRadius: 10,
        borderColor: '#fff',
        borderWidth: 2
      },
      label: { show: false, position: 'center' },
      emphasis: { label: { show: true, fontSize: 16, fontWeight: 'bold' } },
      labelLine: { show: false },
      data: []
    }
  ]
})

// 岗位趋势图表配置
const jobTrendOption = ref({
  tooltip: { trigger: 'axis' },
  legend: { data: ['发布岗位数'] },
  grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
  xAxis: { type: 'category', boundaryGap: false, data: [] },
  yAxis: { type: 'value' },
  series: [{ name: '发布岗位数', type: 'line', stack: 'Total', data: [] }]
})

// 加载统计数据
const loadStats = async () => {
  try {
    const res = await getDashboardStats()
    const data = res.data

    // 更新统计数字
    totalUsers.value = data.totalUsers
    totalCompanies.value = data.totalCompanies
    totalJobs.value = data.totalJobs
    totalApplications.value = data.totalApplications

    // 更新角色分布图表
    roleChartOption.value.series[0].data = data.roleDistribution

    // 更新岗位趋势图表
    jobTrendOption.value.xAxis.data = data.monthList
    jobTrendOption.value.series[0].data = data.jobCountByMonth
  } catch (error) {
    console.error('加载统计数据失败', error)
  }
}

onMounted(loadStats)
</script>

<style scoped>
.dashboard-container {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.stats-card-group {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 20px;
}

.stats-card {
  height: 100%;
}

.stats-item {
  padding: 15px;
}

.stats-label {
  color: #666;
  font-size: 14px;
  margin-bottom: 10px;
}

.stats-value {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 5px;
}

.stats-desc {
  font-size: 12px;
  color: #27ae60;
}

.charts-container {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.chart-card {
  height: 350px;
}

.chart-wrapper {
  width: 100%;
  height: calc(100% - 40px);
}
</style>
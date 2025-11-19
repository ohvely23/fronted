<template>
  <div class="student-dashboard">
    <div class="page-header">
      <h2>学生中心</h2>
    </div>

    <el-row :gutter="20">
      <!-- 左侧统计卡片 -->
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-item">
            <div class="stat-label">我的实习状态</div>
            <div class="stat-value">
              <el-tag :type="internshipStatus.type">
                {{ internshipStatus.text }}
              </el-tag>
            </div>
          </div>
        </el-card>

        <el-card class="stat-card" style="margin-top: 20px;">
          <div class="stat-item">
            <div class="stat-label">待提交周报</div>
            <div class="stat-value">{{ pendingReports }}</div>
          </div>
        </el-card>

        <el-card class="stat-card" style="margin-top: 20px;">
          <div class="stat-item">
            <div class="stat-label">求职申请数</div>
            <div class="stat-value">{{ applicationCount }}</div>
          </div>
        </el-card>
      </el-col>

      <!-- 右侧内容区 -->
      <el-col :span="18">
        <!-- 实习进度 -->
        <el-card style="margin-bottom: 20px;">
          <div slot="header">
            <h3>实习进度</h3>
          </div>
          <div class="internship-progress" v-if="internshipProgress">
            <el-progress 
              :percentage="internshipProgress.percentage" 
              stroke-width="8"
              style="margin-bottom: 20px;"
            />
            <div class="progress-details">
              <p><span class="label">当前岗位：</span>{{ internshipProgress.jobTitle }}</p>
              <p><span class="label">所属企业：</span>{{ internshipProgress.companyName }}</p>
              <p><span class="label">开始日期：</span>{{ internshipProgress.startDate }}</p>
              <p><span class="label">预计结束：</span>{{ internshipProgress.endDate }}</p>
              <p><span class="label">导师评价：</span>{{ internshipProgress.teacherComment || '暂无' }}</p>
            </div>
          </div>
          <div v-else class="no-internship">
            您当前没有正在进行的实习，请前往岗位列表申请实习
          </div>
        </el-card>

        <!-- 最新招聘新闻 -->
        <el-card style="margin-bottom: 20px;">
          <div slot="header" class="card-header">
            <h3>最新招聘新闻</h3>
            <el-button 
              type="text" 
              @click="handleMoreNews"
              class="more-btn"
            >
              查看更多
            </el-button>
          </div>
          <el-list>
            <el-list-item 
              v-for="news in latestNews" 
              :key="news.id"
              class="news-item"
            >
              <el-link 
                :href="`#/student/recruitment-news?newsId=${news.id}`"
                @click.prevent="handleViewNews(news.id)"
                class="news-title"
              >
                {{ news.title }}
              </el-link>
              <span class="news-time">{{ news.publishTime }}</span>
            </el-list-item>
          </el-list>
        </el-card>

        <!-- 最近求职申请 -->
        <el-card>
          <div slot="header" class="card-header">
            <h3>最近求职申请</h3>
            <el-button 
              type="text" 
              @click="handleViewAllApplications"
              class="more-btn"
            >
              查看全部
            </el-button>
          </div>
          <el-table :data="recentApplications" border>
            <el-table-column prop="jobTitle" label="岗位名称" width="200" />
            <el-table-column prop="companyName" label="企业名称" width="180" />
            <el-table-column 
              prop="status" 
              label="状态" 
              width="120"
              :formatter="formatStatus"
            />
            <el-table-column prop="submitTime" label="提交时间" width="180" />
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
import { getStudentDashboardData } from '@/api/student/dashboard'
import { studentNewsApi} from '@/api/student/news'
import { studentJobApi } from '@/api/student/job'

// 路由
const router = useRouter()

// 统计数据
const internshipStatus = ref({ text: '未开始', type: 'info' })
const pendingReports = ref(0)
const applicationCount = ref(0)
const internshipProgress = ref(null)
const latestNews = ref([])
const recentApplications = ref([])

// 格式化申请状态
const formatStatus = (row) => {
  switch (row.status) {
    case 'pending': return '<span style="color: #faad14">待处理</span>'
    case 'accepted': return '<span style="color: #52c41a">已接受</span>'
    case 'rejected': return '<span style="color: #f5222d">已拒绝</span>'
    default: return '未知'
  }
}

// 获取仪表盘数据
const loadDashboardData = async () => {
  try {
    const res = await getStudentDashboardData()
    // 更新实习状态
    internshipStatus.value = res.data.internshipStatus
    // 更新统计数字
    pendingReports.value = res.data.pendingReports
    applicationCount.value = res.data.applicationCount
    // 更新实习进度
    internshipProgress.value = res.data.internshipProgress
  } catch (error) {
    ElMessage.error('获取仪表盘数据失败')
    console.error(error)
  }
}

// 获取最新招聘新闻
onMounted(async () => {
  try {
    const res = await studentNewsApi.getLatestNews(5) // 调用方式：对象.方法()
    latestNews.value = res.data
  } catch (error) {
    ElMessage.error('获取最新新闻失败')
  }
})

// 获取最近求职申请
onMounted(async () => {
  try {
    const res = await studentJobApi.etRecentApplications(3) // 获取3条最近申请
    recentApplications.value = res.data
  } catch (error) {
    ElMessage.error('获取求职申请失败')
  }
})

// 查看更多新闻
const handleMoreNews = () => {
  router.push('/student/recruitment-news')
}

// 查看新闻详情
const handleViewNews = (newsId) => {
  router.push({ path: '/student/recruitment-news', query: { newsId } })
}

// 查看所有申请
const handleViewAllApplications = () => {
  router.push('/student/job-application')
}

// 页面加载时获取数据
onMounted(() => {
  loadDashboardData()
  loadLatestNews()
  loadRecentApplications()
})
</script>

<style scoped>
.student-dashboard {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.stat-card {
  height: 120px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  height: 100%;
  justify-content: center;
  align-items: center;
}

.stat-label {
  font-size: 16px;
  color: #666;
  margin-bottom: 10px;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #1890ff;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.more-btn {
  padding: 0;
  font-size: 14px;
}

.internship-progress {
  padding: 10px 0;
}

.progress-details {
  margin-top: 15px;
}

.progress-details .label {
  font-weight: bold;
  display: inline-block;
  width: 100px;
}

.no-internship {
  text-align: center;
  padding: 30px 0;
  color: #666;
}

.news-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f5f5f5;
}

.news-item:last-child {
  border-bottom: none;
}

.news-title {
  max-width: 70%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.news-time {
  color: #999;
  font-size: 14px;
}
</style>
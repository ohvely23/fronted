<template>
  <div class="internship-progress-container">
    <div class="page-header">
      <h2>实习进度</h2>
    </div>

    <el-card v-if="hasInternship">
      <!-- 基本信息 -->
      <div class="basic-info">
        <el-row :gutter="30">
          <el-col :span="8">
            <div class="info-item">
              <div class="info-label">当前岗位</div>
              <div class="info-value">{{ internshipInfo.jobTitle }}</div>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="info-item">
              <div class="info-label">所属企业</div>
              <div class="info-value">{{ internshipInfo.companyName }}</div>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="info-item">
              <div class="info-label">指导导师</div>
              <div class="info-value">{{ internshipInfo.teacherName }}</div>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="info-item">
              <div class="info-label">开始日期</div>
              <div class="info-value">{{ internshipInfo.startDate }}</div>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="info-item">
              <div class="info-label">预计结束</div>
              <div class="info-value">{{ internshipInfo.endDate }}</div>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="info-item">
              <div class="info-label">当前状态</div>
              <div class="info-value">
                <el-tag :type="internshipInfo.statusType">
                  {{ internshipInfo.statusText }}
                </el-tag>
              </div>
            </div>
          </el-col>
        </el-row>
      </div>

      <el-divider />

      <!-- 进度条 -->
      <div class="progress-section">
        <h3>实习完成进度</h3>
        <el-progress 
          :percentage="internshipInfo.progressPercentage" 
          stroke-width="8"
          style="margin: 20px 0;"
        />
        <div class="progress-stats">
          <span>已实习：{{ internshipInfo.daysPassed }} 天</span>
          <span>剩余：{{ internshipInfo.daysRemaining }} 天</span>
          <span>总时长：{{ internshipInfo.totalDays }} 天</span>
        </div>
      </div>

      <el-divider />

      <!-- 实习计划 -->
      <div class="plan-section">
        <div class="section-header">
          <h3>实习计划</h3>
          <el-button 
            type="text" 
            @click="togglePlanExpand"
            class="expand-btn"
          >
            {{ planExpanded ? '收起' : '展开全部' }}
          </el-button>
        </div>

        <el-timeline :reverse="false">
          <el-timeline-item 
            v-for="(stage, index) in visibleStages" 
            :key="index"
            :timestamp="stage.deadline"
            :type="getStageType(stage.status)"
            :color="getStageColor(stage.status)"
          >
            <el-card>
              <div class="stage-title">
                <h4>{{ stage.title }}</h4>
                <el-tag :type="getStageType(stage.status)">
                  {{ getStageStatusText(stage.status) }}
                </el-tag>
              </div>
              <div class="stage-content">
                <p>{{ stage.content }}</p>
              </div>
              <div v-if="stage.feedback" class="stage-feedback">
                <strong>导师反馈：</strong>
                <p>{{ stage.feedback }}</p>
              </div>
            </el-card>
          </el-timeline-item>
        </el-timeline>
      </div>

      <el-divider />

      <!-- 评价记录 -->
      <div class="evaluation-section">
        <h3>评价记录</h3>
        <el-collapse>
          <el-collapse-item title="导师评价" name="teacher">
            <div v-if="evaluations.teacher" class="evaluation-content">
              <div class="evaluation-meta">
                <span>评价时间：{{ evaluations.teacher.createTime }}</span>
                <el-rate 
                  v-model="evaluations.teacher.overallScore" 
                  disabled 
                  :max="5" 
                  show-text 
                  style="margin-left: 15px;"
                />
              </div>
              <div class="evaluation-detail">
                <p>{{ evaluations.teacher.comment }}</p>
              </div>
            </div>
            <div v-else class="no-evaluation">暂无导师评价</div>
          </el-collapse-item>
          
          <el-collapse-item title="企业评价" name="company">
            <div v-if="evaluations.company" class="evaluation-content">
              <div class="evaluation-meta">
                <span>评价时间：{{ evaluations.company.createTime }}</span>
                <el-rate 
                  v-model="evaluations.company.overallScore" 
                  disabled 
                  :max="5" 
                  show-text 
                  style="margin-left: 15px;"
                />
              </div>
              <div class="evaluation-detail">
                <p>{{ evaluations.company.comment }}</p>
              </div>
            </div>
            <div v-else class="no-evaluation">暂无企业评价</div>
          </el-collapse-item>
        </el-collapse>
      </div>
    </el-card>

    <el-card v-else>
      <div class="no-internship">
        <div class="no-internship-icon">
          <el-icon :size="60"><Briefcase /></el-icon>
        </div>
        <h3>您当前没有正在进行的实习</h3>
        <p>请前往岗位列表查看并申请合适的实习岗位</p>
        <el-button 
          type="primary" 
          @click="handleGoToJobs"
          style="margin-top: 20px;"
        >
          查看岗位列表
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
import { Briefcase } from '@element-plus/icons-vue'
import { internApi } from '@/api/company/intern'

// 路由
const router = useRouter()

// 实习信息
const hasInternship = ref(true)
const internshipInfo = ref({
  jobTitle: '',
  companyName: '',
  teacherName: '',
  startDate: '',
  endDate: '',
  statusText: '',
  statusType: '',
  progressPercentage: 0,
  daysPassed: 0,
  daysRemaining: 0,
  totalDays: 0
})

// 实习阶段计划
const internshipStages = ref([])
const planExpanded = ref(false)
const visibleStages = computed(() => {
  // 如果展开，则显示所有阶段，否则只显示前3个或已完成的阶段
  if (planExpanded.value || internshipStages.value.length <= 3) {
    return internshipStages.value
  }
  return internshipStages.value.slice(0, 3)
})

// 评价记录
const evaluations = ref({
  teacher: null,
  company: null
})

// 获取阶段状态样式
const getStageType = (status) => {
  switch (status) {
    case 'completed': return 'success'
    case 'in_progress': return 'primary'
    case 'not_started': return 'info'
    case 'delayed': return 'warning'
    default: return 'info'
  }
}

// 获取阶段状态颜色
const getStageColor = (status) => {
  switch (status) {
    case 'completed': return '#52c41a'
    case 'in_progress': return '#1890ff'
    case 'not_started': return '#40a9ff'
    case 'delayed': return '#faad14'
    default: return '#40a9ff'
  }
}

// 获取阶段状态文本
const getStageStatusText = (status) => {
  switch (status) {
    case 'completed': return '已完成'
    case 'in_progress': return '进行中'
    case 'not_started': return '未开始'
    case 'delayed': return '已延期'
    default: return '未知'
  }
}

// 切换计划展开状态
const togglePlanExpand = () => {
  planExpanded.value = !planExpanded.value
}

// 前往岗位列表
const handleGoToJobs = () => {
  router.push('/student/job-list')
}

// 获取实习进度信息
onMounted(async() => {
  try {
    const progressParams = { page: 1, size: 10 }
    const progressRes = await internApi.getInternshipProgress(progressParams)
    if(progressRes.data){
      internshipInfo.value = progressRes.data.basicInfo // 存储基本信息（含id）
      internshipStages.value = progressRes.data.stages // 存储阶段信息
      hasInternship.value = true
    } else{
      hasInternship.value = false
      ElMessage.info('暂无实习进度信息')
    }
  } catch (error) {
    console.error('获取实习进度失败:', error)
     ElMessage.error('获取实习进度失败')
    hasInternship.value = false
  }
  if (hasInternship.value && internshipInfo.value.id) {
    try {
      const evalRes = await internApi.getInternshipEvaluations(internshipInfo.value.id)
      evaluations.value = evalRes.data // 存储评价数据
    } catch (error) {
      console.error('获取评价记录失败:', error)
      ElMessage.error('获取评价记录失败')
    }
  }
})

// 获取评价记录
///const loadEvaluations = async () => {
  //try {
    //const res = await getInternshipEvaluations()
    //evaluations.value = res.data
  //} catch (error) {
    //console.error('获取评价记录失败:', error)
  //}
//}

// 页面加载时获取数据
//onMounted(async() => {
  //loadInternshipProgress()
  //loadEvaluations()
//})
</script>

<style scoped>
.internship-progress-container {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.basic-info {
  padding: 10px 0;
}

.info-item {
  margin-bottom: 15px;
}

.info-label {
  color: #666;
  font-size: 14px;
  margin-bottom: 5px;
  display: block;
}

.info-value {
  font-size: 16px;
  font-weight: 500;
}

.progress-section {
  padding: 10px 0;
}

.progress-stats {
  display: flex;
  justify-content: space-between;
  color: #666;
}

.plan-section {
  padding: 10px 0;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.expand-btn {
  color: #1890ff;
  padding: 0;
}

.stage-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.stage-content {
  margin-bottom: 10px;
  color: #333;
}

.stage-feedback {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px dashed #eee;
  color: #666;
}

.evaluation-section {
  padding: 10px 0;
}

.evaluation-content {
  padding: 10px;
}

.evaluation-meta {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
  color: #666;
}

.evaluation-detail {
  padding: 10px;
  background-color: #f5f7fa;
  border-radius: 4px;
  line-height: 1.6;
}

.no-evaluation {
  text-align: center;
  padding: 20px;
  color: #999;
}

.no-internship {
  text-align: center;
  padding: 50px 0;
}

.no-internship-icon {
  margin-bottom: 20px;
  color: #1890ff;
}
</style>
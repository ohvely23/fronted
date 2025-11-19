<template>
  <div class="recruitment-news-container">
    <div class="page-header">
      <h2>招聘新闻</h2>
    </div>

    <el-card>
      <!-- 搜索区 -->
      <div class="search-container">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-input 
              v-model="searchForm.keyword" 
              placeholder="请输入新闻标题或内容关键词" 
              clearable
              @keyup.enter="handleSearch"
            />
          </el-col>
          <el-col :span="4">
            <el-button type="primary" @click="handleSearch">搜索</el-button>
            <el-button @click="resetSearch">重置</el-button>
          </el-col>
        </el-row>
      </div>

      <!-- 新闻列表 -->
      <div class="news-list">
        <el-card 
          v-for="news in newsList" 
          :key="news.id"
          class="news-item"
          @click="handleViewDetail(news.id)"
        >
          <div slot="header" class="news-header">
            <h3 class="news-title">{{ news.title }}</h3>
            <span class="news-time">{{ news.publishTime }}</span>
          </div>
          <div class="news-content">
            {{ news.summary }}
          </div>
          <div class="news-footer">
            <span class="news-source">发布人：{{ news.publisherName }}</span>
            <el-button type="text" size="small" class="read-more">阅读全文 →</el-button>
          </div>
        </el-card>
      </div>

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

      <!-- 无数据提示 -->
      <div v-if="newsList.length === 0 && !loading" class="no-data">
        <el-icon :size="48" class="empty-icon"><Document /></el-icon>
        <p>暂无相关招聘新闻</p>
      </div>
    </el-card>

    <!-- 新闻详情弹窗 -->
    <el-dialog 
      v-model="detailVisible" 
      :title="currentNews.title || '新闻详情'" 
      width="800px"
      destroy-on-close
      append-to-body
    >
      <div v-if="currentNews" class="news-detail">
        <div class="detail-header">
          <h2>{{ currentNews.title }}</h2>
          <div class="detail-meta">
            <span>发布时间：{{ currentNews.publishTime }}</span>
            <span>发布人：{{ currentNews.publisherName }}</span>
            <span>浏览量：{{ currentNews.viewCount }}</span>
          </div>
        </div>
        <el-divider />
        <div class="detail-content" v-html="currentNews.content"></div>
        <el-divider />
        <div class="detail-footer">
          <el-button 
            type="primary" 
            v-if="currentNews.attachmentUrl"
            @click="handleDownload"
          >
            <el-icon><Download /></el-icon> 下载附件
          </el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { ElMessage, ElNotification } from 'element-plus'
import { Document, Download } from '@element-plus/icons-vue'
import { useRoute } from 'vue-router'
import { studentNewsApi } from '@/api/student/news'

// 路由相关
const route = useRoute()

// 状态管理
const loading = ref(false)
const detailVisible = ref(false)
const newsList = ref([])
const total = ref(0)
const currentNews = ref(null)

// 搜索表单
const searchForm = reactive({
  keyword: ''
})

// 分页参数
const pagination = reactive({
  page: 1,
  pageSize: 10
})

// 监听路由参数（直接查看新闻详情）
watch(() => route.query.newsId, (val) => {
  if (val) {
    handleViewDetail(val)
  }
}, { immediate: true })

// 获取新闻列表
const getNewsList = async () => {
  try {
    loading.value = true
    const params = {
      keyword: searchForm.keyword,
      page: pagination.page,
      pageSize: pagination.pageSize
    }
    const res = await studentNewsApi.getNewsList(params)
    newsList.value = res.data.records
    total.value = res.data.total
  } catch (error) {
    ElMessage.error('获取新闻列表失败')
    console.error(error)
  } finally {
    loading.value = false
  }
}

// 搜索处理
const handleSearch = () => {
  pagination.page = 1
  getNewsList()
}

// 重置搜索
const resetSearch = () => {
  searchForm.keyword = ''
  pagination.page = 1
  getNewsList()
}

// 分页处理
const handleSizeChange = (val) => {
  pagination.pageSize = val
  pagination.page = 1
  getNewsList()
}

const handleCurrentChange = (val) => {
  pagination.page = val
  getNewsList()
}

// 查看新闻详情
const handleViewDetail = async (id) => {
  try {
    const res = await studentNewsApi.getNewsDetail(id)
    currentNews.value = res.data
    detailVisible.value = true
    // 记录浏览量（实际项目中可调用接口）
    currentNews.value.viewCount++
  } catch (error) {
    ElMessage.error('获取新闻详情失败')
    console.error(error)
  }
}

// 下载附件
const handleDownload = () => {
  try {
    // 创建下载链接
    const link = document.createElement('a')
    link.href = currentNews.value.attachmentUrl
    link.download = currentNews.value.attachmentName || '附件'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    ElNotification.success({
      title: '下载成功',
      message: '附件正在下载中'
    })
  } catch (error) {
    ElMessage.error('下载失败，请重试')
    console.error(error)
  }
}

// 页面加载时获取数据
onMounted(() => {
  // 如果没有指定新闻ID，加载列表
  if (!route.query.newsId) {
    getNewsList()
  }
})
</script>

<style scoped>
.recruitment-news-container {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.search-container {
  margin-bottom: 20px;
}

.news-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 20px;
}

.news-item {
  cursor: pointer;
  transition: all 0.3s;
}

.news-item:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
}

.news-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.news-title {
  font-size: 16px;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.news-time {
  color: #999;
  font-size: 12px;
  white-space: nowrap;
}

.news-content {
  margin: 10px 0;
  color: #666;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.6;
}

.news-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 10px;
  color: #999;
  font-size: 14px;
}

.read-more {
  color: #1890ff;
  padding: 0;
}

.pagination {
  margin-top: 30px;
  text-align: right;
}

.no-data {
  text-align: center;
  padding: 50px 0;
  color: #999;
}

.empty-icon {
  margin-bottom: 15px;
  color: #ccc;
}

.news-detail {
  padding: 10px 0;
}

.detail-header {
  text-align: center;
  margin-bottom: 20px;
}

.detail-header h2 {
  margin-bottom: 15px;
}

.detail-meta {
  color: #666;
  font-size: 14px;
}

.detail-meta span {
  margin: 0 10px;
}

.detail-content {
  line-height: 1.8;
  font-size: 15px;
}

.detail-content img {
  max-width: 100%;
  margin: 15px 0;
}

.detail-footer {
  margin-top: 20px;
  text-align: right;
}
</style>
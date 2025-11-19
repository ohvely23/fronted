<template>
  <div class="recruitment-news-container">
    <div class="page-header">
      <h2>招聘新闻管理</h2>
      <el-button type="primary" @click="handleAddNews">
        <el-icon><CirclePlus /></el-icon> 发布新闻
      </el-button>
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
          <el-col :span="5">
            <el-select v-model="searchForm.status" placeholder="状态" clearable>
              <el-option label="全部状态" value="" />
              <el-option label="已发布" value="published" />
              <el-option label="草稿" value="draft" />
            </el-select>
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
            <span class="news-status" :class="getStatusClass(news.status)">
              {{ getStatusText(news.status) }}
            </span>
          </div>
          <div class="news-meta">
            <span class="news-publisher">发布人：{{ news.publisherName }}</span>
            <span class="news-time">{{ news.publishTime || '未发布' }}</span>
          </div>
          <div class="news-content">
            {{ news.summary }}
          </div>
          <div class="news-footer">
            <el-button 
              type="text" 
              size="small" 
              @click.stop="handleEditNews(news.id)"
            >
              编辑
            </el-button>
            <el-button 
              type="text" 
              size="small" 
              :disabled="news.status === 'published'"
              @click.stop="handlePublish(news.id)"
            >
              发布
            </el-button>
            <el-button 
              type="text" 
              size="small" 
              @click.stop="handleDelete(news.id)"
              class="delete-btn"
            >
              删除
            </el-button>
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

    <!-- 新闻编辑弹窗 -->
    <el-dialog 
      v-model="newsVisible" 
      :title="isEdit ? '编辑新闻' : '发布新闻'" 
      width="800px"
      destroy-on-close
      append-to-body
    >
      <el-form 
        ref="newsFormRef" 
        :model="newsForm" 
        :rules="newsRules" 
        label-width="100px"
      >
        <el-form-item label="新闻标题" prop="title">
          <el-input v-model="newsForm.title" />
        </el-form-item>
        <el-form-item label="新闻摘要" prop="summary">
          <el-input 
            v-model="newsForm.summary" 
            type="textarea" 
            :rows="3" 
            placeholder="简要描述新闻内容（200字以内）" 
          />
        </el-form-item>
        <el-form-item label="新闻内容" prop="content">
          <el-input 
            v-model="newsForm.content" 
            type="textarea" 
            :rows="8" 
            placeholder="请输入新闻详细内容" 
          />
        </el-form-item>
        <el-form-item label="附件上传">
          <el-upload
            class="upload-attachment"
            action=""
            :auto-upload="false"
            :on-change="handleFileChange"
            :file-list="fileList"
            accept=".pdf,.doc,.docx,.xlsx,.xls"
          >
            <el-button type="primary">选择文件</el-button>
            <template #tip>支持PDF、Word、Excel格式，大小不超过10MB</template>
          </el-upload>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="newsVisible = false">取消</el-button>
        <el-button 
          type="primary" 
          @click="submitNews"
          :loading="submitting"
        >
          {{ isEdit ? '保存' : '发布' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>


<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Document, CirclePlus, Delete } from '@element-plus/icons-vue'
import { teacherNewsApi } from '@/api/teacher/news'

// 状态管理
const loading = ref(false)
const submitting = ref(false)
const newsVisible = ref(false)
const isEdit = ref(false)
const newsList = ref([])
const total = ref(0)
const fileList = ref([])

// 搜索表单
const searchForm = reactive({
  keyword: '',
  status: ''
})

// 分页参数
const pagination = reactive({
  page: 1,
  pageSize: 10
})

// 新闻表单
const newsForm = reactive({
  id: '',
  title: '',
  summary: '',
  content: '',
  attachmentUrl: '',
  attachmentName: ''
})

// 表单验证规则
const newsRules = {
  title: [
    { required: true, message: '请输入新闻标题', trigger: 'blur' },
    { max: 100, message: '标题不能超过100字', trigger: 'blur' }
  ],
  summary: [
    { required: true, message: '请输入新闻摘要', trigger: 'blur' },
    { max: 200, message: '摘要不能超过200字', trigger: 'blur' }
  ],
  content: [
    { required: true, message: '请输入新闻内容', trigger: 'blur' },
    { min: 100, message: '内容至少100字', trigger: 'blur' }
  ]
}

// 表单引用
const newsFormRef = ref(null)

// 获取状态文本
const getStatusText = (status) => {
  const statusMap = {
    draft: '草稿',
    published: '已发布'
  }
  return statusMap[status] || '未知'
}

// 获取状态样式
const getStatusClass = (status) => {
  return status === 'published' ? 'status-published' : 'status-draft'
}

// 获取新闻列表
const getNewsList = async () => {
  try {
    loading.value = true
    const params = {
      ...searchForm,
      page: pagination.page,
      pageSize: pagination.pageSize
    }
    const res = await teacherNewsApi.getNewsList(params)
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
  searchForm.status = ''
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
    const res = await teacherNewsApi.getNewsDetail(id)
    newsForm.id = res.data.id
    newsForm.title = res.data.title
    newsForm.summary = res.data.summary
    newsForm.content = res.data.content
    newsForm.attachmentUrl = res.data.attachmentUrl
    newsForm.attachmentName = res.data.attachmentName
    isEdit.value = false
    newsVisible.value = true
  } catch (error) {
    ElMessage.error('获取新闻详情失败')
    console.error(error)
  }
}

// 编辑新闻
const handleEditNews = async (id) => {
  try {
    const res = await teacherNewsApi.getNewsDetail(id)
    newsForm.id = res.data.id
    newsForm.title = res.data.title
    newsForm.summary = res.data.summary
    newsForm.content = res.data.content
    newsForm.attachmentUrl = res.data.attachmentUrl
    newsForm.attachmentName = res.data.attachmentName
    fileList.value = res.data.attachmentUrl ? [{ name: res.data.attachmentName }] : []
    isEdit.value = true
    newsVisible.value = true
  } catch (error) {
    ElMessage.error('获取新闻详情失败')
    console.error(error)
  }
}

// 添加新闻
const handleAddNews = () => {
  newsForm.id = ''
  newsForm.title = ''
  newsForm.summary = ''
  newsForm.content = ''
  newsForm.attachmentUrl = ''
  newsForm.attachmentName = ''
  fileList.value = []
  isEdit.value = false
  newsVisible.value = true
}

// 文件上传处理
const handleFileChange = (file) => {
  // 验证文件大小
  if (file.size > 10 * 1024 * 1024) {
    ElMessage.error('文件大小不能超过10MB')
    fileList.value = []
    return
  }
  // 验证文件类型
  const ext = file.name.split('.').pop().toLowerCase()
  if (!['pdf', 'doc', 'docx', 'xlsx', 'xls'].includes(ext)) {
    ElMessage.error('只支持PDF、Word、Excel格式文件')
    fileList.value = []
    return
  }
  fileList.value = [file]
}

// 提交新闻
const submitNews = async () => {
  try {
    await newsFormRef.value.validate()
    
    // 构建FormData
    const formData = new FormData()
    formData.append('title', newsForm.title)
    formData.append('summary', newsForm.summary)
    formData.append('content', newsForm.content)
    if (fileList.value.length > 0 && fileList.value[0].raw) {
      formData.append('attachment', fileList.value[0].raw)
    }
    
    submitting.value = true
    if (isEdit.value) {
      formData.append('id', newsForm.id)
      await teacherNewsApi.updateNews(formData)
      ElMessage.success('新闻更新成功')
    } else {
      await teacherNewsApi.createNews(formData)
      ElMessage.success('新闻发布成功')
    }
    
    newsVisible.value = false
    getNewsList()
  } catch (error) {
    if (error.name !== 'ValidationError') {
      ElMessage.error('操作失败，请重试')
      console.error(error)
    }
  } finally {
    submitting.value = false
  }
}

// 发布新闻
const handlePublish = async (id) => {
  try {
    await teacherNewsApi.publishNews(id)
    ElMessage.success('新闻发布成功')
    getNewsList()
  } catch (error) {
    ElMessage.error('发布失败，请重试')
    console.error(error)
  }
}

// 删除新闻
const handleDelete = async (id) => {
  try {
    await ElMessageBox.confirm(
      '确定要删除这条新闻吗？',
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    await teacherNewsApi.deleteNews(id)
    ElMessage.success('删除成功')
    getNewsList()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败，请重试')
      console.error(error)
    }
  }
}

// 页面加载时获取数据
onMounted(() => {
  getNewsList()
})
</script>

<style scoped>
.recruitment-news-container {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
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

.news-status {
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
}

.status-published {
  background-color: #f6ffed;
  color: #52c41a;
  border: 1px solid #b7eb8f;
}

.status-draft {
  background-color: #fff2e8;
  color: #fa8c16;
  border: 1px solid #ffd8bf;
}

.news-meta {
  display: flex;
  justify-content: space-between;
  margin: 10px 0;
  color: #666;
  font-size: 13px;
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
  justify-content: flex-start;
  margin-top: 10px;
  gap: 10px;
}

.delete-btn {
  color: #f5222d;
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

.upload-attachment {
  margin-top: 5px;
}
</style>
<template>
  <div class="company-list-container">
    <div class="page-header">
      <h2>企业列表</h2>
    </div>

    <el-card>
      <div class="search-container">
        <el-row :gutter="20">
          <el-col :span="6">
            <el-input v-model="searchForm.name" placeholder="请输入企业名称" clearable />
          </el-col>
          <el-col :span="6">
            <el-select v-model="searchForm.industry" placeholder="请选择行业" clearable>
              <el-option label="全部行业" value="" />
              <el-option label="互联网" value="internet" />
              <el-option label="金融" value="finance" />
              <el-option label="教育" value="education" />
              <el-option label="医疗" value="medical" />
              <el-option label="制造业" value="manufacturing" />
            </el-select>
          </el-col>
          <el-col :span="4">
            <el-button type="primary" @click="handleSearch">搜索</el-button>
            <el-button @click="resetSearch">重置</el-button>
          </el-col>
        </el-row>
      </div>

      <el-table 
        :data="companies" 
        border 
        style="margin-top: 20px"
        v-loading="loading"
      >
        <el-table-column prop="name" label="企业名称" width="200" />
        <el-table-column prop="industry" label="所属行业" width="120" />
        <el-table-column prop="scale" label="企业规模" width="120" />
        <el-table-column prop="address" label="地址" width="200" />
        <el-table-column prop="rating" label="评分" width="100">
          <template #default="scope">
            <el-rate v-model="scope.row.rating" disabled :max="5" show-text />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180">
          <template #default="scope">
            <el-button size="small" @click="handleViewDetail(scope.row)">查看详情</el-button>
            <el-button size="small" type="primary" @click="handleViewJobs(scope.row)">查看岗位</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination" v-if="total > 0">
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="page"
          :page-sizes="[10, 20, 50]"
          :page-size="pageSize"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
        />
      </div>
    </el-card>

    <!-- 企业详情弹窗 -->
    <el-dialog 
      v-model="detailVisible" 
      :title="currentCompany.name || '企业详情'" 
      width="700px"
    >
      <div class="company-detail">
        <el-row :gutter="20">
          <el-col :span="8">
            <div class="logo-container">
              <img :src="currentCompany.logo || defaultLogo" alt="企业logo" class="company-logo" />
            </div>
          </el-col>
          <el-col :span="16">
            <div class="base-info">
              <h3>{{ currentCompany.name }}</h3>
              <p><span class="label">行业：</span>{{ currentCompany.industry }}</p>
              <p><span class="label">规模：</span>{{ currentCompany.scale }}</p>
              <p><span class="label">地址：</span>{{ currentCompany.address }}</p>
              <p><span class="label">联系电话：</span>{{ currentCompany.phone }}</p>
              <p><span class="label">邮箱：</span>{{ currentCompany.email }}</p>
            </div>
          </el-col>
        </el-row>
        
        <div class="detail-section">
          <h4>企业简介</h4>
          <p>{{ currentCompany.introduction || '暂无简介' }}</p>
        </div>
        
        <div class="detail-section">
          <h4>学生评价</h4>
          <el-rate 
            v-model="currentCompany.rating" 
            disabled 
            :max="5" 
            show-text 
            style="margin-bottom: 15px"
          />
          <div v-if="currentCompany.evaluations && currentCompany.evaluations.length > 0">
            <el-timeline>
              <el-timeline-item 
                v-for="evaluation in currentCompany.evaluations" 
                :key="eval.id"
                :timestamp="eval.createTime"
              >
                <el-card>
                  <p>{{ eval.content }}</p>
                </el-card>
              </el-timeline-item>
            </el-timeline>
          </div>
          <p v-else class="no-data">暂无评价</p>
        </div>
      </div>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
        <el-button type="primary" @click="handleViewJobs(currentCompany)">查看岗位</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
import { getCompanyList, getCompanyDetail } from '@/api/student/company'

// 路由
const router = useRouter()

// 分页参数
const page = ref(1)
const pageSize = ref(10)
const total = ref(0)
const loading = ref(false)

// 搜索表单
const searchForm = reactive({
  name: '',
  industry: ''
})

// 企业列表和当前企业详情
const companies = ref([])
const currentCompany = ref({})
const detailVisible = ref(false)
const defaultLogo = '/src/assets/vue.svg' // 默认logo

// 获取企业列表
const loadCompanies = async () => {
  try {
    loading.value = true
    const params = {
      page: page.value,
      pageSize: pageSize.value,
      name: searchForm.name,
      industry: searchForm.industry
    }
    const res = await getCompanyList(params)
    companies.value = res.data.records
    total.value = res.data.total
  } catch (error) {
    ElMessage.error('获取企业列表失败')
    console.error(error)
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  page.value = 1
  loadCompanies()
}

// 重置搜索
const resetSearch = () => {
  searchForm.name = ''
  searchForm.industry = ''
  page.value = 1
  loadCompanies()
}

// 分页处理
const handleSizeChange = (val) => {
  pageSize.value = val
  page.value = 1
  loadCompanies()
}

const handleCurrentChange = (val) => {
  page.value = val
  loadCompanies()
}

// 查看企业详情
const handleViewDetail = async (company) => {
  try {
    const res = await getCompanyDetail(company.id)
    currentCompany.value = res.data
    detailVisible.value = true
  } catch (error) {
    ElMessage.error('获取企业详情失败')
    console.error(error)
  }
}

// 查看企业岗位
const handleViewJobs = (company) => {
  router.push({ path: '/student/job-list', query: { companyId: company.id } })
}

// 页面加载时获取数据
onMounted(loadCompanies)
</script>

<style scoped>
.company-list-container {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.search-container {
  margin-bottom: 10px;
}

.pagination {
  margin-top: 20px;
  text-align: right;
}

.company-detail {
  padding: 10px 0;
}

.logo-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 160px;
}

.company-logo {
  width: 160px;
  height: 160px;
  object-fit: contain;
  border-radius: 8px;
}

.base-info {
  padding: 10px 0;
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

.detail-section h4 {
  margin-bottom: 10px;
  color: #333;
}

.no-data {
  text-align: center;
  color: #999;
  padding: 20px;
}
</style>
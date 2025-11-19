<template>
  <div class="user-management-container">
    <div class="page-header">
      <h2>用户管理</h2>
      <el-button type="primary" @click="openCreateDialog">
        <Plus /> 新增用户
      </el-button>
    </div>

    <!-- 搜索区 -->
    <el-card class="search-card">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-input v-model="searchForm.username" placeholder="用户名" clearable />
        </el-col>
        <el-col :span="6">
          <el-input v-model="searchForm.name" placeholder="真实姓名" clearable />
        </el-col>
        <el-col :span="6">
          <el-select v-model="searchForm.roleCode" placeholder="角色类型">
            <el-option label="全部" value="" />
            <el-option label="学生" value="STUDENT" />
            <el-option label="导师" value="TEACHER" />
            <el-option label="企业负责人" value="COMPANY_MANAGER" />
          </el-select>
        </el-col>
        <el-col :span="6">
          <el-button type="primary" @click="fetchUserList">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-col>
      </el-row>
    </el-card>

    <!-- 用户表格 -->
    <el-card class="table-card">
      <el-table :data="userList" border>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="username" label="用户名" width="120" />
        <el-table-column prop="name" label="真实姓名" width="120" />
        <el-table-column prop="email" label="邮箱" />
        <el-table-column prop="roleName" label="角色" width="120" />
        <el-table-column prop="firstLogin" label="是否首次登录" width="140">
          <template #default="scope">
            <el-tag :type="scope.row.firstLogin === 1 ? 'warning' : 'success'">
              {{ scope.row.firstLogin === 1 ? '是' : '否' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200">
          <template #default="scope">
            <el-button size="small" @click="openEditDialog(scope.row)">编辑</el-button>
            <el-button size="small" type="danger" @click="handleDelete(scope.row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.size"
        :total="pagination.total"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handlePageChange"
      />
    </el-card>

    <!-- 创建/编辑用户弹窗 -->
    <el-dialog v-model="dialogVisible" :title="dialogType === 'create' ? '新增用户' : '编辑用户'">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="用户名" prop="username" v-if="dialogType === 'create'">
          <el-input v-model="form.username" disabled="dialogType === 'edit'" />
          <div class="form-hint">创建后不可修改</div>
        </el-form-item>
        <el-form-item label="真实姓名" prop="name">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="form.email" type="email" />
        </el-form-item>
        <el-form-item label="角色类型" prop="roleCode">
          <el-select v-model="form.roleCode">
            <el-option label="学生" value="STUDENT" />
            <el-option label="导师" value="TEACHER" />
            <el-option label="企业负责人" value="COMPANY_MANAGER" />
          </el-select>
        </el-form-item>
        <el-form-item label="初始密码" prop="password" v-if="dialogType === 'create'">
          <el-input v-model="form.password" type="password" />
          <div class="form-hint">建议使用123456，用户首次登录需修改</div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm">确认</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, getCurrentInstance } from 'vue'
import { Plus } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { getUserList, createUser, updateUser, deleteUser } from '@/api/admin/admin'

// 搜索表单
const searchForm = reactive({
  username: '',
  name: '',
  roleCode: ''
})

// 用户列表和分页
const userList = ref([])
const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

// 弹窗状态
const dialogVisible = ref(false)
const dialogType = ref('create') // create/edit
const formRef = ref(null)
const form = reactive({
  id: null,
  username: '',
  name: '',
  email: '',
  roleCode: '',
  password: ''
})

// 表单验证规则
const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  name: [{ required: true, message: '请输入真实姓名', trigger: 'blur' }],
  email: [{ required: true, message: '请输入邮箱', trigger: 'blur' }, { type: 'email', message: '邮箱格式不正确' }],
  roleCode: [{ required: true, message: '请选择角色', trigger: 'change' }],
  password: [{ required: true, message: '请输入初始密码', trigger: 'blur' }]
}

// 获取用户列表（已重命名避免冲突）
const fetchUserList = async () => {
  try {
    const params = {
      page: pagination.page,
      size: pagination.size,
      username: searchForm.username,
      name: searchForm.name,
      roleCode: searchForm.roleCode
    }
    const res = await getUserList(params)
    userList.value = res.data.list
    pagination.total = res.data.total
  } catch (error) {
    ElMessage.error('获取用户列表失败')
  }
}

// 打开创建弹窗
const openCreateDialog = () => {
  dialogType.value = 'create'
  formRef.value.resetFields()
  Object.keys(form).forEach(key => form[key] = '') // 重置表单
  dialogVisible.value = true
}

// 打开编辑弹窗
const openEditDialog = (row) => {
  dialogType.value = 'edit'
  form.id = row.id
  form.username = row.username
  form.name = row.name
  form.email = row.email
  form.roleCode = row.roleCode
  dialogVisible.value = true
}

// 提交表单
const submitForm = async () => {
  await formRef.value.validate()
  try {
    if (dialogType.value === 'create') {
      await createUser(form)
      ElMessage.success('用户创建成功')
    } else {
      await updateUser(form.id, form)
      ElMessage.success('用户更新成功')
    }
    dialogVisible.value = false
    fetchUserList() // 刷新列表
  } catch (error) {
    ElMessage.error(error.response?.data?.msg || '操作失败')
  }
}

// 删除用户
const handleDelete = async (id) => {
  try {
    await deleteUser(id)
    ElMessage.success('删除成功')
    fetchUserList()
  } catch (error) {
    ElMessage.error('删除失败')
  }
}

// 分页事件
const handleSizeChange = (size) => {
  pagination.size = size
  fetchUserList()
}
const handlePageChange = (page) => {
  pagination.page = page
  fetchUserList()
}

// 重置搜索
const resetSearch = () => {
  Object.keys(searchForm).forEach(key => searchForm[key] = '')
  fetchUserList()
}

onMounted(fetchUserList)
</script>

<style scoped>
.user-management-container {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.search-card {
  margin-bottom: 20px;
  padding: 15px;
}

.table-card {
  padding: 15px;
}

.el-pagination {
  margin-top: 15px;
  text-align: right;
}

.form-hint {
  font-size: 12px;
  color: #666;
  margin-top: 5px;
}
</style>
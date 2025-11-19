<template>
  <div class="role-permission-container">
    <div class="page-header">
      <h2>角色权限管理</h2>
      <el-button type="primary" @click="openCreateRoleDialog">
        <Plus /> 新增角色
      </el-button>
    </div>

    <el-row :gutter="20">
      <!-- 角色列表 -->
      <el-col :span="6">
        <el-card>
          <div slot="header">角色列表</div>
          <el-tree
            :data="roleList"
            :props="roleTreeProps"
            node-key="id"
            @node-click="handleRoleClick"
            v-model:current-node-key="currentRoleId"
          />
        </el-card>
      </el-col>

      <!-- 权限配置 -->
      <el-col :span="18">
        <el-card v-if="currentRoleId">
          <div slot="header">
            权限配置 - {{ currentRoleName }}
          </div>
          <el-tree
            :data="permissionTree"
            show-checkbox
            node-key="id"
            :props="permissionTreeProps"
            :default-checked-keys="checkedPermissionIds"
            @check-change="handlePermissionChange"
          />
          <div class="permission-actions">
            <el-button type="primary" @click="savePermission">保存权限配置</el-button>
          </div>
        </el-card>
        <el-empty v-else description="请选择左侧角色" />
      </el-col>
    </el-row>

    <!-- 新增角色弹窗 -->
    <el-dialog v-model="createRoleVisible" title="新增角色">
      <el-form :model="roleForm" :rules="roleRules" ref="roleFormRef" label-width="100px">
        <el-form-item label="角色名称" prop="roleName">
          <el-input v-model="roleForm.roleName" />
        </el-form-item>
        <el-form-item label="角色编码" prop="roleCode">
          <el-input v-model="roleForm.roleCode" placeholder="大写英文，如STUDENT" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createRoleVisible = false">取消</el-button>
        <el-button type="primary" @click="handleCreateRole">确认创建</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { Plus } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { getRoleList, getPermissionTree, getRolePermissions, saveRolePermissions, createRole } from '@/api/admin/admin'

// 角色列表
const roleList = ref([])
const roleTreeProps = { label: 'roleName', children: null } // 非树形结构，无children

// 当前选中角色
const currentRoleId = ref(null)
const currentRoleName = ref('')

// 权限树
const permissionTree = ref([])
const permissionTreeProps = { label: 'name', children: 'children' }
const checkedPermissionIds = ref([]) // 已选权限ID

// 新增角色弹窗
const createRoleVisible = ref(false)
const roleForm = reactive({ roleName: '', roleCode: '' })
const roleFormRef = ref(null)
const roleRules = {
  roleName: [{ required: true, message: '请输入角色名称', trigger: 'blur' }],
  roleCode: [{ required: true, message: '请输入角色编码', trigger: 'blur' }]
}

// 获取角色列表
const loadRoleList = async () => {
  try {
    const res = await getRoleList()
    roleList.value = res.data
  } catch (error) {
    ElMessage.error('获取角色列表失败')
  }
}

// 获取权限树
const loadPermissionTree = async () => {
  try {
    const res = await getPermissionTree()
    permissionTree.value = res.data
  } catch (error) {
    ElMessage.error('获取权限列表失败')
  }
}

// 选择角色时加载其权限
const handleRoleClick = async (role) => {
  currentRoleId.value = role.id
  currentRoleName.value = role.roleName
  try {
    const res = await getRolePermissions(role.id)
    checkedPermissionIds.value = res.data // 权限ID数组
  } catch (error) {
    ElMessage.error('获取角色权限失败')
  }
}

// 权限变更时记录
const handlePermissionChange = (data, checked, indeterminate) => {
  // 无需手动维护，el-tree会自动更新checkedPermissionIds
}

// 保存权限配置
const savePermission = async () => {
  try {
    await saveRolePermissions({
      roleId: currentRoleId.value,
      permissionIds: checkedPermissionIds.value
    })
    ElMessage.success('权限配置保存成功')
  } catch (error) {
    ElMessage.error('保存失败')
  }
}

// 创建角色（已重命名避免冲突）
const handleCreateRole = async () => {
  await roleFormRef.value.validate()
  try {
    await createRole(roleForm)
    ElMessage.success('角色创建成功')
    createRoleVisible.value = false
    loadRoleList() // 刷新角色列表
  } catch (error) {
    ElMessage.error(error.response?.data?.msg || '创建失败')
  }
}

// 初始化
onMounted(() => {
  loadRoleList()
  loadPermissionTree()
})
</script>

<style scoped>
.role-permission-container {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.permission-actions {
  margin-top: 20px;
  text-align: right;
}

.el-tree {
  max-height: 500px;
  overflow-y: auto;
  padding: 10px 0;
}
</style>
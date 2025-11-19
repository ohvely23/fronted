<template>
  <div class="student-teacher-container">
    <div class="page-header">
      <h2>学生导师分配</h2>
      <el-button type="primary" @click="saveAssignment">
        保存分配关系
      </el-button>
    </div>

    <el-row :gutter="20">
      <!-- 导师列表（左侧） -->
      <el-col :span="8">
        <el-card>
          <div slot="header">
            导师列表
            <el-input
              v-model="teacherSearch"
              placeholder="搜索导师姓名/账号"
              size="small"
              style="width: 200px; margin-left: 20px"
              clearable
              @input="filterTeachers"
            />
          </div>
          <el-tree
            :data="filteredTeachers"
            :props="teacherTreeProps"
            node-key="id"
            @node-click="handleTeacherClick"
            v-model:current-node-key="currentTeacherId"
            highlight-current
          />
          <div class="teacher-info" v-if="currentTeacher">
            <p><strong>姓名：</strong>{{ currentTeacher.name }}</p>
            <p><strong>账号：</strong>{{ currentTeacher.username }}</p>
            <p><strong>邮箱：</strong>{{ currentTeacher.email }}</p>
            <p><strong>当前带教学生数：</strong>{{ assignedStudents.length }}</p>
          </div>
        </el-card>
      </el-col>

      <!-- 未分配学生（中间） -->
      <el-col :span="8">
        <el-card>
          <div slot="header">
            未分配学生 ({{ unassignedStudents.length }})
            <el-input
              v-model="studentSearch"
              placeholder="搜索学生姓名/账号"
              size="small"
              style="width: 200px; margin-left: 20px"
              clearable
              @input="filterStudents"
            />
          </div>
          <el-transfer
            v-model="selectedUnassignedIds"
            :data="filteredUnassignedStudents"
            :titles="['未分配学生', '待添加至当前导师']"
            :button-texts="['', '添加 >']"
            :props="{ key: 'id', label: 'name' }"
            @change="handleAddStudents"
            filterable
            filter-placeholder="搜索学生"
          />
        </el-card>
      </el-col>

      <!-- 已分配学生（右侧） -->
      <el-col :span="8">
        <el-card>
          <div slot="header">
            已分配给当前导师的学生 ({{ assignedStudents.length }})
          </div>
          <el-transfer
            v-model="selectedAssignedIds"
            :data="assignedStudents"
            :titles="['已分配学生', '待移除']"
            :button-texts="['< 移除', '']"
            :props="{ key: 'id', label: 'name' }"
            @change="handleRemoveStudents"
            filterable
            filter-placeholder="搜索学生"
          />
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { getTeacherList, getUnassignedStudents, getAssignedStudents, saveStudentTeacherRelation } from '@/api/admin/admin'

// 导师相关数据
const teacherList = ref([]) // 所有导师
const filteredTeachers = ref([]) // 搜索过滤后的导师
const teacherSearch = ref('') // 导师搜索关键词
const teacherTreeProps = { label: 'name', children: null } // 导师树配置（显示姓名）
const currentTeacherId = ref(null) // 当前选中的导师ID
const currentTeacher = ref(null) // 当前选中的导师详情

// 学生相关数据
const unassignedStudents = ref([]) // 所有未分配的学生
const filteredUnassignedStudents = ref([]) // 过滤后的未分配学生
const assignedStudents = ref([]) // 已分配给当前导师的学生
const studentSearch = ref('') // 学生搜索关键词
const selectedUnassignedIds = ref([]) // 待添加的未分配学生ID
const selectedAssignedIds = ref([]) // 待移除的已分配学生ID

// 加载所有导师
const loadTeachers = async () => {
  try {
    const res = await getTeacherList() // 接口：获取角色为TEACHER的用户
    teacherList.value = res.data
    filteredTeachers.value = [...teacherList.value]
  } catch (error) {
    ElMessage.error('加载导师列表失败')
  }
}

// 加载未分配学生
const loadUnassignedStudents = async () => {
  try {
    const res = await getUnassignedStudents() // 接口：获取未分配导师的学生
    unassignedStudents.value = res.data
    filteredUnassignedStudents.value = [...unassignedStudents.value]
  } catch (error) {
    ElMessage.error('加载未分配学生失败')
  }
}

// 加载当前导师的已分配学生
const loadAssignedStudents = async (teacherId) => {
  if (!teacherId) return
  try {
    const res = await getAssignedStudents(teacherId) // 接口：根据导师ID获取学生
    assignedStudents.value = res.data
  } catch (error) {
    ElMessage.error('加载已分配学生失败')
  }
}

// 选择导师时触发
const handleTeacherClick = (teacher) => {
  currentTeacherId.value = teacher.id
  currentTeacher.value = teacher
  loadAssignedStudents(teacher.id) // 加载该导师的学生
  // 重置选中状态
  selectedUnassignedIds.value = []
  selectedAssignedIds.value = []
}

// 过滤导师列表
const filterTeachers = () => {
  if (!teacherSearch.value) {
    filteredTeachers.value = [...teacherList.value]
    return
  }
  const keyword = teacherSearch.value.toLowerCase()
  filteredTeachers.value = teacherList.value.filter(
    item => item.name.toLowerCase().includes(keyword) || item.username.toLowerCase().includes(keyword)
  )
}

// 过滤未分配学生
const filterStudents = () => {
  if (!studentSearch.value) {
    filteredUnassignedStudents.value = [...unassignedStudents.value]
    return
  }
  const keyword = studentSearch.value.toLowerCase()
  filteredUnassignedStudents.value = unassignedStudents.value.filter(
    item => item.name.toLowerCase().includes(keyword) || item.username.toLowerCase().includes(keyword)
  )
}

// 添加学生到导师名下
const handleAddStudents = (value) => {
  if (!currentTeacherId.value) {
    ElMessage.warning('请先选择导师')
    selectedUnassignedIds.value = []
    return
  }
  // 将选中的未分配学生添加到已分配列表
  const addedStudents = unassignedStudents.value.filter(item => value.includes(item.id))
  assignedStudents.value = [...assignedStudents.value, ...addedStudents]
  // 从原未分配列表移除
  unassignedStudents.value = unassignedStudents.value.filter(item => !value.includes(item.id))
  filteredUnassignedStudents.value = [...unassignedStudents.value]
  // 重置选中
  selectedUnassignedIds.value = []
}

// 从导师名下移除学生
const handleRemoveStudents = (value) => {
  // 将选中的已分配学生移回未分配列表
  const removedStudents = assignedStudents.value.filter(item => value.includes(item.id))
  unassignedStudents.value = [...unassignedStudents.value, ...removedStudents]
  filteredUnassignedStudents.value = [...unassignedStudents.value]
  // 从已分配列表移除
  assignedStudents.value = assignedStudents.value.filter(item => !value.includes(item.id))
  // 重置选中
  selectedAssignedIds.value = []
}

// 保存分配关系
const saveAssignment = async () => {
  if (!currentTeacherId.value) {
    ElMessage.warning('请选择导师')
    return
  }
  try {
    // 构造请求参数：导师ID + 学生ID列表
    const params = {
      teacherId: currentTeacherId.value,
      studentIds: assignedStudents.value.map(item => item.id)
    }
    await saveStudentTeacherRelation(params) // 接口：保存导师-学生关联
    ElMessage.success('分配关系保存成功')
    // 刷新数据
    loadUnassignedStudents()
    loadAssignedStudents(currentTeacherId.value)
  } catch (error) {
    ElMessage.error(error.response?.data?.msg || '保存失败')
  }
}

// 初始化
onMounted(() => {
  loadTeachers()
  loadUnassignedStudents()
})

// 监听搜索关键词变化
watch(teacherSearch, filterTeachers)
watch(studentSearch, filterStudents)
</script>

<style scoped>
.student-teacher-container {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.el-card {
  height: 100%;
  min-height: 600px;
}

.teacher-info {
  padding: 15px;
  border-top: 1px solid #eee;
  margin-top: 10px;
  font-size: 14px;
}

.teacher-info p {
  margin: 8px 0;
}

.el-transfer {
  margin-top: 10px;
  height: 400px;
}
</style>
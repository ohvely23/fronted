<template>
  <div class="company-info">
    <h2>企业信息</h2>
    <el-card>
      <el-form 
        ref="companyFormRef" 
        :model="companyForm" 
        :rules="companyRules" 
        label-width="120px"
        class="company-form"
      >
        <el-form-item label="企业名称" prop="name">
          <el-input v-model="companyForm.name" placeholder="请输入企业名称" />
        </el-form-item>
        <el-form-item label="企业地址" prop="address">
          <el-input v-model="companyForm.address" placeholder="请输入企业地址" />
        </el-form-item>
        <el-form-item label="企业规模" prop="scale">
          <el-select v-model="companyForm.scale" placeholder="请选择企业规模">
            <el-option label="1-50人" value="1-50" />
            <el-option label="51-100人" value="51-100" />
            <el-option label="101-500人" value="101-500" />
            <el-option label="501-1000人" value="501-1000" />
            <el-option label="1000人以上" value="1000+" />
          </el-select>
        </el-form-item>
        <el-form-item label="所属行业" prop="industry">
          <el-input v-model="companyForm.industry" placeholder="请输入所属行业" />
        </el-form-item>
        <el-form-item label="企业简介" prop="introduction">
          <el-input 
            v-model="companyForm.introduction" 
            type="textarea" 
            :rows="6" 
            placeholder="请输入企业简介" 
          />
        </el-form-item>
        <el-form-item label="联系电话" prop="contactPhone">
          <el-input v-model="companyForm.contactPhone" placeholder="请输入联系电话" />
        </el-form-item>
        <el-form-item label="联系人" prop="contactPerson">
          <el-input v-model="companyForm.contactPerson" placeholder="请输入联系人" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSave">保存信息</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { companyApi } from '@/api/company/company'

// 企业表单
const companyForm = reactive({
  name: '',
  address: '',
  scale: '',
  industry: '',
  introduction: '',
  contactPhone: '',
  contactPerson: ''
})

// 表单验证规则
const companyRules = {
  name: [
    { required: true, message: '请输入企业名称', trigger: 'blur' },
    { max: 100, message: '企业名称不能超过100个字符', trigger: 'blur' }
  ],
  address: [
    { required: true, message: '请输入企业地址', trigger: 'blur' }
  ],
  scale: [
    { required: true, message: '请选择企业规模', trigger: 'change' }
  ],
  industry: [
    { required: true, message: '请输入所属行业', trigger: 'blur' }
  ],
  contactPhone: [
    { required: true, message: '请输入联系电话', trigger: 'blur' }
  ],
  contactPerson: [
    { required: true, message: '请输入联系人', trigger: 'blur' }
  ]
}

// 表单引用
const companyFormRef = ref()

// 加载企业信息
const loadCompanyInfo = async () => {
  try {
    const response = await companyApi.getCompanyInfo()
    Object.assign(companyForm, response.data)
  } catch (error) {
    console.error('获取企业信息失败:', error)
    ElMessage.error('获取企业信息失败')
  }
}

// 保存企业信息
const handleSave = async () => {
  try {
    if (companyFormRef.value) {
      await companyFormRef.value.validate()
    }
    
    await companyApi.updateCompanyInfo(companyForm)
    ElMessage.success('企业信息保存成功')
  } catch (error) {
    console.error('保存企业信息失败:', error)
    ElMessage.error('保存企业信息失败')
  }
}

onMounted(() => {
  loadCompanyInfo()
})
</script>

<style scoped>
.company-info {
  padding: 20px;
}

.company-form {
  margin-top: 20px;
}
</style>
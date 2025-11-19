<template>
  <div class="teacher-layout">
    <!-- 侧边导航栏 -->
    <aside class="sidebar">
      <nav>
        <RouterLink to="/teacher/dashboard" class="nav-item">仪表盘</RouterLink>
        <RouterLink to="/teacher/internship-plan" class="nav-item">实习计划</RouterLink>
        <RouterLink to="/teacher/job-list" class="nav-item">岗位列表</RouterLink>
        <RouterLink to="/teacher/my-students" class="nav-item">我的学生</RouterLink>
        <RouterLink to="/teacher/student-applications" class="nav-item">学生申请</RouterLink>
        <RouterLink to="/teacher/student-evaluation" class="nav-item">学生评价</RouterLink>
        <RouterLink to="/teacher/recruitment-news" class="nav-item">招聘新闻</RouterLink>
      </nav>
    </aside>

    <!-- 主内容区域 -->
    <main class="main-content">
      <RouterView />
    </main>
  </div>
</template>

<script setup>
import { RouterLink, RouterView } from 'vue-router';
</script>

<style scoped>
.teacher-layout {
  display: flex;
  min-height: 100vh;
}

.sidebar {
  width: 220px;
  background-color: #34495e;
  color: #fff;
  padding: 20px 0;
}

.nav-item {
  display: block;
  padding: 12px 20px;
  color: #fff;
  text-decoration: none;
  transition: background-color 0.2s;
}

.nav-item:hover {
  background-color: #2c3e50;
}

.main-content {
  flex: 1;
  padding: 20px;
  background-color: #f5f7fa;
}
</style>
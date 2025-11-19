<template>
  <div class="student-layout">
    <!-- 侧边导航栏 -->
    <aside class="sidebar">
      <nav>
        <RouterLink to="/student/dashboard" class="nav-item">仪表盘</RouterLink>
        <RouterLink to="/student/company-list" class="nav-item">企业列表</RouterLink>
        <RouterLink to="/student/job-list" class="nav-item">岗位列表</RouterLink>
        <RouterLink to="/student/job-application" class="nav-item">我的申请</RouterLink>
        <RouterLink to="/student/internship-progress" class="nav-item">实习进度</RouterLink>
        <RouterLink to="/student/evaluation" class="nav-item">评价管理</RouterLink>
        <RouterLink to="/student/weekly-report" class="nav-item">周报管理</RouterLink>
        <RouterLink to="/student/recruitment-news" class="nav-item">招聘新闻</RouterLink>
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
.student-layout {
  display: flex;
  min-height: 100vh;
}

.sidebar {
  width: 220px;
  background-color: #2c3e50;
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
  background-color: #34495e;
}

.main-content {
  flex: 1;
  padding: 20px;
  background-color: #f5f7fa;
}
</style>
<template>
  <header class="app-header">
    <div class="header-container">
      <div class="header-left">
        <router-link to="/" class="logo">
          <div class="logo-icon">
            <el-icon size="20" color="#ffffff"><ScaleToOriginal /></el-icon>
          </div>
          <span class="logo-text">法智云</span>
          <span class="logo-sub">LegalAI</span>
        </router-link>

        <nav class="nav-menu">
          <router-link to="/" class="nav-item" :class="{ active: route.path === '/' }">首页</router-link>
          <router-link to="/generate" class="nav-item" :class="{ active: route.path === '/generate' }">文书生成</router-link>
          <router-link to="/cases" class="nav-item" :class="{ active: route.path.startsWith('/cases') }">案例检索</router-link>
          <router-link to="/laws" class="nav-item" :class="{ active: route.path === '/laws' }">法规查询</router-link>
          <router-link to="/history" class="nav-item" :class="{ active: route.path === '/history' }">历史记录</router-link>
          <router-link to="/model-config" class="nav-item" :class="{ active: route.path === '/model-config' }">模型配置</router-link>
        </nav>
      </div>

      <div class="user-area">
        <template v-if="userStore.isLoggedIn">
          <el-avatar :size="32" :icon="UserFilled" class="user-avatar" />
          <span class="username">{{ userStore.userInfo?.name || userStore.userInfo?.username }}</span>
          <el-button type="primary" size="small" @click="handleLogout">退出</el-button>
        </template>
        <template v-else>
          <el-button type="primary" size="small" @click="$router.push('/login')">登录 / 注册</el-button>
        </template>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router';
import { UserFilled } from '@element-plus/icons-vue';
import { useUserStore } from '../stores/user';

const route = useRoute();
const router = useRouter();
const userStore = useUserStore();

function handleLogout() {
  userStore.logout();
  router.push('/login');
}
</script>

<style scoped>
.app-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 64px;
  background: linear-gradient(90deg, #0b1120 0%, #172033 100%);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.12);
  z-index: 1000;
}

.header-container {
  max-width: 1280px;
  height: 100%;
  margin: 0 auto;
  padding: 0 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 48px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
}

.logo-icon {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.35);
}

.logo-text {
  font-size: 20px;
  font-weight: 800;
  color: #ffffff;
  letter-spacing: 1px;
}

.logo-sub {
  font-size: 11px;
  color: #94a3b8;
  font-weight: 500;
  letter-spacing: 0.5px;
  margin-top: 4px;
}

.nav-menu {
  display: flex;
  gap: 28px;
}

.nav-item {
  font-size: 15px;
  color: #cbd5e1;
  transition: color 0.2s;
  font-weight: 500;
  position: relative;
}

.nav-item:hover {
  color: #ffffff;
}

.nav-item.active {
  color: #34d399;
}

.nav-item.active::after {
  content: '';
  position: absolute;
  bottom: -20px;
  left: 0;
  width: 100%;
  height: 3px;
  background: linear-gradient(90deg, #10b981 0%, #34d399 100%);
  border-radius: 2px;
}

.user-area {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-avatar {
  background: #1e293b;
  color: #fff;
}

.username {
  font-size: 14px;
  color: #e2e8f0;
}
</style>

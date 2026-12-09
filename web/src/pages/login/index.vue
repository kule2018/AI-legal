<template>
  <div class="login-page">
    <div class="login-left">
      <div class="brand-area">
        <div class="brand-logo">
          <el-icon size="26" color="#ffffff"><ScaleToOriginal /></el-icon>
        </div>
        <div class="brand-text">法智云</div>
      </div>
      <h1 class="left-title">AI 驱动的法律文书<br />自助生成平台</h1>
      <p class="left-desc">专业、高效、可信赖的一站式智能法律服务</p>
      <div class="left-features">
        <div class="left-feature" v-for="f in features" :key="f.title">
          <el-icon color="#34d399"><Check /></el-icon>
          <span>{{ f.title }}</span>
        </div>
      </div>
    </div>

    <div class="login-right">
      <div class="login-box">
        <h2 class="box-title">欢迎使用法智云</h2>
        <p class="box-subtitle">登录后使用文书生成与历史记录功能</p>

        <el-tabs v-model="activeTab" class="login-tabs">
          <el-tab-pane label="登录" name="login">
            <el-form :model="loginForm" :rules="rules" ref="loginFormRef" label-position="top">
              <el-form-item label="用户名" prop="username">
                <el-input v-model="loginForm.username" placeholder="请输入用户名" size="large">
                  <template #prefix><el-icon><User /></el-icon></template>
                </el-input>
              </el-form-item>
              <el-form-item label="密码" prop="password">
                <el-input v-model="loginForm.password" type="password" placeholder="请输入密码" size="large" show-password>
                  <template #prefix><el-icon><Lock /></el-icon></template>
                </el-input>
              </el-form-item>
              <el-button type="primary" size="large" class="submit-btn" :loading="loading" @click="handleLogin">
                登录
              </el-button>
            </el-form>
          </el-tab-pane>

          <el-tab-pane label="注册" name="register">
            <el-form :model="registerForm" :rules="registerRules" ref="registerFormRef" label-position="top">
              <el-form-item label="用户名" prop="username">
                <el-input v-model="registerForm.username" placeholder="请输入用户名" size="large">
                  <template #prefix><el-icon><User /></el-icon></template>
                </el-input>
              </el-form-item>
              <el-form-item label="密码" prop="password">
                <el-input v-model="registerForm.password" type="password" placeholder="请输入密码" size="large" show-password>
                  <template #prefix><el-icon><Lock /></el-icon></template>
                </el-input>
              </el-form-item>
              <el-form-item label="姓名" prop="name">
                <el-input v-model="registerForm.name" placeholder="请输入真实姓名（可选）" size="large">
                  <template #prefix><el-icon><UserFilled /></el-icon></template>
                </el-input>
              </el-form-item>
              <el-button type="primary" size="large" class="submit-btn" :loading="loading" @click="handleRegister">
                注册
              </el-button>
            </el-form>
          </el-tab-pane>
        </el-tabs>

       
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import type { FormInstance, FormRules } from 'element-plus';
import { User, Lock, UserFilled, Check, ScaleToOriginal } from '@element-plus/icons-vue';
import { login, register, getMe } from '../../api/auth';
import { useUserStore } from '../../stores/user';

const router = useRouter();
const userStore = useUserStore();

const activeTab = ref('login');
const loading = ref(false);
const loginFormRef = ref<FormInstance>();
const registerFormRef = ref<FormInstance>();

const loginForm = reactive({ username: '', password: '' });
const registerForm = reactive({ username: '', password: '', name: '' });

const rules: FormRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
};

const registerRules: FormRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
};

const features = [
  { title: '智能文书生成' },
  { title: '相似案例检索' },
  { title: '法规智能推荐' },
  { title: '风险智能提示' },
];

async function handleLogin() {
  const valid = await loginFormRef.value?.validate().catch(() => false);
  if (!valid) return;
  loading.value = true;
  try {
    const res: any = await login(loginForm);
    const payload = res.data?.data ?? res.data ?? {};
    userStore.setToken(payload.access_token);
    userStore.setUserInfo(payload.user);
    ElMessage.success('登录成功');
    router.push('/');
  } finally {
    loading.value = false;
  }
}

async function handleRegister() {
  const valid = await registerFormRef.value?.validate().catch(() => false);
  if (!valid) return;
  loading.value = true;
  try {
    await register(registerForm);
    ElMessage.success('注册成功，请登录');
    activeTab.value = 'login';
  } finally {
    loading.value = false;
  }
}

if (userStore.token) {
  getMe()
    .then((res: any) => {
      userStore.setUserInfo(res.data?.data ?? res.data);
      router.push('/');
    })
    .catch(() => userStore.logout());
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: grid;
  grid-template-columns: 1fr 1fr;
}

.login-left {
  background: linear-gradient(135deg, #0b1120 0%, #172033 100%);
  color: #fff;
  padding: 64px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  position: relative;
  overflow: hidden;
}

.login-left::before {
  content: '';
  position: absolute;
  top: -20%;
  right: -20%;
  width: 500px;
  height: 500px;
  background: radial-gradient(circle, rgba(16, 185, 129, 0.15) 0%, transparent 70%);
}

.brand-area { display: flex; align-items: center; gap: 12px; margin-bottom: 80px; }
.brand-logo {
  width: 44px; height: 44px; border-radius: 10px;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  display: flex; align-items: center; justify-content: center;
}
.brand-text { font-size: 24px; font-weight: 800; letter-spacing: 1px; }

.left-title { font-size: 40px; font-weight: 800; line-height: 1.3; margin: 0 0 20px; }
.left-desc { font-size: 16px; color: #94a3b8; margin: 0 0 48px; }

.left-features { display: flex; flex-direction: column; gap: 16px; }
.left-feature { display: flex; align-items: center; gap: 10px; font-size: 16px; color: #e2e8f0; }

.login-right {
  background: #f8fafc;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
}

.login-box { width: 400px; }

.box-title { font-size: 26px; font-weight: 800; color: #0f172a; margin: 0 0 8px; }
.box-subtitle { font-size: 14px; color: #64748b; margin: 0 0 28px; }

.submit-btn { width: 100%; margin-top: 8px; }

.demo-tip {
  margin-top: 20px;
  text-align: center;
  font-size: 13px;
  color: #94a3b8;
}

@media (max-width: 900px) {
  .login-page { grid-template-columns: 1fr; }
  .login-left { display: none; }
}
</style>

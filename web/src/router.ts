/**
 * Vue Router 配置
 * 定义首页、文书生成、案例检索、法规查询、历史记录等路由
 */
import { createRouter, createWebHistory } from 'vue-router';
import { useUserStore } from './stores/user';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'Home',
      component: () => import('./pages/home/index.vue'),
      meta: { public: true },
    },
    {
      path: '/login',
      name: 'Login',
      component: () => import('./pages/login/index.vue'),
      meta: { public: true },
    },
    {
      path: '/generate',
      name: 'Generate',
      component: () => import('./pages/generate/index.vue'),
    },
    {
      path: '/documents/:id',
      name: 'DocumentDetail',
      component: () => import('./pages/document-detail/index.vue'),
    },
    {
      path: '/cases',
      name: 'Cases',
      component: () => import('./pages/cases/index.vue'),
      meta: { public: true },
    },
    {
      path: '/cases/:id',
      name: 'CaseDetail',
      component: () => import('./pages/case-detail/index.vue'),
      meta: { public: true },
    },
    {
      path: '/laws',
      name: 'Laws',
      component: () => import('./pages/laws/index.vue'),
      meta: { public: true },
    },
    {
      path: '/history',
      name: 'History',
      component: () => import('./pages/history/index.vue'),
    },
    {
      path: '/model-config',
      name: 'ModelConfig',
      component: () => import('./pages/model-config/index.vue'),
    },
  ],
});

// 路由守卫：未登录用户跳转到登录页（公开路由除外）
router.beforeEach((to, from, next) => {
  const userStore = useUserStore();

  if (!to.meta.public && !userStore.token) {
    next('/login');
    return;
  }

  next();
});

export default router;

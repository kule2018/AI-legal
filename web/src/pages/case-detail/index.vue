<template>
  <div class="case-detail-page">
    <div class="page-banner">
      <div class="banner-inner">
        <el-breadcrumb separator="/">
          <el-breadcrumb-item :to="{ path: '/cases' }">案例检索</el-breadcrumb-item>
          <el-breadcrumb-item>案例详情</el-breadcrumb-item>
        </el-breadcrumb>
        <h1 class="banner-title">案例详情</h1>
      </div>
    </div>

    <div class="page-container" v-loading="loading">
      <template v-if="detail">
        <div class="detail-header">
          <h1 class="detail-title">{{ detail.title }}</h1>
          <div class="detail-meta">
            <div class="meta-item">
              <span class="meta-label">案号</span>
              <span class="meta-value">{{ detail.caseNumber || '—' }}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">审理法院</span>
              <span class="meta-value">{{ detail.court || '—' }}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">案由</span>
              <span class="meta-value">
                <el-tag size="small" effect="dark" :style="{ background: tagColor(detail.disputeType) }">
                  {{ detail.disputeType || '—' }}
                </el-tag>
              </span>
            </div>
            <div class="meta-item">
              <span class="meta-label">裁判日期</span>
              <span class="meta-value">{{ formatDate(detail.judgmentDate) }}</span>
            </div>
          </div>
        </div>

        <div class="detail-body">
          <div class="detail-main">
            <el-card class="detail-card" shadow="never">
              <h3 class="section-title">案情概要</h3>
              <p class="section-text">{{ detail.summary || '（暂无案情概要）' }}</p>

              <h3 class="section-title">裁判结果</h3>
              <div class="judgment-box">
                <p class="section-text">{{ detail.judgment || '（暂无裁判结果）' }}</p>
              </div>

              <h3 class="section-title">引用的法条</h3>
              <div class="law-list" v-if="citedLaws.length">
                <div class="law-item" v-for="(law, i) in citedLaws" :key="i">
                  <el-icon color="#10b981"><CollectionTag /></el-icon>
                  <span>{{ law }}</span>
                </div>
              </div>
              <p class="section-text muted" v-else>（暂无引用法条）</p>
            </el-card>

            <el-card class="detail-card similar-card" shadow="never" v-if="similarCases.length">
              <h3 class="section-title">相似案例</h3>
              <div class="similar-list">
                <div class="similar-item" v-for="item in similarCases" :key="item.id" @click="goDetail(item.id)">
                  <div class="similar-title">{{ item.title }}</div>
                  <div class="similar-meta">{{ item.court || '—' }} · {{ item.disputeType || '—' }}</div>
                </div>
              </div>
            </el-card>
          </div>

          <div class="detail-side">
            <el-card class="side-card" shadow="never">
              <h3 class="side-title">本案参考</h3>
              <p class="side-desc">基于当前案例的案由和事实，快速生成对应法律文书。</p>
              <el-button type="primary" size="large" class="generate-btn" @click="generateDocument">
                <el-icon><DocumentAdd /></el-icon>
                基于此案例生成文书
              </el-button>
            </el-card>
          </div>
        </div>

        <div class="detail-actions">
          <el-button size="large" @click="$router.push('/cases')">
            <el-icon><ArrowLeft /></el-icon> 返回案例列表
          </el-button>
        </div>
      </template>

      <el-empty v-else description="未找到案例详情" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ArrowLeft, CollectionTag, DocumentAdd } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import { getCaseDetail, recommendCases } from '../../api/cases';

const route = useRoute();
const router = useRouter();
const loading = ref(false);
const detail = ref<any>(null);
const similarCases = ref<any[]>([]);
const citedLaws = ref<string[]>([]);

const disputeTypes = ['民间借贷', '交通事故', '劳动争议', '合同纠纷', '侵权责任', '婚姻家庭', '房产物业', '知识产权'];
const colors = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ef4444', '#ec4899', '#06b6d4', '#14b8a6'];

function tagColor(type: string) {
  const idx = disputeTypes.indexOf(type);
  return idx >= 0 ? colors[idx % colors.length] : '#64748b';
}

function formatDate(d: any) {
  if (!d) return '—';
  const date = new Date(d);
  if (isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\//g, '-');
}

async function load() {
  loading.value = true;
  try {
    const res: any = await getCaseDetail(route.params.id as string);
    const data = res.data?.data || res.data;
    detail.value = data;

    const laws = data?.citedLaws || data?.cited_laws || data?.applicableLaws || data?.applicable_laws;
    citedLaws.value = Array.isArray(laws) ? laws : [];

    if (data?.disputeType) {
      try {
        const recRes: any = await recommendCases(data.disputeType);
        const recData = recRes.data?.data || recRes.data;
        const list = Array.isArray(recData) ? recData : recData?.items || [];
        similarCases.value = list.filter((c: any) => String(c.id) !== String(data.id)).slice(0, 5);
      } catch {
        similarCases.value = [];
      }
    }
  } catch (e: any) {
    ElMessage.error(e.response?.data?.message || '加载案例详情失败');
  } finally {
    loading.value = false;
  }
}

function goDetail(id: string | number) {
  router.push(`/cases/${id}`);
}

function generateDocument() {
  if (!detail.value) return;
  router.push({
    path: '/generate',
    query: {
      type: detail.value.disputeType,
      title: detail.value.title,
      caseId: detail.value.id,
    },
  });
}

onMounted(() => load());
</script>

<style scoped>
.case-detail-page {
  min-height: calc(100vh - 64px);
  background: #f8fafc;
}

.page-banner {
  background: linear-gradient(135deg, #0b1120 0%, #172033 100%);
  color: #fff;
  padding: 28px 24px 32px;
}

.banner-inner {
  max-width: 1100px;
  margin: 0 auto;
}

.banner-title {
  font-size: 26px;
  font-weight: 800;
  margin: 14px 0 0;
}

:deep(.el-breadcrumb__inner),
:deep(.el-breadcrumb__inner a) {
  color: #94a3b8 !important;
}
:deep(.el-breadcrumb__item:last-child .el-breadcrumb__inner) {
  color: #e2e8f0 !important;
}

.page-container {
  max-width: 1100px;
  margin: 0 auto;
  padding: 28px 24px 80px;
}

.detail-header {
  background: #fff;
  border-radius: 16px;
  padding: 28px 32px;
  margin-bottom: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.detail-title {
  font-size: 22px;
  font-weight: 800;
  color: #0f172a;
  margin: 0 0 18px;
  line-height: 1.4;
}

.detail-meta {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.meta-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.meta-label {
  font-size: 13px;
  color: #94a3b8;
}

.meta-value {
  font-size: 14px;
  color: #0f172a;
  font-weight: 500;
}

.detail-body {
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: 24px;
}

.detail-card {
  border-radius: 16px;
  margin-bottom: 20px;
}

.section-title {
  font-size: 16px;
  font-weight: 700;
  color: #0f172a;
  margin: 24px 0 12px;
}

.section-title:first-child {
  margin-top: 0;
}

.section-text {
  font-size: 14px;
  line-height: 1.8;
  color: #475569;
  margin: 0;
}

.section-text.muted {
  color: #94a3b8;
}

.judgment-box {
  background: #ecfdf5;
  border: 1px solid #a7f3d0;
  border-radius: 12px;
  padding: 16px 20px;
}

.law-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.law-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #475569;
  padding: 10px 14px;
  background: #f8fafc;
  border-radius: 8px;
}

.similar-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.similar-item {
  padding: 14px;
  border-radius: 10px;
  background: #f8fafc;
  cursor: pointer;
  transition: background 0.2s;
}

.similar-item:hover {
  background: #f1f5f9;
}

.similar-title {
  font-size: 14px;
  font-weight: 600;
  color: #0f172a;
  margin-bottom: 6px;
}

.similar-meta {
  font-size: 12px;
  color: #64748b;
}

.detail-side {
  align-self: flex-start;
}

.side-card {
  border-radius: 16px;
}

.side-title {
  font-size: 15px;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 10px;
}

.side-desc {
  font-size: 13px;
  color: #64748b;
  line-height: 1.6;
  margin: 0 0 18px;
}

.generate-btn {
  width: 100%;
}

.detail-actions {
  margin-top: 32px;
}

@media (max-width: 900px) {
  .detail-body {
    grid-template-columns: 1fr;
  }

  .detail-meta {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 640px) {
  .detail-meta {
    grid-template-columns: 1fr;
  }
}
</style>

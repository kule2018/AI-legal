<template>
  <div class="cases-page">
    <div class="page-banner">
      <div class="banner-inner">
        <div class="banner-text">
          <h1 class="banner-title">案例检索</h1>
          <p class="banner-desc">搜索公开裁判案例，了解相似案件的判决结果</p>
        </div>
        <el-button type="primary" size="large" class="new-case-btn" @click="showAIGenerate = !showAIGenerate">
          <el-icon><Plus /></el-icon> 生成新案例
        </el-button>
      </div>
    </div>

    <div class="page-container">
      <!-- AI 生成新案例 -->
      <div v-show="showAIGenerate" class="ai-generate-panel">
        <div class="ai-generate-header">
          <div class="ai-generate-title">
            <el-icon class="ai-icon" size="18"><MagicStick /></el-icon>
            <span>AI 生成新案例</span>
            <span class="ai-sub">（DeepSeek 驱动，自动去重，实时同步至案例库）</span>
          </div>
          <el-button link type="primary" @click="showAIGenerate = false">收起</el-button>
        </div>
        <div class="ai-generate-body">
          <el-input
            v-model="aiPrompt"
            type="textarea"
            :rows="2"
            resize="none"
            placeholder="输入关键词或案情，如：知识产权纠纷、刑事犯罪..."
            class="ai-generate-input"
            @keydown.enter.prevent="handleGenerate"
          />
          <el-button type="primary" size="large" :loading="aiLoading" class="ai-generate-btn" @click="handleGenerate">
            <el-icon v-if="!aiLoading"><Promotion /></el-icon> 开始生成
          </el-button>
        </div>
      </div>

      <div class="search-bar">
        <el-input v-model="keyword" placeholder="输入关键词检索案例（案由、法院、案情关键词）..." size="large" class="search-input"
          @keyup.enter="handleSearch">
          <template #prefix><el-icon><Search /></el-icon></template>
        </el-input>
        <el-button type="primary" size="large" @click="handleSearch">
          搜索
        </el-button>
      </div>

      <div class="quick-tags">
        <span v-for="tag in quickTags" :key="tag" class="quick-tag" :class="{ active: keyword === tag || disputeType === tag }" @click="applyTag(tag)">
          {{ tag }}
        </span>
      </div>

      <div v-loading="loading" class="cases-list">
        <div class="cases-summary" v-if="total > 0">共找到 <strong>{{ total }}</strong> 份相关案例</div>
        <el-card v-for="item in list" :key="item.id" class="case-card hover-card" shadow="hover"
          @click="$router.push(`/cases/${item.id}`)">
          <div class="case-top">
            <el-tag size="small" effect="dark" :style="{ background: tagColor(item.dispute_type || item.disputeType) }">{{ item.dispute_type || item.disputeType }}</el-tag>
            <span class="case-court">{{ item.court }}</span>
          </div>
          <h3 class="case-title">{{ item.title }}</h3>
          <p class="case-summary">{{ item.summary }}</p>
          <div class="case-footer">
            <span class="case-date">裁判日期：{{ (item.judgment_date || item.judgmentDate)?.slice(0, 10) }}</span>
            <span class="case-arrow"><el-icon><ArrowRight /></el-icon></span>
          </div>
        </el-card>
        <el-empty v-if="!loading && !list.length" description="未找到相关案例" />
      </div>

      <div class="pagination" v-if="total > 0">
        <el-pagination v-model:current-page="page" :page-size="limit" :total="total"
          layout="prev, pager, next, total" @current-change="handleSearch" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { Search, ArrowRight, Plus, MagicStick, Promotion } from '@element-plus/icons-vue';
import { searchCases, generateCase } from '../../api/cases';

const router = useRouter();
const keyword = ref('');
const disputeType = ref('');
const loading = ref(false);
const aiLoading = ref(false);
const showAIGenerate = ref(true);
const aiPrompt = ref('');
const list = ref<any[]>([]);
const page = ref(1);
const limit = ref(10);
const total = ref(0);

const quickTags = ['劳动争议', '无故辞退', '经济补偿金', '2023年', '一审民事'];

const disputeTypes = ['民间借贷', '交通事故', '劳动争议', '合同纠纷', '侵权责任', '婚姻家庭', '房产物业', '知识产权'];
const colors = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ef4444', '#ec4899', '#06b6d4', '#14b8a6'];
function tagColor(type: string) {
  const idx = disputeTypes.indexOf(type);
  return idx >= 0 ? colors[idx % colors.length] : '#64748b';
}

function applyTag(tag: string) {
  if (/^\d{4}年$/.test(tag)) {
    keyword.value = tag.replace('年', '');
  } else {
    keyword.value = tag;
    disputeType.value = tag;
  }
  page.value = 1;
  handleSearch();
}

async function handleSearch() {
  loading.value = true;
  try {
    const res: any = await searchCases({
      page: page.value, limit: limit.value,
      keyword: keyword.value || undefined,
      dispute_type: disputeType.value || undefined,
    });
    list.value = res.data?.items || res.data || [];
    total.value = res.data?.total ?? 0;
  } finally {
    loading.value = false;
  }
}

async function handleGenerate() {
  if (!aiPrompt.value.trim()) {
    ElMessage.warning('请输入关键词或案情描述');
    return;
  }
  aiLoading.value = true;
  try {
    const res: any = await generateCase({ description: aiPrompt.value.trim() });
    const item = res.data || res;
    ElMessage.success('案例生成成功');
    aiPrompt.value = '';
    if (item && item.id) {
      router.push(`/cases/${item.id}`);
    } else {
      handleSearch();
    }
  } catch (e: any) {
    ElMessage.error(e.response?.data?.message || e.message || '生成失败');
  } finally {
    aiLoading.value = false;
  }
}

onMounted(() => { handleSearch(); });
</script>

<style scoped>
.page-banner {
  background: linear-gradient(135deg, #0b1120 0%, #172033 100%);
  color: #fff;
  padding: 42px 24px;
}

.banner-inner {
  max-width: 1000px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.banner-title { font-size: 28px; font-weight: 800; margin: 0 0 8px; }
.banner-desc { font-size: 14px; color: #94a3b8; margin: 0; }

.new-case-btn {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  border: none;
  padding: 0 22px;
}

.page-container { max-width: 1000px; margin: 0 auto; padding: 28px 24px 80px; }

/* AI 生成区 */
.ai-generate-panel {
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
  border-radius: 12px;
  padding: 18px 20px;
  margin-bottom: 24px;
}

.ai-generate-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.ai-generate-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 700;
  color: #047857;
}

.ai-icon {
  color: #10b981;
}

.ai-sub {
  font-size: 12px;
  font-weight: 400;
  color: #6b7280;
}

.ai-generate-body {
  display: flex;
  gap: 12px;
}

.ai-generate-input {
  flex: 1;
}

.ai-generate-input :deep(.el-textarea__inner) {
  border-radius: 8px;
  border-color: #d1fae5;
  background: #fff;
}

.ai-generate-btn {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  border: none;
  padding: 0 22px;
  white-space: nowrap;
}

/* 搜索 */
.search-bar {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.search-input { flex: 1; }
.search-input :deep(.el-input__wrapper) { border-radius: 8px; }

.quick-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 24px;
}

.quick-tag {
  padding: 6px 14px;
  background: #f1f5f9;
  border-radius: 20px;
  font-size: 13px;
  color: #475569;
  cursor: pointer;
  transition: all 0.2s;
  user-select: none;
}

.quick-tag:hover,
.quick-tag.active {
  background: #dcfce7;
  color: #047857;
}

/* 列表 */
.cases-summary {
  font-size: 14px;
  color: #64748b;
  margin-bottom: 16px;
}

.cases-summary strong {
  color: #10b981;
}

.cases-list { min-height: 200px; }

.case-card {
  margin-bottom: 16px;
  cursor: pointer;
  border-radius: 12px;
  transition: var(--transition);
}

.case-top {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.case-court { font-size: 13px; color: #94a3b8; }

.case-title {
  font-size: 17px;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 10px;
  line-height: 1.5;
}

.case-summary {
  font-size: 14px;
  line-height: 1.6;
  color: #64748b;
  margin: 0 0 14px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.case-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid #f1f5f9;
}

.case-date { font-size: 12px; color: #94a3b8; }
.case-arrow { color: #94a3b8; }

.pagination { margin-top: 30px; display: flex; justify-content: center; }

@media (max-width: 768px) {
  .banner-inner {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  .ai-generate-body {
    flex-direction: column;
  }
  .search-bar { flex-wrap: wrap; }
}
</style>

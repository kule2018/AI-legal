<template>
  <div class="laws-page">
    <div class="page-banner">
      <div class="banner-inner">
        <h1 class="banner-title">法规查询</h1>
        <p class="banner-desc">覆盖法律法规、司法解释与部门规章，支持关键词快速检索</p>
      </div>
    </div>

    <div class="page-container">
      <div class="search-bar">
        <el-input v-model="keyword" placeholder="输入法规名称、法条关键词进行搜索" size="large" class="search-input"
          @keyup.enter="handleSearch">
          <template #prefix><el-icon><Search /></el-icon></template>
        </el-input>
        <el-select v-model="category" placeholder="法规分类" clearable size="large" class="cat-select" @change="handleSearch">
          <el-option v-for="c in categories" :key="c" :label="c" :value="c" />
        </el-select>
        <el-button type="primary" size="large" @click="handleSearch">
          <el-icon><Search /></el-icon> 查询
        </el-button>
      </div>

      <div v-loading="loading" class="laws-list">
        <el-card v-for="item in list" :key="item.id" class="law-card hover-card" shadow="hover"
          @click="openDetail(item)">
          <div class="law-top">
            <el-tag size="small" effect="plain" type="success">{{ item.category }}</el-tag>
            <span class="law-level">{{ item.effect_level || '法律' }}</span>
          </div>
          <h3 class="law-title">{{ item.title }}</h3>
          <p class="law-content">{{ item.content }}</p>
          <div class="law-footer">
            <span class="law-date" v-if="item.promulgation_date">发布日期：{{ item.promulgation_date.slice(0, 10) }}</span>
            <span class="law-arrow"><el-icon><ArrowRight /></el-icon></span>
          </div>
        </el-card>
        <el-empty v-if="!loading && !list.length" description="未找到相关法规" />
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
import { Search, ArrowRight } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import { searchLaws } from '../../api/laws';

const router = useRouter();
const keyword = ref('');
const category = ref('');
const loading = ref(false);
const list = ref<any[]>([]);
const page = ref(1);
const limit = ref(10);
const total = ref(0);

const categories = ['法律', '行政法规', '司法解释', '部门规章', '地方性法规'];

async function handleSearch() {
  loading.value = true;
  try {
    const res: any = await searchLaws({
      page: page.value, limit: limit.value,
      keyword: keyword.value || undefined,
      category: category.value || undefined,
    });
    list.value = res.data?.data?.items || res.data?.items || res.data || [];
    total.value = res.data?.data?.total ?? res.data?.total ?? 0;
  } finally {
    loading.value = false;
  }
}

function openDetail(item: any) {
  if (item.id) router.push(`/laws/${item.id}`);
  else ElMessage.info('暂无可查看的详情');
}

onMounted(() => handleSearch());
</script>

<style scoped>
.page-banner {
  background: linear-gradient(135deg, #0b1120 0%, #172033 100%);
  color: #fff;
  padding: 48px 24px;
  text-align: center;
}
.banner-inner { max-width: 1280px; margin: 0 auto; }
.banner-title { font-size: 32px; font-weight: 800; margin: 0 0 8px; }
.banner-desc { font-size: 15px; color: #94a3b8; margin: 0; }

.page-container { max-width: 1000px; margin: 0 auto; padding: 32px 24px 80px; }

.search-bar { display: flex; gap: 12px; margin-bottom: 28px; }
.search-input { flex: 1; }
.cat-select { width: 180px; }

.laws-list { min-height: 200px; }

.law-card { margin-bottom: 16px; cursor: pointer; border-radius: 12px; transition: var(--transition); }

.law-top { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
.law-level { font-size: 12px; color: #94a3b8; }

.law-title { font-size: 17px; font-weight: 700; color: #0f172a; margin: 0 0 10px; }

.law-content {
  font-size: 14px; line-height: 1.7; color: #64748b; margin: 0 0 14px;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}

.law-footer {
  display: flex; justify-content: space-between; align-items: center;
  padding-top: 12px; border-top: 1px solid #f1f5f9;
}
.law-date { font-size: 12px; color: #94a3b8; }
.law-arrow { color: #94a3b8; }

.pagination { margin-top: 30px; display: flex; justify-content: center; }

@media (max-width: 768px) {
  .search-bar { flex-wrap: wrap; }
  .cat-select { width: 100%; }
}
</style>

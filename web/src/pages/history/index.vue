<template>
  <div class="history-page">
    <div class="page-banner">
      <div class="banner-inner">
        <h1 class="banner-title">历史记录</h1>
        <p class="banner-desc">集中管理您生成的法律文书，支持查看、编辑与删除</p>
      </div>
    </div>

    <div class="page-container">
      <div v-loading="loading" class="history-list">
        <el-card v-for="item in list" :key="item.id" class="history-card hover-card" shadow="hover"
          @click="openDoc(item)">
          <div class="history-icon">
            <el-icon size="22" color="#ffffff"><Document /></el-icon>
          </div>
          <div class="history-info">
            <h3 class="history-title">{{ item.title }}</h3>
            <div class="history-meta">
              <el-tag size="small" effect="plain" type="success">{{ item.disputeType || '—' }}</el-tag>
              <span class="history-type">{{ item.type || '—' }}</span>
              <span class="history-time">{{ item.createdAt?.slice(0, 10) || item.generatedAt?.slice(0, 10) }}</span>
            </div>
          </div>
          <div class="history-actions" @click.stop>
            <el-button size="small" @click="openDoc(item)">查看</el-button>
            <el-popconfirm title="确认删除该文书？" @confirm="remove(item)">
              <template #reference>
                <el-button size="small" type="danger" plain>删除</el-button>
              </template>
            </el-popconfirm>
          </div>
        </el-card>
        <el-empty v-if="!loading && !list.length" description="暂无生成记录">
          <el-button type="primary" @click="$router.push('/generate')">去生成</el-button>
        </el-empty>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { Document } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import { getDocuments, deleteDocument } from '../../api/documents';

const router = useRouter();
const loading = ref(false);
const list = ref<any[]>([]);

async function load() {
  loading.value = true;
  try {
    const res: any = await getDocuments({ limit: 50 });
    list.value = res.data?.data?.items || res.data?.items || res.data || [];
  } finally {
    loading.value = false;
  }
}

function openDoc(item: any) {
  router.push(`/documents/${item.id}`);
}

async function remove(item: any) {
  try {
    await deleteDocument(item.id);
    ElMessage.success('已删除');
    load();
  } catch (e: any) {
    ElMessage.error(e.message || '删除失败');
  }
}

onMounted(() => load());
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

.history-list { min-height: 200px; }

.history-card {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 16px;
  padding: 20px 24px;
  border-radius: 12px;
  cursor: pointer;
  transition: var(--transition);
}

.history-icon {
  width: 48px; height: 48px; border-radius: 12px;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}

.history-info { flex: 1; min-width: 0; }

.history-title {
  font-size: 16px; font-weight: 700; color: #0f172a; margin: 0 0 8px;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}

.history-meta { display: flex; align-items: center; gap: 12px; font-size: 13px; color: #94a3b8; }

.history-actions { display: flex; gap: 8px; flex-shrink: 0; }
</style>

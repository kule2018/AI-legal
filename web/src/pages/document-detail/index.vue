<template>
  <div class="document-detail-page">
    <div class="page-container">
      <div class="back-link" @click="$router.back()">
        <el-icon><ArrowLeft /></el-icon> 返回
      </div>

      <div v-loading="loading" v-if="doc">
        <div class="doc-header">
          <div>
            <h1 class="doc-title">{{ doc.title }}</h1>
            <div class="doc-meta">
              <el-tag size="small" effect="plain" type="success">{{ doc.disputeType || '—' }}</el-tag>
              <span>{{ doc.type || '—' }}</span>
              <span>创建于 {{ (doc.createdAt || doc.generatedAt)?.slice(0, 10) }}</span>
            </div>
          </div>
          <div class="doc-actions">
            <el-button @click="editMode = !editMode">
              <el-icon><EditPen /></el-icon> {{ editMode ? '预览' : '编辑' }}
            </el-button>
            <el-button type="primary" @click="download">
              <el-icon><Download /></el-icon> 下载
            </el-button>
          </div>
        </div>

        <el-card class="doc-card" shadow="never">
          <el-input v-if="editMode" v-model="doc.content" type="textarea" :rows="28" resize="none"
            @change="save" />
          <div v-else class="doc-content" v-html="rendered"></div>
        </el-card>
      </div>

      <el-empty v-if="!loading && !doc" description="未找到文书" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { marked } from 'marked';
import { ArrowLeft, EditPen, Download } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import { getDocumentDetail, updateDocument } from '../../api/documents';

const route = useRoute();
const router = useRouter();
const loading = ref(false);
const doc = ref<any>(null);
const editMode = ref(false);

const rendered = computed(() => marked(doc.value?.content || ''));

async function load() {
  loading.value = true;
  try {
    const res: any = await getDocumentDetail(route.params.id as string);
    doc.value = res.data?.data || res.data;
  } finally {
    loading.value = false;
  }
}

async function save() {
  if (!doc.value?.id) return;
  try {
    await updateDocument(doc.value.id, { content: doc.value.content });
    ElMessage.success('已保存');
  } catch (e: any) {
    ElMessage.error(e.message || '保存失败');
  }
}

function download() {
  const blob = new Blob([doc.value.content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${doc.value.title || '法律文书'}.md`;
  a.click();
  URL.revokeObjectURL(url);
}

onMounted(() => load());
</script>

<style scoped>
.page-container { max-width: 900px; margin: 0 auto; padding: 32px 24px 80px; }

.back-link {
  display: inline-flex; align-items: center; gap: 6px;
  color: #64748b; cursor: pointer; margin-bottom: 20px; font-size: 14px;
}
.back-link:hover { color: #10b981; }

.doc-header {
  display: flex; justify-content: space-between; align-items: flex-start;
  margin-bottom: 24px; gap: 16px;
}
.doc-title { font-size: 24px; font-weight: 800; color: #0f172a; margin: 0 0 12px; }
.doc-meta { display: flex; align-items: center; gap: 14px; font-size: 13px; color: #94a3b8; }
.doc-actions { display: flex; gap: 10px; flex-shrink: 0; }

.doc-card { border-radius: 16px; padding: 8px 24px; }
.doc-content { line-height: 1.8; color: #334155; }
.doc-content :deep(h1), .doc-content :deep(h2), .doc-content :deep(h3) {
  color: #0f172a; margin-top: 24px; margin-bottom: 12px;
}
.doc-content :deep(p) { margin: 10px 0; }

@media (max-width: 768px) {
  .doc-header { flex-direction: column; }
}
</style>

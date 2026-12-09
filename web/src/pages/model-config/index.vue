<template>
  <div class="mc-page">
    <div class="page-banner">
      <div class="banner-inner">
        <h1 class="banner-title">AI 模型配置</h1>
        <p class="banner-desc">管理多家供应商的对话与嵌入模型，配置将自动被多 Agent 编排流程选用</p>
      </div>
    </div>

    <div class="page-container">
      <div class="toolbar">
        <el-radio-group v-model="filterType" @change="load">
          <el-radio-button value="">全部</el-radio-button>
          <el-radio-button value="chat">对话模型</el-radio-button>
          <el-radio-button value="embedding">嵌入模型</el-radio-button>
        </el-radio-group>
        <el-button type="primary" :icon="Plus" @click="openCreate">新增模型</el-button>
      </div>

      <div v-loading="loading" class="mc-grid">
        <el-card
          v-for="item in list"
          :key="item.id"
          class="mc-card hover-card"
          shadow="hover"
          :class="{ disabled: !item.enabled }"
        >
          <div class="mc-card-head">
            <div class="mc-title">
              <span class="mc-name">{{ item.name }}</span>
              <el-tag size="small" :type="item.type === 'chat' ? 'primary' : 'warning'">
                {{ item.type === 'chat' ? '对话' : '嵌入' }}
              </el-tag>
            </div>
            <el-switch
              v-model="item.enabled"
              @change="onToggle(item, $event)"
              inline-prompt
              active-text="启用"
              inactive-text="停用"
            />
          </div>

          <div class="mc-body">
            <div class="mc-row"><span class="mc-label">供应商</span><span>{{ item.provider }}</span></div>
            <div class="mc-row"><span class="mc-label">模型</span><span>{{ item.model }}</span></div>
            <div class="mc-row"><span class="mc-label">接口地址</span><span class="mc-ellipsis" :title="item.baseUrl">{{ item.baseUrl || '—' }}</span></div>
            <div class="mc-row">
              <span class="mc-label">API Key</span>
              <span class="mc-key">{{ item.apiKeyMasked || '未设置' }}</span>
            </div>
          </div>

          <div class="mc-actions">
            <el-button size="small" @click="openEdit(item)">编辑</el-button>
            <el-popconfirm title="确认删除该配置？" @confirm="remove(item)">
              <template #reference>
                <el-button size="small" type="danger" plain>删除</el-button>
              </template>
            </el-popconfirm>
          </div>
        </el-card>

        <el-empty v-if="!loading && !list.length" description="暂无模型配置" class="mc-empty">
          <el-button type="primary" @click="openCreate">新增模型</el-button>
        </el-empty>
      </div>
    </div>

    <!-- 新增 / 编辑抽屉 -->
    <el-drawer v-model="drawerVisible" :title="editingId ? '编辑模型配置' : '新增模型配置'" size="460px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="92px" label-position="right">
        <el-form-item label="名称" prop="name">
          <el-input v-model="form.name" placeholder="如 OpenAI-主力" />
        </el-form-item>
        <el-form-item label="类型" prop="type">
          <el-radio-group v-model="form.type">
            <el-radio value="chat">对话模型</el-radio>
            <el-radio value="embedding">嵌入模型</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="供应商" prop="provider">
          <el-select v-model="form.provider" placeholder="选择或输入供应商" filterable allow-create>
            <el-option label="openai" value="openai" />
            <el-option label="deepseek" value="deepseek" />
            <el-option label="qwen" value="qwen" />
            <el-option label="azure" value="azure" />
            <el-option label="ollama" value="ollama" />
          </el-select>
        </el-form-item>
        <el-form-item label="模型标识" prop="model">
          <el-input v-model="form.model" placeholder="如 gpt-4o / deepseek-chat" />
        </el-form-item>
        <el-form-item label="接口地址" prop="baseUrl">
          <el-input v-model="form.baseUrl" placeholder="https://api.openai.com/v1" />
        </el-form-item>
        <el-form-item label="API Key" prop="apiKey">
          <el-input
            v-model="form.apiKey"
            type="password"
            show-password
            :placeholder="editingId ? '留空表示不修改' : '输入密钥，保存后加密存储'"
          />
        </el-form-item>
        <el-form-item label="排序权重" prop="sortOrder">
          <el-input-number v-model="form.sortOrder" :min="0" :max="999" />
          <span class="mc-tip">数值越小越优先被 Agent 选用</span>
        </el-form-item>
        <el-form-item label="启用">
          <el-switch v-model="form.enabled" />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="drawerVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submit">保存</el-button>
      </template>
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { Plus } from '@element-plus/icons-vue';
import { ElMessage, FormInstance, FormRules } from 'element-plus';
import { modelConfigApi, ModelConfigItem } from '../../api/model-config';

const loading = ref(false);
const saving = ref(false);
const list = ref<ModelConfigItem[]>([]);
const filterType = ref('');

const drawerVisible = ref(false);
const editingId = ref<number | null>(null);
const formRef = ref<FormInstance>();

const form = reactive({
  name: '',
  provider: 'openai',
  type: 'chat' as 'chat' | 'embedding',
  model: '',
  baseUrl: '',
  apiKey: '',
  sortOrder: 0,
  enabled: true,
});

const rules: FormRules = {
  name: [{ required: true, message: '请输入名称', trigger: 'blur' }],
  provider: [{ required: true, message: '请选择供应商', trigger: 'change' }],
  model: [{ required: true, message: '请输入模型标识', trigger: 'blur' }],
};

async function load() {
  loading.value = true;
  try {
    const params: any = {};
    if (filterType.value) params.type = filterType.value;
    const res: any = await modelConfigApi.list(params);
    // 兼容 { data: [...] } 与 [...] 两种返回
    list.value = res?.data?.data || res?.data || res || [];
  } finally {
    loading.value = false;
  }
}

function resetForm() {
  Object.assign(form, {
    name: '',
    provider: 'openai',
    type: 'chat',
    model: '',
    baseUrl: '',
    apiKey: '',
    sortOrder: 0,
    enabled: true,
  });
}

function openCreate() {
  editingId.value = null;
  resetForm();
  drawerVisible.value = true;
}

function openEdit(item: ModelConfigItem) {
  editingId.value = item.id;
  Object.assign(form, {
    name: item.name,
    provider: item.provider,
    type: item.type,
    model: item.model,
    baseUrl: item.baseUrl || '',
    apiKey: '',
    sortOrder: item.sortOrder,
    enabled: item.enabled,
  });
  drawerVisible.value = true;
}

async function submit() {
  if (!formRef.value) return;
  await formRef.value.validate(async (valid) => {
    if (!valid) return;
    saving.value = true;
    try {
      const payload: any = { ...form };
      if (editingId.value && !payload.apiKey) {
        // 编辑且未填写密钥：不提交 apiKey，保留原值
        delete payload.apiKey;
      }
      if (editingId.value) {
        await modelConfigApi.update(editingId.value, payload);
        ElMessage.success('已更新');
      } else {
        await modelConfigApi.create(payload);
        ElMessage.success('已新增');
      }
      drawerVisible.value = false;
      await load();
    } finally {
      saving.value = false;
    }
  });
}

async function toggle(item: ModelConfigItem, val: boolean) {
  try {
    await modelConfigApi.update(item.id, { enabled: val });
    ElMessage.success(val ? '已启用' : '已停用');
  } catch {
    item.enabled = !val;
  }
}

function onToggle(item: ModelConfigItem, ev: Event | boolean) {
  const val = typeof ev === 'boolean' ? ev : (ev as any).value ?? ev;
  toggle(item, val);
}

async function remove(item: ModelConfigItem) {
  try {
    await modelConfigApi.remove(item.id);
    ElMessage.success('已删除');
    await load();
  } catch {
    /* 错误已由拦截器提示 */
  }
}

onMounted(load);
</script>

<style scoped>
.mc-page {
  min-height: calc(100vh - 64px);
}
.page-banner {
  height: 160px;
  background: linear-gradient(120deg, #0b1120 0%, #172033 60%, #0f2e2a 100%);
  display: flex;
  align-items: center;
}
.banner-inner {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 24px;
  width: 100%;
}
.banner-title {
  color: #fff;
  font-size: 26px;
  margin: 0 0 8px;
}
.banner-desc {
  color: #94a3b8;
  margin: 0;
  font-size: 14px;
}
.page-container {
  max-width: 1280px;
  margin: 0 auto;
  padding: 24px;
}
.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}
.mc-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 18px;
}
.mc-card.disabled {
  opacity: 0.6;
}
.mc-card-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
}
.mc-title {
  display: flex;
  align-items: center;
  gap: 10px;
}
.mc-name {
  font-size: 16px;
  font-weight: 700;
  color: #0f172a;
}
.mc-body {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
}
.mc-row {
  display: flex;
  font-size: 13px;
  color: #334155;
}
.mc-label {
  width: 72px;
  color: #94a3b8;
  flex-shrink: 0;
}
.mc-ellipsis {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.mc-key {
  font-family: monospace;
  color: #059669;
}
.mc-actions {
  display: flex;
  gap: 10px;
  border-top: 1px solid #f1f5f9;
  padding-top: 14px;
}
.mc-empty {
  grid-column: 1 / -1;
}
.mc-tip {
  margin-left: 10px;
  font-size: 12px;
  color: #94a3b8;
}
</style>

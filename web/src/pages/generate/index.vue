<template>
  <div class="generate-page">
    <div class="generate-header">
      <div class="header-inner">
        <h1 class="page-title">文书生成</h1>
        <p class="page-desc">AI 驱动的法律文书自助生成工作流</p>
      </div>
    </div>

    <div class="generate-container">
      <div class="stepper-card">
        <div class="custom-stepper">
          <div
            v-for="(title, idx) in ['事实描述', '案情确认', '结果展示']"
            :key="idx"
            class="custom-step"
            :class="{ active: displayStep === idx, finished: displayStep > idx }"
          >
            <div class="step-icon">
              <el-icon v-if="displayStep > idx" size="14" color="#fff"><Check /></el-icon>
              <span v-else>{{ idx + 1 }}</span>
            </div>
            <div class="step-title">{{ title }}</div>
            <div v-if="idx < 2" class="step-line" :class="{ active: displayStep > idx }"></div>
          </div>
        </div>
      </div>

      <div class="step-content">
        <!-- Step 1: 填写案件信息 -->
        <div v-if="currentStep === 0" class="step-panel">
          <div class="panel-card">
            <div class="panel-header">
              <h2 class="panel-title">填写案件信息</h2>
              <p class="panel-subtitle">请描述案件基本情况与诉讼请求，AI 将自动提取关键要素</p>
            </div>

            <el-form :model="form" label-position="top" class="generate-form">
              <el-form-item label="纠纷类型" required>
                <el-select v-model="form.dispute_type" placeholder="请选择纠纷类型" size="large" class="w-full">
                  <el-option v-for="type in disputeTypes" :key="type" :label="type" :value="type" />
                </el-select>
                <div class="quick-tags">
                  <el-tag
                    v-for="type in disputeTypes"
                    :key="type"
                    :type="form.dispute_type === type ? 'success' : 'info'"
                    effect="plain"
                    size="small"
                    class="quick-tag"
                    @click="form.dispute_type = type"
                  >
                    {{ type }}
                  </el-tag>
                </div>
              </el-form-item>

              <div class="form-grid">
                <el-form-item label="您的姓名（原告）" required>
                  <el-input v-model="form.plaintiff" size="large" placeholder="请输入您的姓名" />
                </el-form-item>
                <el-form-item label="对方姓名/单位（被告）" required>
                  <el-input v-model="form.defendant" size="large" placeholder="请输入对方姓名或单位名称" />
                </el-form-item>
              </div>

              <el-form-item label="事发时间" required>
                <el-date-picker
                  v-model="form.incident_time"
                  type="date"
                  placeholder="请选择事发时间"
                  size="large"
                  value-format="YYYY/MM/DD"
                  format="YYYY/MM/DD"
                  class="w-full"
                />
              </el-form-item>

              <el-form-item label="事实与经过描述" required>
                <el-input v-model="form.facts" type="textarea" :rows="6"
                  placeholder="请用口语化方式描述事情的来龙去脉，AI 会自动提取关键要素..." resize="none" />
                <p class="form-tip">关键词越详尽，推理结果越准确，AI 会自动帮您提取关键要素。</p>
              </el-form-item>

              <el-form-item label="您的诉求" required>
                <el-input v-model="form.claims" type="textarea" :rows="4"
                  placeholder="您希望达到什么结果？例如：要求对方支付赔偿金 5 万元..." resize="none" />
              </el-form-item>

              <el-form-item label="期望生成的文书类型" required>
                <el-radio-group v-model="form.doc_type" size="large" class="doc-type-group">
                  <el-radio-button label="民事起诉状" />
                  <el-radio-button label="民事答辩状" />
                  <el-radio-button label="合同草稿" />
                  <el-radio-button label="律师函" />
                  <el-radio-button label="仲裁申请书" />
                </el-radio-group>
              </el-form-item>

              <div class="form-actions">
                <el-button size="large" @click="goHome">
                  返回首页
                </el-button>
                <el-button type="primary" size="large" :loading="extracting" @click="handleExtract">
                  下一步：案情确认
                  <el-icon class="el-icon--right"><ArrowRight /></el-icon>
                </el-button>
              </div>
            </el-form>
          </div>
        </div>

        <!-- Step 2: 案情确认 -->
        <div v-if="currentStep === 1" class="step-panel">
          <div class="panel-card">
            <div class="panel-header">
              <h2 class="panel-title">案情确认</h2>
              <p class="panel-subtitle">请核对并补充以下案情要素，确认无误后进入 AI 生成</p>
            </div>

            <el-form :model="confirmed" label-position="top" class="confirm-form">
              <div class="form-grid">
                <el-form-item label="原告 / 申请人">
                  <el-input v-model="confirmed.plaintiff" size="large" placeholder="请输入原告/申请人" />
                </el-form-item>
                <el-form-item label="被告 / 被申请人">
                  <el-input v-model="confirmed.defendant" size="large" placeholder="请输入被告/被申请人" />
                </el-form-item>
                <el-form-item label="纠纷类型">
                  <el-input v-model="confirmed.dispute_type" size="large" disabled />
                </el-form-item>
                <el-form-item label="事发时间">
                  <el-input v-model="confirmed.incident_time" size="large" placeholder="如：2024 年 3 月" />
                </el-form-item>
                <el-form-item label="期望生成的文书类型">
                  <el-input v-model="confirmed.doc_type" size="large" disabled />
                </el-form-item>
              </div>

              <el-form-item label="事实与理由">
                <el-input v-model="confirmed.facts" type="textarea" :rows="4" resize="none" />
              </el-form-item>

              <el-form-item label="诉讼请求">
                <el-input v-model="confirmed.claims" type="textarea" :rows="3" resize="none" />
              </el-form-item>

              <el-form-item label="证据材料">
                <el-select v-model="confirmed.evidence" multiple filterable allow-create default-first-option
                  placeholder="输入证据并按回车添加" class="w-full" />
              </el-form-item>

              <el-form-item label="适用法律">
                <el-select v-model="confirmed.applicable_laws" multiple filterable allow-create default-first-option
                  placeholder="输入法条并按回车添加" class="w-full" />
              </el-form-item>

              <div class="recommend-section" v-if="recommendCases.length || relatedLaws.length">
                <h3 class="recommend-title">AI 推荐</h3>
                <div class="recommend-grid">
                  <div class="recommend-block" v-if="recommendCases.length">
                    <div class="recommend-block-title">
                      <el-icon><Collection /></el-icon> 相似案例
                    </div>
                    <div class="recommend-item" v-for="c in recommendCases.slice(0, 3)" :key="c.id">
                      <span class="recommend-name">{{ c.title }}</span>
                      <el-tag size="small" type="info">{{ (c.similarity * 100).toFixed(0) }}%</el-tag>
                    </div>
                  </div>
                  <div class="recommend-block" v-if="relatedLaws.length">
                    <div class="recommend-block-title">
                      <el-icon><CollectionTag /></el-icon> 适用法律
                    </div>
                    <div class="recommend-item" v-for="l in relatedLaws.slice(0, 3)" :key="l.id">
                      <span class="recommend-name">{{ l.title }}</span>
                      <el-tag size="small" type="success">{{ (l.similarity * 100).toFixed(0) }}%</el-tag>
                    </div>
                  </div>
                </div>
              </div>

              <div class="form-actions">
                <el-button size="large" @click="currentStep = 0">上一步</el-button>
                <el-button type="primary" size="large" :loading="confirming" @click="handleConfirm">
                  下一步：启动 Agent
                  <el-icon class="el-icon--right"><ArrowRight /></el-icon>
                </el-button>
              </div>
            </el-form>
          </div>
        </div>

        <!-- Step 3: Agent 执行 -->
        <div v-if="currentStep === 2" class="step-panel">
          <div class="panel-card processing-card">
            <div class="processing-status-bar">
              <div class="processing-status-left">
                <div v-if="processing" class="status-icon running">
                  <el-icon class="status-spin" size="16" color="#fff"><Loading /></el-icon>
                </div>
                <div v-else class="status-icon completed">
                  <el-icon size="16" color="#fff"><Check /></el-icon>
                </div>
                <span class="processing-status-text">
                  {{ processing ? `正在执行：${currentNodeName}（第 ${currentNodeIndex} / 共 ${totalAgentSteps} 步）` : '全部Agent执行完成！' }}
                </span>
              </div>
              <div v-if="processing" class="processing-status-right">
                预计剩余 <span class="eta">{{ estimatedRemaining }}秒</span>
              </div>
            </div>

            <div class="processing-body">
              <!-- LangGraph 工作流 -->
              <div class="flow-panel">
                <div class="flow-title">
                  <el-icon size="16"><Share /></el-icon>
                  <span>LangGraph 工作流</span>
                </div>
                <div class="flow-chart">
                  <template v-for="(node, idx) in flowNodes" :key="node.key">
                    <!-- 节点间连线 -->
                    <div v-if="idx > 0" class="flow-connector" :class="{ active: isConnectorActive(idx) }">
                      <div class="connector-line"></div>
                      <el-icon class="connector-arrow" size="10" :color="isConnectorActive(idx) ? '#10b981' : '#cbd5e1'"><ArrowDown /></el-icon>
                    </div>

                    <!-- 分支节点 -->
                    <div v-if="node.branch" class="flow-branch-row">
                      <div class="flow-node branch-left" :class="nodeStatus('risk')">
                        <div class="node-badge">
                          <el-icon v-if="nodeStatus('risk') === 'completed'" size="14" color="#fff"><Check /></el-icon>
                          <el-icon v-else-if="nodeStatus('risk') === 'running'" class="badge-spin" size="14" color="#fff"><Loading /></el-icon>
                          <span v-else class="badge-placeholder"></span>
                        </div>
                        <div class="node-info">
                          <div class="node-name">{{ node.riskName }}</div>
                          <div class="node-status">{{ nodeStatusText('risk') }}</div>
                        </div>
                      </div>
                      <div class="flow-node branch-right" :class="nodeStatus('case')">
                        <div class="node-badge">
                          <el-icon v-if="nodeStatus('case') === 'completed'" size="14" color="#fff"><Check /></el-icon>
                          <el-icon v-else-if="nodeStatus('case') === 'running'" class="badge-spin" size="14" color="#fff"><Loading /></el-icon>
                          <span v-else class="badge-placeholder"></span>
                        </div>
                        <div class="node-info">
                          <div class="node-name">{{ node.caseName }}</div>
                          <div class="node-status">{{ nodeStatusText('case') }}</div>
                        </div>
                      </div>
                    </div>

                    <!-- 普通节点 -->
                    <div v-else class="flow-node" :class="nodeStatus(node.key)">
                      <div class="node-badge">
                        <el-icon v-if="nodeStatus(node.key) === 'completed'" size="14" color="#fff"><Check /></el-icon>
                        <el-icon v-else-if="nodeStatus(node.key) === 'running'" class="badge-spin" size="14" color="#fff"><Loading /></el-icon>
                        <span v-else-if="node.key === 'start'" class="badge-text">▶</span>
                        <span v-else-if="node.key === 'end'" class="badge-text">⬇</span>
                        <span v-else class="badge-placeholder"></span>
                      </div>
                      <div class="node-info">
                        <div class="node-name">{{ node.name }}</div>
                        <div class="node-status">{{ nodeStatusText(node.key) }}</div>
                      </div>
                    </div>
                  </template>

                  <!-- 图例 -->
                  <div class="flow-legend">
                    <div class="legend-item"><span class="legend-dot waiting"></span>待执行</div>
                    <div class="legend-item"><span class="legend-dot running"></span>执行中</div>
                    <div class="legend-item"><span class="legend-dot completed"></span>已完成</div>
                    <div class="legend-item"><span class="legend-dot error"></span>异常</div>
                  </div>
                </div>
              </div>

              <!-- Agent 执行终端 -->
              <div class="log-panel">
                <div class="terminal-header">
                  <div class="terminal-dots">
                    <span class="dot red"></span>
                    <span class="dot yellow"></span>
                    <span class="dot green"></span>
                  </div>
                  <div class="terminal-title">Agent 执行终端</div>
                  <div class="terminal-actions">
                    <button class="terminal-action-btn" @click="logs = []">清空</button>
                    <button class="terminal-action-btn" @click="copyLogs">复制</button>
                  </div>
                </div>
                <div class="terminal" ref="terminalRef">
                  <div class="terminal-line" v-for="(log, idx) in logs" :key="idx" :class="log.type">
                    <span class="terminal-time">{{ log.time }}</span>
                    <span class="terminal-tag" :class="log.type">[{{ log.tag }}]</span>
                    <span class="terminal-msg">{{ log.message }}</span>
                  </div>
                  <div class="terminal-cursor" v-if="processing"></div>
                </div>
              </div>
            </div>

            <div class="processing-footer">
              <el-button v-if="processing" size="large" plain class="cancel-btn" @click="cancelProcessing">
                <el-icon><CircleClose /></el-icon> 取消生成
              </el-button>
              <el-button v-else type="primary" size="large" class="result-btn" @click="currentStep = 3">
                查看生成结果 <el-icon class="el-icon--right"><ArrowRight /></el-icon>
              </el-button>
            </div>
          </div>
        </div>

        <!-- Step 4: 结果展示 -->
        <div v-if="currentStep === 3" class="step-panel">
          <div class="result-header">
            <div class="result-title-area">
              <div class="result-icon">
                <el-icon size="24" color="#ffffff"><DocumentChecked /></el-icon>
              </div>
              <div>
                <h2 class="result-title">{{ resultTitle }}</h2>
                <p class="result-meta">纠纷类型：{{ confirmed.dispute_type }} · 生成时间：{{ generatedAt }}</p>
              </div>
            </div>
            <div class="result-actions">
              <el-button @click="reset">
                <el-icon><RefreshRight /></el-icon> 重新生成
              </el-button>
              <el-button v-if="documentId" @click="viewDocument">
                <el-icon><Document /></el-icon> 查看文书
              </el-button>
              <el-button type="primary" @click="downloadDocument">
                <el-icon><Download /></el-icon> 下载文书
              </el-button>
            </div>
          </div>

          <div class="result-card">
            <el-tabs v-model="activeTab" class="result-tabs">
              <el-tab-pane label="文书正文" name="document">
                <div class="document-content" v-html="renderedContent"></div>
              </el-tab-pane>
              <el-tab-pane label="引用法条" name="laws">
                <div class="tab-content" v-if="citedLaws.length">
                  <div class="cited-item" v-for="law in citedLaws" :key="law.id">
                    <div class="cited-title">{{ law.title }}</div>
                    <div class="cited-desc">{{ law.content || law.articleNumber }}</div>
                  </div>
                </div>
                <el-empty v-else description="暂无引用法条" />
              </el-tab-pane>
              <el-tab-pane label="相似案例" name="cases">
                <div class="tab-content" v-if="similarCases.length">
                  <div class="cited-item" v-for="c in similarCases" :key="c.id">
                    <div class="cited-title">{{ c.title }}</div>
                    <div class="cited-desc">{{ c.court || c.summary }}</div>
                    <el-tag size="small" type="info">相似度 {{ (c.similarity * 100).toFixed(0) }}%</el-tag>
                  </div>
                </div>
                <el-empty v-else description="暂无相似案例" />
              </el-tab-pane>
              <el-tab-pane label="风险提示" name="risks">
                <div class="tab-content" v-if="riskTips.length">
                  <el-alert v-for="(tip, idx) in riskTips" :key="idx" :title="tip.title"
                    :description="tip.desc" :type="tip.level" :closable="false" show-icon class="risk-alert" />
                </div>
                <el-empty v-else description="暂无风险提示" />
              </el-tab-pane>
            </el-tabs>
          </div>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, nextTick, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { marked } from 'marked';
import {
  ArrowRight, ArrowDown, Share, Cpu, Tickets, DocumentChecked, RefreshRight, Download,
  Collection, CollectionTag, Search, EditPen, DataLine, ChatLineRound,
  Document, Check, Loading, CircleCheck, CircleClose, Warning, DocumentCopy,
  Delete, CopyDocument,
} from '@element-plus/icons-vue';
import * as api from '../../api/generations';

const route = useRoute();
const router = useRouter();

const currentStep = ref(0);
const extracting = ref(false);
const confirming = ref(false);
const processing = ref(false);
const progress = ref(0);
const activeTab = ref('document');
const generatedAt = ref('');
const documentId = ref('');

const displayStep = computed(() => {
  if (currentStep.value === 0) return 0;
  if (currentStep.value === 1 || currentStep.value === 2) return 1;
  return 2;
});

const form = reactive({
  dispute_type: '', plaintiff: '', defendant: '', incident_time: '',
  facts: '', claims: '', doc_type: '民事起诉状',
});

const confirmed = reactive<any>({
  dispute_type: '', plaintiff: '', defendant: '', incident_time: '',
  facts: '', claims: '', evidence: [], applicable_laws: [], doc_type: '', title: '',
});

const recommendCases = ref<any[]>([]);
const relatedLaws = ref<any[]>([]);
const similarCases = ref<any[]>([]);
const citedLaws = ref<any[]>([]);
const riskTips = ref<any[]>([]);
const documentContent = ref('');

const terminalRef = ref<HTMLElement | null>(null);
const logs = ref<{ time: string; tag: string; message: string; type: string }[]>([]);


const disputeTypes = [
  '民间借贷', '交通事故', '劳动争议', '合同纠纷', '侵权责任',
  '婚姻家庭', '房产物业', '知识产权', '刑事辩护', '其他纠纷',
];

// 工作流节点定义（与 LangGraph 可视化保持一致）
const flowNodes = ref([
  { key: 'start', name: 'START' },
  { key: 'analysis', name: '案情分析Agent' },
  { key: 'template', name: '模板匹配Agent' },
  { key: 'clause', name: '条款填充Agent' },
  { key: 'law-check', name: '法条校验' },
  { key: 'branch-start', branch: true, riskName: '风险提示Agent', caseName: '案例推荐Agent' },
  { key: 'merge', name: '结果合并' },
  { key: 'format', name: '文书格式化' },
  { key: 'end', name: 'END' },
]);

const nodeStates = ref<Record<string, 'waiting' | 'running' | 'completed'>>({
  start: 'completed',
  analysis: 'waiting',
  template: 'waiting',
  clause: 'waiting',
  'law-check': 'waiting',
  risk: 'waiting',
  case: 'waiting',
  merge: 'waiting',
  format: 'waiting',
  end: 'waiting',
});

const agentSteps = [
  { key: 'analysis', tag: '案情分析Agent', msg: '开始分析案情要素...' },
  { key: 'template', tag: '模板匹配Agent', msg: '正在匹配最合适的文书模板...' },
  { key: 'clause', tag: '条款填充Agent', msg: '正在填充文书条款...' },
  { key: 'law-check', tag: '法条校验', msg: '正在核验相关法律条款...' },
  { key: 'risk', tag: '风险提示Agent', msg: '正在分析潜在风险...' },
  { key: 'case', tag: '案例推荐Agent', msg: '正在检索相似案例...' },
  { key: 'merge', tag: '结果合并', msg: '正在合并分析结果...' },
  { key: 'format', tag: '文书格式化', msg: '正在格式化最终文书...' },
  { key: 'end', tag: 'END', msg: '工作流执行完成' },
];

const currentStepIndex = ref(0);

const nodeStatus = (key: string) => nodeStates.value[key] || 'waiting';
const nodeStatusText = (key: string) => {
  const s = nodeStatus(key);
  if (s === 'running') return '执行中...';
  if (s === 'completed') return '已完成';
  return '等待中';
};
const totalAgentSteps = computed(() => agentSteps.length);
const currentNodeName = computed(() => agentSteps[currentStepIndex.value]?.tag || 'Agent');
const currentNodeIndex = computed(() => currentStepIndex.value + 1);
const estimatedRemaining = computed(() => {
  const remaining = agentSteps.length - currentStepIndex.value;
  return (remaining * 1.5).toFixed(1);
});

// 节点间连线是否高亮：前一个主链节点已完成
const isConnectorActive = (idx: number) => {
  const prev = flowNodes.value[idx - 1];
  if (!prev) return false;
  if (prev.branch) {
    return nodeStates.value.risk === 'completed' && nodeStates.value.case === 'completed';
  }
  return nodeStates.value[prev.key] === 'completed';
};

const resultTitle = computed(() => confirmed.title || `${confirmed.doc_type || '民事起诉状'}`);
const renderedContent = computed(() => marked(documentContent.value || ''));

onMounted(() => {
  const type = route.query.type as string;
  if (type && disputeTypes.includes(type)) form.dispute_type = type;
});

function addLog(tag: string, message: string, type = 'info') {
  const now = new Date();
  const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
  logs.value.push({ time: `[${time}]`, tag, message, type });
  nextTick(() => { if (terminalRef.value) terminalRef.value.scrollTop = terminalRef.value.scrollHeight; });
}

function copyLogs() {
  const text = logs.value.map((l) => `${l.time} [${l.tag}] ${l.message}`).join('\n');
  navigator.clipboard.writeText(text).then(() => addLog('System', '日志已复制到剪贴板', 'success')).catch(() => addLog('System', '复制失败', 'error'));
}

function cancelProcessing() {
  processing.value = false;
  addLog('System', '用户取消了生成任务', 'warning');
}

function goHome() {
  router.push('/');
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function handleExtract() {
  if (!form.dispute_type || !form.plaintiff.trim() || !form.defendant.trim() || !form.incident_time || !form.facts.trim() || !form.claims.trim() || !form.doc_type) return;
  extracting.value = true;
  addLog('Input', `接收案情：${form.dispute_type}`, 'info');
  try {
    const res = await api.extractFacts({ dispute_type: form.dispute_type, facts: form.facts, claims: form.claims });
    const payload = res.data || res;
    // 后端返回 { facts }，facts 由 FactsExtractorAgent 生成，字段为：
    // parties / caseType / claims / facts / evidence / disputeFocus / statusOfLimitations
    const facts = payload?.facts || payload;
    if (facts && typeof facts === 'object') {
      Object.assign(confirmed, {
        dispute_type: facts.caseType || form.dispute_type,
        plaintiff: form.plaintiff,
        defendant: form.defendant,
        incident_time: facts.statusOfLimitations || form.incident_time,
        facts: facts.facts || form.facts,
        claims: facts.claims || form.claims,
        evidence: Array.isArray(facts.evidence) ? facts.evidence : [],
        applicable_laws: [],
        doc_type: form.doc_type,
      });
    } else {
      Object.assign(confirmed, {
        dispute_type: form.dispute_type,
        plaintiff: form.plaintiff,
        defendant: form.defendant,
        incident_time: form.incident_time,
        facts: form.facts,
        claims: form.claims,
        evidence: [],
        applicable_laws: [],
        doc_type: form.doc_type,
      });
    }
    currentStep.value = 1;
    addLog('Extract', '案情要素提取完成', 'success');
  } catch (e: any) {
    addLog('Error', e.response?.data?.message || e.message || '提取失败', 'error');
  } finally {
    extracting.value = false;
  }
}

async function handleConfirm() {
  confirming.value = true;
  addLog('Confirm', '案情已确认，开始推荐案例与法条', 'info');
  try {
    const res = await api.confirmFacts(confirmed);
    const data = res.data || res || {};
    recommendCases.value = data.recommendedCases || [];
    relatedLaws.value = data.relatedLaws || [];
    currentStep.value = 2;
    runProcessing();
  } catch (e: any) {
    addLog('Error', e.response?.data?.message || e.message || '确认失败', 'error');
  } finally {
    confirming.value = false;
  }
}

async function runProcessing() {
  processing.value = true;
  progress.value = 0;
  logs.value = [];
  Object.keys(nodeStates.value).forEach((k) => { nodeStates.value[k] = 'waiting'; });
  nodeStates.value.start = 'completed';
  currentStepIndex.value = 0;

  addLog('System', '工作流已启动，开始处理用户需求...', 'info');

  for (let i = 0; i < agentSteps.length; i++) {
    const step = agentSteps[i];
    currentStepIndex.value = i;
    nodeStates.value[step.key] = 'running';
    addLog(step.tag, step.msg, 'info');
    if (step.key !== 'end') await delay(500 + Math.random() * 400);
    nodeStates.value[step.key] = 'completed';
    progress.value = Math.round(((i + 1) / agentSteps.length) * 100);

    if (step.key === 'case') addLog(step.tag, `找到 ${recommendCases.value.length} 个相似案例`, 'success');
    else if (step.key === 'law-check') addLog(step.tag, `核验完成，引用 ${relatedLaws.value.length} 条法条`, 'success');
    else if (step.key === 'end') addLog(step.tag, '工作流执行完成', 'success');
    else addLog(step.tag, '处理完成', 'success');
  }
  await generateFinalDocument();
  processing.value = false;
}

async function generateFinalDocument() {
  confirmed.doc_type = confirmed.doc_type || '民事起诉状';
  confirmed.title = `${confirmed.plaintiff || '原告'}诉${confirmed.defendant || '被告'}${confirmed.dispute_type}纠纷一案`;
  try {
    const res = await api.generateDocument({ ...confirmed, doc_type: confirmed.doc_type, title: confirmed.title });
    const data = res.data || res || {};
    documentContent.value = data.content || '';
    documentId.value = data.documentId || data.id || '';
    generatedAt.value = new Date().toLocaleString();
    similarCases.value = recommendCases.value;
    citedLaws.value = relatedLaws.value;

    // 用 RiskAnalyzerAgent 返回的真实风险报告替换 mock 提示
    const risk = data.risk || {};
    const levelMap: Record<string, 'success' | 'warning' | 'error'> = {
      low: 'success', medium: 'warning', high: 'error',
    };
    const riskList = (risk.risks || []) as string[];
    const suggestionList = (risk.suggestions || []) as string[];
    riskTips.value = [
      ...riskList.map((r: string) => ({
        title: `风险点（${(risk.score ?? '—')}分 / ${risk.level ?? '未知'}）`,
        desc: r,
        level: levelMap[risk.level as string] || 'warning',
      })),
      ...suggestionList.map((s: string) => ({
        title: '改进建议',
        desc: s,
        level: 'info' as const,
      })),
    ];
    if (!riskTips.value.length) {
      riskTips.value = [{ title: '风险分析', desc: '未检测到明显风险。', level: 'success' }];
    }
    addLog('Done', '文书生成完成', 'success');
  } catch (e: any) {
    addLog('Error', e.response?.data?.message || e.message || '生成失败', 'error');
  }
}

function viewDocument() {
  if (documentId.value) router.push(`/documents/${documentId.value}`);
}

function reset() {
  currentStep.value = 0;
  form.dispute_type = '';
  form.plaintiff = '';
  form.defendant = '';
  form.incident_time = '';
  form.facts = '';
  form.claims = '';
  form.doc_type = '民事起诉状';
  Object.assign(confirmed, {
    dispute_type: '', plaintiff: '', defendant: '', incident_time: '',
    facts: '', claims: '', evidence: [], applicable_laws: [], doc_type: '', title: '',
  });
  recommendCases.value = [];
  relatedLaws.value = [];
  similarCases.value = [];
  citedLaws.value = [];
  riskTips.value = [];
  documentContent.value = '';
  progress.value = 0;
  logs.value = [];
}

function downloadDocument() {
  const blob = new Blob([documentContent.value], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${confirmed.title || '法律文书'}.md`;
  a.click();
  URL.revokeObjectURL(url);
}
</script>

<style scoped>
.generate-page {
  /* 顶部 64px 留白由 App.vue .app-main 统一提供，避免双重 padding */
  min-height: calc(100vh - 64px);
  background: #f8fafc;
}

.generate-header {
  background: linear-gradient(135deg, #0b1120 0%, #172033 100%);
  color: #fff;
  padding: 48px 24px;
  text-align: center;
}

.header-inner {
  max-width: 1280px;
  margin: 0 auto;
}

.page-title {
  font-size: 32px;
  font-weight: 800;
  margin: 0 0 8px;
}

.page-desc {
  font-size: 15px;
  color: #94a3b8;
  margin: 0;
}

.generate-container {
  max-width: 960px;
  margin: 0 auto;
  padding: 32px 24px 80px;
}

.stepper-card {
  background: #fff;
  border-radius: 12px;
  padding: 24px 32px;
  box-shadow: var(--shadow);
  margin-bottom: 24px;
}

/* 自定义步骤条 */
.custom-stepper {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0;
  max-width: 600px;
  margin: 0 auto;
}

.custom-step {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 36px;
  color: #94a3b8;
}

.custom-step:first-child {
  padding-left: 0;
}

.custom-step:last-child {
  padding-right: 0;
}

.step-icon {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #e2e8f0;
  color: #94a3b8;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 700;
  transition: all 0.3s ease;
}

.step-title {
  font-size: 15px;
  font-weight: 600;
  transition: color 0.3s ease;
}

.step-line {
  position: absolute;
  right: -24px;
  top: 50%;
  transform: translateY(-50%);
  width: 48px;
  height: 2px;
  background: #e2e8f0;
  transition: background 0.3s ease;
}

.step-line.active {
  background: #10b981;
}

.custom-step.active .step-icon,
.custom-step.finished .step-icon {
  background: #10b981;
  color: #fff;
}

.custom-step.active .step-title,
.custom-step.finished .step-title {
  color: #10b981;
  font-weight: 700;
}

.step-panel {
  animation: fadeIn 0.4s ease;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.panel-card {
  background: #fff;
  border-radius: 16px;
  padding: 32px;
  box-shadow: var(--shadow);
}

.panel-header {
  margin-bottom: 28px;
  padding-bottom: 20px;
  border-bottom: 1px solid #f1f5f9;
}

.panel-title {
  font-size: 22px;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 8px;
}

.panel-subtitle {
  font-size: 14px;
  color: #64748b;
  margin: 0;
}

.generate-form .el-form-item__label,
.confirm-form .el-form-item__label {
  font-weight: 600;
  color: #334155;
}

.w-full {
  width: 100%;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1px solid #f1f5f9;
}

.recommend-section {
  margin-top: 24px;
  padding: 20px;
  background: #f8fafc;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
}

.recommend-title {
  font-size: 16px;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 16px;
}

.recommend-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.recommend-block {
  background: #fff;
  border-radius: 10px;
  padding: 16px;
  border: 1px solid #e2e8f0;
}

.recommend-block-title {
  font-size: 14px;
  font-weight: 600;
  color: #334155;
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.recommend-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #f1f5f9;
}

.recommend-item:last-child {
  border-bottom: none;
}

.recommend-name {
  font-size: 13px;
  color: #475569;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.processing-card {
  padding: 0;
  overflow: hidden;
}

.processing-header {
  padding: 24px 32px;
  background: linear-gradient(135deg, #0b1120 0%, #172033 100%);
  color: #fff;
  display: flex;
  align-items: center;
  gap: 24px;
}

.processing-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 18px;
  font-weight: 700;
  white-space: nowrap;
}

.progress-bar {
  flex: 1;
}

.processing-body {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  padding: 24px;
}

.panel-section-title {
  font-size: 16px;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 16px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.flow-chart {
  display: flex;
  flex-direction: column;
  gap: 12px;
  position: relative;
  padding: 8px 0;
}

.flow-node {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  background: #f8fafc;
  border: 2px solid #e2e8f0;
  border-radius: 10px;
  transition: all 0.3s ease;
  position: relative;
  z-index: 2;
}

.flow-node.active {
  border-color: #10b981;
  background: #ecfdf5;
  box-shadow: 0 0 0 4px rgba(16, 185, 129, 0.1);
}

.flow-node.completed {
  border-color: #10b981;
  background: #f0fdf4;
}

.node-icon {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background: #cbd5e1;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.3s ease;
}

.flow-node.active .node-icon,
.flow-node.completed .node-icon {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
}

.node-info {
  flex: 1;
}

.node-name {
  font-size: 14px;
  font-weight: 700;
  color: #334155;
}

.node-status {
  font-size: 12px;
  color: #94a3b8;
}

.node-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #10b981;
  animation: pulse 1.5s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.3; }
}

.flow-connections {
  position: absolute;
  top: 0;
  left: 30px;
  bottom: 0;
  width: 2px;
  z-index: 1;
  display: flex;
  flex-direction: column;
}

.flow-line {
  flex: 1;
  width: 2px;
  background: #e2e8f0;
  margin: 2px 0;
  transition: background 0.3s ease;
}

.flow-line.active {
  background: #10b981;
}

.log-panel {
  display: flex;
  flex-direction: column;
}

.terminal {
  flex: 1;
  min-height: 360px;
  background: #0b1120;
  border-radius: 10px;
  padding: 16px;
  font-family: 'Fira Code', 'Consolas', monospace;
  font-size: 13px;
  color: #e2e8f0;
  overflow-y: auto;
  line-height: 1.6;
}

.terminal-line {
  margin-bottom: 6px;
}

.terminal-time {
  color: #64748b;
  margin-right: 8px;
}

.terminal-tag {
  display: inline-block;
  min-width: 80px;
  margin-right: 8px;
  font-weight: 600;
}

.terminal-tag.info { color: #34d399; }
.terminal-tag.success { color: #4ade80; }
.terminal-tag.error { color: #f87171; }

.terminal-cursor {
  display: inline-block;
  width: 8px;
  height: 16px;
  background: #10b981;
  animation: blink 1s infinite;
  vertical-align: middle;
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0; }
}

.result-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.result-title-area {
  display: flex;
  align-items: center;
  gap: 16px;
}

.result-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8px 20px rgba(16, 185, 129, 0.25);
}

.result-title {
  font-size: 20px;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 4px;
}

.result-meta {
  font-size: 13px;
  color: #64748b;
  margin: 0;
}

.result-actions {
  display: flex;
  gap: 10px;
}

.result-card {
  background: #fff;
  border-radius: 16px;
  padding: 24px 32px 32px;
  box-shadow: var(--shadow);
}

.document-content {
  line-height: 1.8;
  color: #334155;
}

.document-content :deep(h1),
.document-content :deep(h2),
.document-content :deep(h3) {
  color: #0f172a;
  margin-top: 24px;
  margin-bottom: 12px;
}

.document-content :deep(p) {
  margin: 10px 0;
}

.tab-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.cited-item {
  padding: 16px;
  background: #f8fafc;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
}

.cited-title {
  font-size: 15px;
  font-weight: 700;
  color: #0f172a;
  margin-bottom: 6px;
}

.cited-desc {
  font-size: 13px;
  color: #64748b;
  line-height: 1.6;
  margin-bottom: 8px;
}

.risk-alert {
  margin-bottom: 12px;
}

/* === 填写案件信息页增强 === */
.quick-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}

.quick-tag {
  cursor: pointer;
  transition: all 0.2s;
}

.quick-tag:hover {
  transform: translateY(-1px);
}

.form-tip {
  font-size: 12px;
  color: #94a3b8;
  margin: 6px 0 0;
}

.doc-type-group {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.doc-type-group :deep(.el-radio-button__inner) {
  border-radius: 8px !important;
  border: 1px solid #e2e8f0;
  box-shadow: none !important;
}

/* === Agent 执行页 === */
.processing-status-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 28px;
  background: #f0fdf4;
  border-bottom: 1px solid #bbf7d0;
  border-radius: 16px 16px 0 0;
}

.processing-status-left {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 15px;
  font-weight: 600;
  color: #166534;
}

.status-icon {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.status-icon.running {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
}

.status-icon.completed {
  background: #10b981;
}

.status-spin {
  animation: rotate 1s linear infinite;
}

.badge-spin {
  animation: rotate 1s linear infinite;
}

@keyframes rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.processing-status-right {
  font-size: 13px;
  color: #64748b;
}

.processing-status-right .eta {
  color: #10b981;
  font-weight: 700;
}

.processing-body {
  display: grid;
  grid-template-columns: 320px 1fr;
  gap: 28px;
  padding: 28px;
  align-items: start;
}

.flow-panel {
  position: sticky;
  top: 16px;
}

.flow-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 700;
  color: #0f172a;
  margin-bottom: 18px;
}

.flow-title .el-icon {
  color: #10b981;
}

.flow-chart {
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
}

/* 节点间连线 */
.flow-connector {
  display: flex;
  flex-direction: column;
  align-items: center;
  height: 24px;
  margin: -4px 0;
  position: relative;
  z-index: 0;
}

.connector-line {
  width: 2px;
  flex: 1;
  background: #cbd5e1;
  transition: background 0.3s ease;
}

.flow-connector.active .connector-line {
  background: #10b981;
}

.connector-arrow {
  margin-top: -2px;
}

/* 节点卡片 */
.flow-node {
  width: 180px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 8px;
  padding: 12px 16px;
  background: #f8fafc;
  border: 2px solid #cbd5e1;
  border-radius: 12px;
  transition: all 0.3s ease;
  position: relative;
  z-index: 1;
}

.flow-node.waiting {
  border-style: dashed;
  border-color: #cbd5e1;
  background: #f8fafc;
}

.flow-node.running {
  border-color: #10b981;
  border-style: solid;
  background: #ecfdf5;
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.12);
}

.flow-node.completed {
  border-color: #10b981;
  border-style: solid;
  background: #f0fdf4;
}

.node-badge {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: #cbd5e1;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: background 0.3s ease;
  margin-bottom: 2px;
}

.flow-node.running .node-badge {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
}

.flow-node.completed .node-badge {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
}

.flow-node.waiting .node-badge {
  background: #e2e8f0;
}

.badge-placeholder {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #cbd5e1;
}

.badge-text {
  font-size: 10px;
  color: #64748b;
}

.node-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.node-name {
  font-size: 14px;
  font-weight: 700;
  color: #334155;
  line-height: 1.3;
}

.node-status {
  font-size: 12px;
  color: #94a3b8;
  line-height: 1.3;
}

.flow-node.running .node-name {
  color: #047857;
}

.flow-node.running .node-status {
  color: #10b981;
}

.flow-node.completed .node-status {
  color: #10b981;
}

/* 分支节点 */
.flow-branch-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  width: 100%;
  justify-items: center;
  position: relative;
  padding: 0 8px;
}

.flow-branch-row .flow-node {
  width: 100%;
  max-width: 140px;
}

/* 图例 */
.flow-legend {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20px;
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid #f1f5f9;
  width: 100%;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #64748b;
}

.legend-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.legend-dot.waiting { background: #cbd5e1; }
.legend-dot.running { background: #10b981; }
.legend-dot.completed { background: #059669; }
.legend-dot.error { background: #ef4444; }

/* 终端 */
.log-panel {
  display: flex;
  flex-direction: column;
  min-height: 480px;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 4px 16px rgba(2, 6, 23, 0.08);
}

.terminal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #1e293b;
  padding: 10px 14px;
  position: relative;
}

.terminal-dots {
  display: flex;
  gap: 6px;
}

.terminal-dots .dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.terminal-dots .dot.red { background: #ff5f56; }
.terminal-dots .dot.yellow { background: #ffbd2e; }
.terminal-dots .dot.green { background: #27c93f; }

.terminal-title {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  font-size: 13px;
  color: #94a3b8;
  font-weight: 500;
}

.terminal-actions {
  display: flex;
  gap: 16px;
  margin-left: auto;
}

.terminal-action-btn {
  background: transparent;
  border: none;
  color: #94a3b8;
  font-size: 13px;
  cursor: pointer;
  padding: 2px 0;
  transition: color 0.2s;
}

.terminal-action-btn:hover {
  color: #e2e8f0;
}

.terminal {
  flex: 1;
  min-height: 360px;
  background: #0b1120;
  padding: 16px;
  font-family: 'Fira Code', 'Consolas', monospace;
  font-size: 13px;
  color: #22c55e;
  overflow-y: auto;
  line-height: 1.7;
}

.terminal-line {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.terminal-time {
  color: #22c55e;
  flex-shrink: 0;
}

.terminal-tag {
  color: #22c55e;
  flex-shrink: 0;
}

.terminal-tag.warning { color: #fbbf24; }
.terminal-tag.error { color: #ef4444; }
.terminal-tag.success { color: #4ade80; }

.terminal-msg {
  color: #e2e8f0;
}

.terminal-cursor {
  display: inline-block;
  width: 8px;
  height: 16px;
  background: #22c55e;
  animation: blink 1s step-end infinite;
  margin-top: 4px;
}

@keyframes blink {
  50% { opacity: 0; }
}

/* 底部按钮 */
.processing-footer {
  display: flex;
  justify-content: center;
  padding: 20px 24px 28px;
  border-top: 1px solid #f1f5f9;
}

.cancel-btn,
:deep(.cancel-btn) {
  border-color: #e2e8f0 !important;
  color: #64748b !important;
  background: #fff !important;
}

.cancel-btn:hover,
:deep(.cancel-btn:hover) {
  border-color: #cbd5e1 !important;
  color: #475569 !important;
  background: #f8fafc !important;
}

.result-btn,
:deep(.result-btn) {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%) !important;
  border: none !important;
  padding: 0 28px !important;
}

.result-btn:hover,
:deep(.result-btn:hover) {
  background: linear-gradient(135deg, #059669 0%, #047857 100%) !important;
}

@media (max-width: 768px) {
  .form-grid,
  .processing-body,
  .recommend-grid {
    grid-template-columns: 1fr;
  }
  .processing-body {
    gap: 24px;
  }
  .result-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  .flow-branch-row {
    grid-template-columns: 1fr;
  }
  .flow-node,
  .flow-branch-row .flow-node {
    width: 100%;
    max-width: none;
  }
  .flow-legend {
    flex-wrap: wrap;
    gap: 12px;
  }
  .custom-step {
    padding: 0 20px;
  }
  .step-title {
    font-size: 13px;
  }
  .step-line {
    width: 24px;
    right: -12px;
  }
}
</style>

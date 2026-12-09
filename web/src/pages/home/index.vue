<template>
  <div class="home-page">
    <!-- Hero 区域 -->
    <section class="hero-section">
      <div class="hero-container">
        <div class="hero-content">
          <div class="hero-tag">
            <el-icon size="14"><MagicStick /></el-icon>
            <span>大模型驱动的智能法律助手</span>
          </div>
          <h1 class="hero-title">
            <span class="title-line">AI 驱动 ·</span>
            <span class="title-line highlight">法律文书自助生成</span>
          </h1>
          <p class="hero-desc">
            基于前沿大语言模型与 LangGraph 多 Agent 工作流，为您提供案情分析、案例检索、法规推荐、文书起草的一站式智能法律服务。专业、高效、可信赖。
          </p>
          <div class="hero-actions">
            <el-button type="primary" size="large" class="hero-btn" @click="$router.push('/generate')">
              <el-icon><EditPen /></el-icon>
              立即生成文书
            </el-button>
            <el-button size="large" class="hero-btn secondary" @click="$router.push('/cases')">
              <el-icon><Search /></el-icon>
              检索案例法规
            </el-button>
          </div>
          <div class="hero-stats">
            <div class="stat-item">
              <div class="stat-num">10万+</div>
              <div class="stat-label">文书模板</div>
            </div>
            <div class="stat-item">
              <div class="stat-num">100万+</div>
              <div class="stat-label">裁判案例</div>
            </div>
            <div class="stat-item">
              <div class="stat-num">5000+</div>
              <div class="stat-label">法律法规</div>
            </div>
            <div class="stat-item">
              <div class="stat-num">99%</div>
              <div class="stat-label">生成准确率</div>
            </div>
          </div>
        </div>
        <div class="hero-visual">
          <div class="visual-card main-card">
            <div class="card-header">
              <div class="card-dots">
                <span></span>
                <span></span>
                <span></span>
              </div>
              <span class="card-title">民事起诉状</span>
            </div>
            <div class="card-content">
              <div class="doc-line long"></div>
              <div class="doc-line medium"></div>
              <div class="doc-line short"></div>
              <div class="doc-line long"></div>
              <div class="doc-line medium"></div>
            </div>
            <div class="card-badge">
              <el-icon><Check /></el-icon>
              已生成
            </div>
          </div>
          <div class="visual-card floating-card case-card">
            <el-icon size="20" color="#10b981"><Collection /></el-icon>
            <div>
              <div class="floating-title">相似案例匹配</div>
              <div class="floating-desc">检索到 5 个相似案例</div>
            </div>
          </div>
          <div class="visual-card floating-card law-card">
            <el-icon size="20" color="#3b82f6"><CollectionTag /></el-icon>
            <div>
              <div class="floating-title">适用法律推荐</div>
              <div class="floating-desc">《民法典》第 1165 条</div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 核心能力 -->
    <section class="features-section">
      <div class="section-container">
        <div class="section-header">
          <div class="section-tag">核心能力</div>
          <h2 class="section-title">全流程智能化的文书生成体验</h2>
          <p class="section-desc">从案情输入到文书输出，每个环节都有 AI 深度参与，助您快速完成专业法律文书</p>
        </div>
        <div class="features-grid">
          <div class="feature-card hover-card" v-for="feature in features" :key="feature.title">
            <div class="feature-icon" :style="{ background: feature.bg }">
              <el-icon size="24" color="#ffffff"><component :is="feature.icon" /></el-icon>
            </div>
            <h3 class="feature-title">{{ feature.title }}</h3>
            <p class="feature-desc">{{ feature.desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 纠纷类型 -->
    <section class="dispute-section">
      <div class="section-container">
        <div class="section-header">
          <div class="section-tag light">覆盖领域</div>
          <h2 class="section-title">支持多类常见法律纠纷</h2>
          <p class="section-desc">选择对应纠纷类型，系统将自动匹配最适合的文书模板与法律依据</p>
        </div>
        <div class="dispute-grid">
          <div
            class="dispute-card hover-card"
            v-for="type in disputeTypes"
            :key="type.name"
            @click="goGenerate(type.name)"
          >
            <div class="dispute-icon" :style="{ background: type.bg }">
              <el-icon size="22" color="#ffffff"><component :is="type.icon" /></el-icon>
            </div>
            <div class="dispute-info">
              <div class="dispute-name">{{ type.name }}</div>
              <div class="dispute-desc">{{ type.desc }}</div>
            </div>
            <el-icon class="dispute-arrow" color="#94a3b8"><ArrowRight /></el-icon>
          </div>
        </div>
      </div>
    </section>

    <!-- 流程说明 -->
    <section class="workflow-section">
      <div class="section-container">
        <div class="section-header">
          <div class="section-tag light">使用流程</div>
          <h2 class="section-title">四步生成专业法律文书</h2>
        </div>
        <div class="workflow-steps">
          <div class="workflow-step" v-for="(step, idx) in workflowSteps" :key="step.title">
            <div class="step-number">0{{ idx + 1 }}</div>
            <div class="step-icon">
              <el-icon size="22" color="#ffffff"><component :is="step.icon" /></el-icon>
            </div>
            <h3 class="step-title">{{ step.title }}</h3>
            <p class="step-desc">{{ step.desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA -->
    <section class="cta-section">
      <div class="cta-container">
        <div class="cta-content">
          <h2 class="cta-title">准备好体验智能法律文书生成了吗？</h2>
          <p class="cta-desc">立即注册，享受 AI 带来的高效法律服务</p>
        </div>
        <el-button type="primary" size="large" class="cta-btn" @click="$router.push('/generate')">
          免费开始使用
          <el-icon><ArrowRight /></el-icon>
        </el-button>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import {
  MagicStick,
  EditPen,
  Search,
  Check,
  Collection,
  CollectionTag,
  ArrowRight,
  Document,
  ChatLineRound,
  DataLine,
  Monitor,
  Memo,
  OfficeBuilding,
  Money,
  FirstAidKit,
  User,
  FolderOpened,
  Edit,
  Cpu,
  Download,
} from '@element-plus/icons-vue';

const router = useRouter();

const features = [
  {
    icon: 'Document',
    title: '智能文书生成',
    desc: '基于案情要素自动生成起诉状、答辩状、申请书等 30+ 类法律文书。',
    bg: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
  },
  {
    icon: 'Search',
    title: '相似案例检索',
    desc: '向量语义检索海量裁判文书，快速找到与案情高度相关的参考案例。',
    bg: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
  },
  {
    icon: 'CollectionTag',
    title: '法规智能推荐',
    desc: '结合纠纷类型与事实自动推荐适用法条，提升文书专业度。',
    bg: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
  },
  {
    icon: 'ChatLineRound',
    title: '案情要素提取',
    desc: '自动从自然语言描述中识别当事人、时间、诉求等关键信息。',
    bg: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
  },
  {
    icon: 'Monitor',
    title: 'Agent 执行可视',
    desc: 'LangGraph 多 Agent 工作流，实时展示执行过程与中间结果。',
    bg: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
  },
  {
    icon: 'DataLine',
    title: '风险智能提示',
    desc: '基于案例分析自动生成风险提示与诉讼策略建议。',
    bg: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
  },
];

const disputeTypes = [
  { name: '民间借贷', desc: '借款合同、欠款追讨', icon: 'Money', bg: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' },
  { name: '交通事故', desc: '责任认定与赔偿', icon: 'FirstAidKit', bg: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)' },
  { name: '劳动争议', desc: '劳动合同、工资社保', icon: 'User', bg: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)' },
  { name: '合同纠纷', desc: '买卖、租赁、服务合同', icon: 'FolderOpened', bg: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' },
  { name: '侵权责任', desc: '人身财产损害赔偿', icon: 'OfficeBuilding', bg: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)' },
  { name: '婚姻家庭', desc: '离婚、抚养、继承', icon: 'User', bg: 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)' },
  { name: '房产物业', desc: '房屋买卖、租赁物业', icon: 'OfficeBuilding', bg: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)' },
  { name: '知识产权', desc: '商标、专利、著作权', icon: 'Memo', bg: 'linear-gradient(135deg, #14b8a6 0%, #0d9488 100%)' },
];

const workflowSteps = [
  { title: '描述案情', desc: '输入纠纷类型与案件事实', icon: 'Edit' },
  { title: '确认要素', desc: '核对并补充当事人信息', icon: 'Document' },
  { title: 'AI 处理', desc: '多 Agent 协同检索与生成', icon: 'Cpu' },
  { title: '获取文书', desc: '下载、编辑、保存结果', icon: 'Download' },
];

function goGenerate(type: string) {
  router.push({ path: '/generate', query: { type } });
}
</script>

<style scoped>
.home-page {
  /* 顶部 64px 留白由 App.vue .app-main 统一提供，避免双重 padding */
}

/* Hero */
.hero-section {
  background: linear-gradient(135deg, #0b1120 0%, #172033 50%, #0f172a 100%);
  color: #fff;
  padding: 80px 24px 100px;
  position: relative;
  overflow: hidden;
}

.hero-section::before {
  content: '';
  position: absolute;
  top: -50%;
  right: -20%;
  width: 800px;
  height: 800px;
  background: radial-gradient(circle, rgba(16, 185, 129, 0.12) 0%, transparent 70%);
  pointer-events: none;
}

.hero-container {
  max-width: 1280px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 60px;
  align-items: center;
}

.hero-tag {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: rgba(16, 185, 129, 0.15);
  border: 1px solid rgba(16, 185, 129, 0.3);
  border-radius: 50px;
  font-size: 14px;
  color: #34d399;
  margin-bottom: 24px;
  width: fit-content;
}

.hero-title {
  font-size: 52px;
  font-weight: 800;
  line-height: 1.15;
  margin: 0 0 24px;
  letter-spacing: -1px;
}

.title-line {
  display: block;
}

.title-line.highlight {
  background: linear-gradient(135deg, #34d399 0%, #10b981 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.hero-desc {
  font-size: 17px;
  line-height: 1.8;
  color: #94a3b8;
  margin-bottom: 32px;
  max-width: 540px;
}

.hero-actions {
  display: flex;
  gap: 16px;
  margin-bottom: 48px;
}

.hero-btn {
  padding: 0 28px;
  height: 48px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 10px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.hero-btn.secondary {
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.15);
  color: #fff;
}

.hero-btn.secondary:hover {
  background: rgba(255, 255, 255, 0.12);
}

.hero-stats {
  display: flex;
  gap: 48px;
}

.stat-item {
  position: relative;
}

.stat-item:not(:last-child)::after {
  content: '';
  position: absolute;
  right: -24px;
  top: 8px;
  height: 36px;
  width: 1px;
  background: rgba(255, 255, 255, 0.1);
}

.stat-num {
  font-size: 32px;
  font-weight: 800;
  color: #fff;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #94a3b8;
}

/* Hero Visual */
.hero-visual {
  position: relative;
  min-height: 420px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.visual-card {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  backdrop-filter: blur(10px);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.25);
}

.main-card {
  width: 380px;
  padding: 24px;
  transform: rotate(-2deg);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}

.card-dots {
  display: flex;
  gap: 6px;
}

.card-dots span {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #ef4444;
}

.card-dots span:nth-child(2) {
  background: #f59e0b;
}

.card-dots span:nth-child(3) {
  background: #10b981;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #fff;
}

.card-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.doc-line {
  height: 12px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 6px;
}

.doc-line.long {
  width: 100%;
}

.doc-line.medium {
  width: 80%;
}

.doc-line.short {
  width: 60%;
}

.card-badge {
  margin-top: 20px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  background: rgba(16, 185, 129, 0.2);
  border: 1px solid rgba(16, 185, 129, 0.3);
  border-radius: 8px;
  color: #34d399;
  font-size: 13px;
  width: fit-content;
}

.floating-card {
  position: absolute;
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  width: 240px;
}

.case-card {
  top: 20px;
  right: 0;
  animation: float 4s ease-in-out infinite;
}

.law-card {
  bottom: 40px;
  left: 0;
  animation: float 4s ease-in-out infinite 0.5s;
}

.floating-title {
  font-size: 14px;
  font-weight: 600;
  color: #fff;
  margin-bottom: 4px;
}

.floating-desc {
  font-size: 12px;
  color: #94a3b8;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-10px);
  }
}

/* Sections */
.section-container {
  max-width: 1280px;
  margin: 0 auto;
  padding: 80px 24px;
}

.section-header {
  text-align: center;
  margin-bottom: 56px;
}

.section-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  background: rgba(16, 185, 129, 0.1);
  border: 1px solid rgba(16, 185, 129, 0.2);
  border-radius: 50px;
  font-size: 13px;
  color: #059669;
  font-weight: 600;
  margin-bottom: 16px;
}

.section-tag.light {
  background: rgba(59, 130, 246, 0.08);
  border-color: rgba(59, 130, 246, 0.15);
  color: #2563eb;
}

.section-title {
  font-size: 34px;
  font-weight: 800;
  color: #0f172a;
  margin: 0 0 12px;
}

.section-desc {
  font-size: 16px;
  color: #64748b;
  max-width: 560px;
  margin: 0 auto;
  line-height: 1.6;
}

/* Features */
.features-section {
  background: #fff;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}

.feature-card {
  background: #fff;
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 28px;
  box-shadow: var(--shadow);
}

.feature-icon {
  width: 52px;
  height: 52px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20px;
}

.feature-title {
  font-size: 18px;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 10px;
}

.feature-desc {
  font-size: 14px;
  color: #64748b;
  line-height: 1.7;
  margin: 0;
}

/* Dispute */
.dispute-section {
  background: #f8fafc;
}

.dispute-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

.dispute-card {
  background: #fff;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 24px;
  display: flex;
  align-items: center;
  gap: 16px;
  cursor: pointer;
  box-shadow: var(--shadow);
}

.dispute-card:hover {
  border-color: #10b981;
}

.dispute-icon {
  width: 48px;
  height: 48px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.dispute-info {
  flex: 1;
  min-width: 0;
}

.dispute-name {
  font-size: 16px;
  font-weight: 700;
  color: #0f172a;
  margin-bottom: 4px;
}

.dispute-desc {
  font-size: 13px;
  color: #64748b;
}

.dispute-arrow {
  flex-shrink: 0;
  transition: transform 0.2s;
}

.dispute-card:hover .dispute-arrow {
  transform: translateX(4px);
  color: #10b981;
}

/* Workflow */
.workflow-section {
  background: #fff;
}

.workflow-steps {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
}

.workflow-step {
  background: #f8fafc;
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 32px 24px;
  text-align: center;
  position: relative;
  overflow: hidden;
}

.workflow-step::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #10b981 0%, #34d399 100%);
}

.step-number {
  position: absolute;
  top: 12px;
  right: 16px;
  font-size: 40px;
  font-weight: 800;
  color: #e2e8f0;
  line-height: 1;
}

.step-icon {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 20px;
  box-shadow: 0 8px 20px rgba(16, 185, 129, 0.25);
}

.step-title {
  font-size: 18px;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 10px;
}

.step-desc {
  font-size: 14px;
  color: #64748b;
  line-height: 1.6;
  margin: 0;
}

/* CTA */
.cta-section {
  padding: 0 24px 80px;
  background: #fff;
}

.cta-container {
  max-width: 1280px;
  margin: 0 auto;
  background: linear-gradient(135deg, #0b1120 0%, #172033 100%);
  border-radius: var(--radius-lg);
  padding: 56px 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: relative;
  overflow: hidden;
}

.cta-container::before {
  content: '';
  position: absolute;
  top: -50%;
  right: -10%;
  width: 400px;
  height: 400px;
  background: radial-gradient(circle, rgba(16, 185, 129, 0.15) 0%, transparent 70%);
}

.cta-title {
  font-size: 28px;
  font-weight: 800;
  color: #fff;
  margin: 0 0 12px;
}

.cta-desc {
  font-size: 16px;
  color: #94a3b8;
  margin: 0;
}

.cta-btn {
  height: 52px;
  padding: 0 32px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 10px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

@media (max-width: 1024px) {
  .hero-container {
    grid-template-columns: 1fr;
    gap: 40px;
  }

  .features-grid,
  .dispute-grid,
  .workflow-steps {
    grid-template-columns: repeat(2, 1fr);
  }

  .cta-container {
    flex-direction: column;
    text-align: center;
    gap: 24px;
  }
}

@media (max-width: 768px) {
  .hero-title {
    font-size: 36px;
  }

  .hero-stats {
    flex-wrap: wrap;
    gap: 24px;
  }

  .features-grid,
  .dispute-grid,
  .workflow-steps {
    grid-template-columns: 1fr;
  }

  .nav-menu {
    display: none;
  }
}
</style>

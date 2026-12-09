<template>
  <footer class="app-footer">
    <div class="footer-container">
      <div class="footer-main">
        <div class="footer-brand">
          <div class="footer-logo">
            <el-icon size="18" color="#ffffff"><ScaleToOriginal /></el-icon>
          </div>
          <div>
            <div class="footer-title">法智云</div>
            <div class="footer-desc">AI 驱动的法律文书自助生成平台</div>
          </div>
        </div>
        <div class="footer-links">
          <div class="link-group">
            <div class="link-title">产品</div>
            <router-link to="/generate">文书生成</router-link>
            <router-link to="/cases">案例检索</router-link>
            <router-link to="/laws">法规查询</router-link>
          </div>
          <div class="link-group">
            <div class="link-title">支持</div>
            <a href="#">使用文档</a>
            <a href="#">常见问题</a>
            <a href="#">联系我们</a>
          </div>
          <div class="link-group">
            <div class="link-title">法律</div>
            <a href="#">用户协议</a>
            <a href="#">隐私政策</a>
          </div>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© 2026 法智云 LegalAI. All rights reserved.</span>
        <span class="footer-tip">本工具生成内容仅供参考，不构成正式法律意见</span>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
</script>

<style scoped>
.app-footer {
  background: #0b1120;
  color: #94a3b8;
  padding: 48px 24px 24px;
  border-top: 1px solid #1e293b;
}

.footer-container {
  max-width: 1280px;
  margin: 0 auto;
}

.footer-main {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 36px;
}

.footer-brand {
  display: flex;
  align-items: flex-start;
  gap: 14px;
}

.footer-logo {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.footer-title {
  font-size: 20px;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 6px;
}

.footer-desc {
  font-size: 13px;
  color: #64748b;
  max-width: 260px;
  line-height: 1.6;
}

.footer-links {
  display: flex;
  gap: 64px;
}

.link-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.link-title {
  font-size: 14px;
  font-weight: 600;
  color: #ffffff;
  margin-bottom: 4px;
}

.link-group a {
  font-size: 14px;
  color: #94a3b8;
  transition: color 0.2s;
}

.link-group a:hover {
  color: #34d399;
}

.footer-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 24px;
  border-top: 1px solid #1e293b;
  font-size: 13px;
  color: #64748b;
}

.footer-tip {
  font-size: 12px;
}
</style>

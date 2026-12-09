<template>
  <!-- AI 助手形象占位组件 -->
  <div class="ai-avatar">
    <el-avatar :size="size" src="/ai-assistant.png" />
  </div>
</template>

<script setup lang="ts">
/**
 * AI 助手头像组件
 * @prop size 头像尺寸
 */
defineProps<{
  size?: number;
}>();
</script>

<style scoped>
.ai-avatar {
  display: inline-flex;
}
</style>

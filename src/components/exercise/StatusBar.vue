<script setup>
// 추가 컴포넌트 : 상태바 문구 표시 전용 (props만 수신, 이벤트 없음)
defineProps({ message: { type: String, required: true } })
</script>

<template>
  <div class="status-bar">{{ message }}</div>
</template>

<style scoped>
.status-bar {
  background: #e8f5e9;
  padding: 10px;
  text-align: center;
  color: #2e7d32;
  font-weight: bold;
  border-radius: 6px;
}
</style>

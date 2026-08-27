<script setup>
import { useConfigStore } from '@/stores/configStore'

// 스토어를 직접 구독 - props/emits 없이 전역 상태 변경
const configStore = useConfigStore()
</script>

<template>
  <div class="toggler">
    <span
      >날씨단위: <strong>{{ configStore.unitLabel }}</strong></span
    >
    <button type="button" @click="configStore.toggleUnit">단위변경</button>
  </div>
</template>

<style scoped>
.toggler {
  flex-shrink: 0;
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  white-space: nowrap;
}
button {
  padding: 6px 10px;
  background-color: #4b6584;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-weight: bold;
}
</style>

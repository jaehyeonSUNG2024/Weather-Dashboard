<template>
  <!-- 검색박스 / 리스트박스 공통 껍데기 - 내용은 slot으로 부모가 주입 -->
  <div class="base-card">
    <slot></slot>
  </div>
</template>

<style scoped>
.base-card {
  background: #f8f9fa;
  padding: 15px;
  border-radius: 8px;
  margin-bottom: 15px;
  border: 1px solid #e9ecef;
}
</style>

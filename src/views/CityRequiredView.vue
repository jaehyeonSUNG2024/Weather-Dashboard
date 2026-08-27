<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()
</script>

<template>
  <div class="city-required">
    <div class="error-icon">🌍❓</div>
    <h2>먼저 지역을 선택해 주세요.</h2>
    <p>통계를 보려면 홈에서 지역을 검색하거나<br />목록에서 선택한 뒤 다시 시도해 주세요.</p>
    <button class="home-button" @click="router.push({ name: 'WeatherHome' })">
      날씨 메인으로 이동
    </button>
  </div>
</template>

<style scoped>
.city-required {
  text-align: center;
  background-color: #ffffff;
  padding: 50px;
  border-radius: 16px;
  border: 1px solid #e9ecef;
}
.error-icon {
  font-size: 4rem;
  margin-bottom: 20px;
}
p {
  color: #6c757d;
  line-height: 1.6;
  margin-bottom: 30px;
}
.home-button {
  background-color: #007bff;
  color: white;
  border: none;
  padding: 12px 30px;
  border-radius: 30px;
  cursor: pointer;
}
</style>

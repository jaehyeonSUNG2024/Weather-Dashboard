<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()
</script>

<template>
  <div class="not-found">
    <div class="error-icon">☀️❓</div>
    <h2>페이지를 찾을 수 없습니다.</h2>
    <p>요청하신 주소가 존재하지 않거나,<br />아직 개발되지 않았습니다.</p>
    <button class="home-button" @click="router.push({ name: 'WeatherHome' })">
      날씨 메인으로 이동
    </button>
  </div>
</template>

<style scoped>
.not-found {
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

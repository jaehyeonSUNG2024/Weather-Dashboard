<script setup>
import { useWeatherStore } from '@/stores/weatherStore'

const weatherStore = useWeatherStore()
// 소개 화면은 특정 도시와 무관하니 선택을 지운다 - 안 그러면 여기 들렀다가
// 통계로 가도 예전에 검색했던 도시가 계속 남아있게 된다.
weatherStore.resetCity()
</script>

<template>
  <section class="about-container">
    <p class="eyebrow">서비스 소개</p>
    <h3>검색한 도시의 날씨를 한눈에 확인합니다.</h3>
    <div class="description-box">
      <p>
        Weather Dashboard는 OpenWeather의 현재 날씨와 5일 예보를 사용하고,
        Open-Meteo의 대기질 정보를 함께 보여주는 Vue 애플리케이션입니다.
      </p>
      <ul>
        <li>도시 이름으로 검색하고 URL로 같은 결과 공유</li>
        <li>섭씨·화씨 단위를 모든 화면에서 함께 전환</li>
        <li>상세 관측 정보와 5일 예보 통계를 별도 경로로 제공</li>
        <li>API 키는 Vercel 서버 함수에만 보관</li>
      </ul>
    </div>
    <RouterLink :to="{ name: 'WeatherHome' }">대시보드 홈으로 이동</RouterLink>
  </section>
</template>

<style scoped>
.about-container {
  padding: 22px;
  background: #fff;
  border-radius: 12px;
}
.eyebrow {
  color: #52749b;
  font-size: 13px;
  font-weight: 700;
}
.description-box {
  margin: 16px 0;
  padding: 16px;
  background: #f4f7fa;
  border-radius: 8px;
  line-height: 1.7;
}
ul {
  margin-top: 10px;
  padding-left: 20px;
}
a {
  color: #2767a5;
  font-weight: 700;
  text-decoration: none;
}
</style>

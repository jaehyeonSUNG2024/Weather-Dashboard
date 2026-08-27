<script setup>
// import WeatherMockup from '@/components/exercise/WeatherMockup.vue'
// import WeatherComposition from '@/components/exercise/WeatherComposition.vue'
// import WeatherParent from '@/components/exercise/WeatherParent.vue'
import UnitToggler from '@/components/exercise/UnitToggler.vue'
</script>

<template>
  <div class="app-container">
    <h1>🌤️ Weather Dashboard</h1>
    <hr />

    <!-- 과제 1~3 - 최종 화면에는 렌더링하지 않고 소스는 보존
    <WeatherMockup />
    <WeatherComposition />
    <WeatherParent />
    -->

    <nav class="navigation-bar">
      <RouterLink class="nav-item" :to="{ name: 'WeatherHome' }">홈</RouterLink>
      <span class="divider">|</span>
      <RouterLink class="nav-item" :to="{ name: 'WeatherStats' }">통계</RouterLink>
      <span class="divider">|</span>
      <RouterLink class="nav-item" :to="{ name: 'WeatherAbout' }">소개</RouterLink>
      <UnitToggler />
    </nav>

    <RouterView />
  </div>
</template>

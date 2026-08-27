<script setup>
import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useConfigStore } from '@/stores/configStore'
import { useWeatherStore } from '@/stores/weatherStore'
import { formatLocalTime, toDisplayTemperature } from '@/utils/weatherDisplay'

const route = useRoute()
const configStore = useConfigStore()
const weatherStore = useWeatherStore()

watch(
  () => route.params.city,
  async (city) => {
    if (!weatherStore.weather || weatherStore.currentCity !== city) {
      await weatherStore.fetchByCity(String(city))
    }
  },
  { immediate: true },
)

const weather = computed(() => weatherStore.weather)
const temperature = computed(() =>
  toDisplayTemperature(weather.value?.current.temperature, configStore.unit),
)
const feelsLike = computed(() =>
  toDisplayTemperature(weather.value?.current.feelsLike, configStore.unit),
)
</script>

<template>
  <section class="detail-container">
    <p v-if="weatherStore.loading" role="status">상세 관측 정보를 불러오는 중입니다.</p>
    <p v-else-if="weatherStore.error" role="alert">{{ weatherStore.error }}</p>

    <template v-else-if="weather">
      <p class="eyebrow">상세 관측</p>
      <h3>{{ weather.location.flag }} {{ weather.location.name }}의 현재 상태</h3>
      <div class="metric-grid">
        <article><span>현재 기온</span><strong>{{ temperature }}{{ configStore.unitSymbol }}</strong></article>
        <article><span>체감 기온</span><strong>{{ feelsLike }}{{ configStore.unitSymbol }}</strong></article>
        <article><span>습도</span><strong>{{ weather.current.humidity }}%</strong></article>
        <article><span>풍속</span><strong>{{ weather.current.windSpeed }} m/s</strong></article>
        <article><span>기압</span><strong>{{ weather.current.pressure }} hPa</strong></article>
        <article><span>가시거리</span><strong>{{ weather.current.visibilityKm }} km</strong></article>
        <article><span>일출</span><strong>{{ formatLocalTime(weather.current.sunrise, weather.current.timezoneOffset) }}</strong></article>
        <article><span>일몰</span><strong>{{ formatLocalTime(weather.current.sunset, weather.current.timezoneOffset) }}</strong></article>
      </div>
      <RouterLink :to="{ name: 'WeatherHome', query: { city: weatherStore.currentCity } }">
        ← 메인 대시보드로 돌아가기
      </RouterLink>
    </template>
  </section>
</template>

<style scoped>
.detail-container {
  padding: 22px;
  background: #fff;
  border-radius: 12px;
}
.eyebrow {
  color: #52749b;
  font-size: 13px;
  font-weight: 700;
}
.metric-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
  margin: 18px 0;
}
.metric-grid article {
  display: grid;
  gap: 4px;
  padding: 14px;
  background: #f4f7fa;
  border-radius: 8px;
}
.metric-grid span {
  color: #687786;
  font-size: 13px;
}
.detail-container a {
  color: #2767a5;
  font-weight: 700;
  text-decoration: none;
}
@media (max-width: 680px) {
  .metric-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>

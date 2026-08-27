<script setup>
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useConfigStore } from '@/stores/configStore'
import { useWeatherStore } from '@/stores/weatherStore'
import { calculateForecastStats } from '@/utils/weatherDisplay'

const route = useRoute()
const router = useRouter()
const configStore = useConfigStore()
const weatherStore = useWeatherStore()

watch(
  () => route.query.city,
  async (city) => {
    const target = typeof city === 'string' && city.trim() ? city.trim() : weatherStore.currentCity

    // 도시가 한 번도 선택된 적 없으면 통계를 계산하지 않고 안내 화면으로 보낸다.
    if (!target) {
      await router.replace({ name: 'CityRequired' })
      return
    }

    if (!weatherStore.weather || weatherStore.currentCity !== target) {
      await weatherStore.fetchByCity(target)
    }
  },
  { immediate: true },
)

const stats = computed(() =>
  calculateForecastStats(weatherStore.weather?.forecast ?? [], configStore.unit),
)
</script>

<template>
  <section class="stats-container">
    <p v-if="weatherStore.loading" role="status">예보 통계를 계산하는 중입니다.</p>
    <p v-else-if="weatherStore.error" role="alert">{{ weatherStore.error }}</p>
    <template v-else-if="weatherStore.weather">
      <p class="eyebrow">5일 예보 통계</p>
      <h3>{{ weatherStore.weather.location.name }} 기온 흐름</h3>
      <div class="stats-grid">
        <article><span>예보 일수</span><strong>{{ stats.days }}일</strong></article>
        <article><span>평균 기온</span><strong>{{ stats.average }}{{ configStore.unitSymbol }}</strong></article>
        <article><span>최고 기온</span><strong>{{ stats.highest }}{{ configStore.unitSymbol }}</strong></article>
        <article><span>최저 기온</span><strong>{{ stats.lowest }}{{ configStore.unitSymbol }}</strong></article>
        <article><span>강수 가능 시간대</span><strong>{{ stats.rainSlots }}회</strong></article>
      </div>
      <RouterLink :to="{ name: 'WeatherHome', query: { city: weatherStore.currentCity } }">
        ← 예보 화면으로 돌아가기
      </RouterLink>
    </template>
  </section>
</template>

<style scoped>
.stats-container {
  padding: 22px;
  background: #fff;
  border-radius: 12px;
}
.eyebrow {
  color: #52749b;
  font-size: 13px;
  font-weight: 700;
}
.stats-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 10px;
  margin: 18px 0;
}
.stats-grid article {
  display: grid;
  gap: 4px;
  padding: 14px;
  background: #f4f7fa;
  border-radius: 8px;
}
.stats-grid span {
  color: #687786;
  font-size: 13px;
}
.stats-container a {
  color: #2767a5;
  font-weight: 700;
  text-decoration: none;
}
@media (max-width: 720px) {
  .stats-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>

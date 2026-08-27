<script setup>
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useConfigStore } from '@/stores/configStore'
import { useWeatherStore } from '@/stores/weatherStore'
import BaseDashboardCard from '@/components/exercise/BaseDashboardCard.vue'
import SearchBar from '@/components/exercise/SearchBar.vue'
import ForecastCard from '@/components/weather/ForecastCard.vue'
import WeatherSummary from '@/components/weather/WeatherSummary.vue'
import { cities } from '@/data/cities'
import { toDisplayTemperature } from '@/utils/weatherDisplay'

const supportedCities = cities.map((city) => city.name)

const route = useRoute()
const router = useRouter()
const configStore = useConfigStore()
const weatherStore = useWeatherStore()
const searchQuery = ref('')

watch(
  () => route.query.city,
  async (queryCity) => {
    const city = typeof queryCity === 'string' ? queryCity.trim() : ''
    searchQuery.value = city

    if (!city) {
      weatherStore.resetCity()
      await weatherStore.fetchOverview(supportedCities)
      return
    }

    await weatherStore.fetchByCity(city)
  },
  { immediate: true },
)

const search = async () => {
  const city = searchQuery.value.trim()
  if (!city) return

  if (route.query.city === city) {
    await weatherStore.fetchByCity(city)
    return
  }

  await router.push({ name: 'WeatherHome', query: { city } })
}

const selectCity = (city) => router.push({ name: 'WeatherHome', query: { city } })

// 더움/선선함 판정은 항상 섭씨 원본 기준 (표시 단위와 무관)
const isHot = (item) => item.current.temperature >= 25
</script>

<template>
  <div class="weather-home">
    <BaseDashboardCard>
      <SearchBar
        :current-query="searchQuery"
        :cities="supportedCities"
        @update-query="(value) => (searchQuery = value)"
        @submit-city="search"
      />
    </BaseDashboardCard>

    <template v-if="!searchQuery">
      <p v-if="weatherStore.overviewLoading" class="notice" role="status">
        날씨 정보를 불러오는 중입니다.
      </p>
      <p v-if="weatherStore.overviewError" class="notice error" role="alert">
        {{ weatherStore.overviewError }}
      </p>

      <section class="overview-grid">
        <button
          v-for="item in weatherStore.overview"
          :key="item.city"
          type="button"
          class="weather-card"
          :class="isHot(item) ? 'card-hot' : 'card-cool'"
          @click="selectCity(item.city)"
        >
          <h4>{{ item.location.flag }} {{ item.location.name }}</h4>
          <p class="overview-temp">
            {{ toDisplayTemperature(item.current.temperature, configStore.unit) }}{{ configStore.unitSymbol }}
          </p>
          <p class="overview-desc">{{ item.current.description }}</p>
          <span class="badge" :class="isHot(item) ? 'hot' : 'cool'">
            {{ isHot(item) ? '🔥 더움' : '❄️ 선선함' }}
          </span>
        </button>
      </section>
    </template>

    <p v-if="searchQuery && weatherStore.loading" class="notice" role="status">
      날씨 정보를 불러오는 중입니다.
    </p>
    <p v-if="searchQuery && weatherStore.error" class="notice error" role="alert">
      {{ weatherStore.error }}
    </p>

    <template v-if="searchQuery && weatherStore.weather">
      <WeatherSummary
        :weather="weatherStore.weather"
        :city="weatherStore.currentCity"
        :unit="configStore.unit"
        :unit-symbol="configStore.unitSymbol"
      />

      <section class="forecast-section" aria-labelledby="forecast-title">
        <div class="section-heading">
          <div>
            <p class="eyebrow">5일 예보</p>
            <h3 id="forecast-title">날짜별 날씨 변화</h3>
          </div>
          <RouterLink
            :to="{ name: 'WeatherStats', query: { city: weatherStore.currentCity } }"
          >
            예보 통계 보기
          </RouterLink>
        </div>
        <div class="forecast-grid">
          <ForecastCard
            v-for="day in weatherStore.weather.forecast"
            :key="day.date"
            :day="day"
            :unit="configStore.unit"
            :unit-symbol="configStore.unitSymbol"
          />
        </div>
      </section>

      <p class="attribution">날씨 데이터: OpenWeather · 대기질 데이터: Open-Meteo / CAMS</p>
    </template>
  </div>
</template>

<style scoped>
.weather-home {
  display: grid;
  gap: 16px;
}
.notice {
  padding: 12px 16px;
  background: #eef7ff;
  border-radius: 8px;
}
.notice.error {
  color: #a52828;
  background: #fff0f0;
}
.overview-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 10px;
}
@media (max-width: 760px) {
  .overview-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 440px) {
  .overview-grid {
    grid-template-columns: 1fr;
  }
}
.overview-grid .weather-card {
  text-align: left;
  font: inherit;
  width: 100%;
}
.overview-grid .card-hot {
  background: #fff0ef;
  border-color: #ffb3ae;
}
.overview-grid .card-cool {
  background: #eef7ff;
  border-color: #a9d2fb;
}
.overview-temp {
  font-size: 28px;
  font-weight: 700;
  margin: 4px 0;
}
.overview-desc {
  color: #687786;
}
.forecast-section {
  padding: 20px;
  background: #f7f9fb;
  border: 1px solid #e0e7ee;
  border-radius: 12px;
}
.section-heading {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 14px;
}
.section-heading a {
  color: #2767a5;
  font-weight: 700;
  text-decoration: none;
}
.eyebrow {
  color: #52749b;
  font-size: 13px;
  font-weight: 700;
}
.forecast-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 10px;
}
.attribution {
  color: #687786;
  font-size: 12px;
  text-align: right;
}
@media (max-width: 760px) {
  .forecast-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 440px) {
  .section-heading {
    align-items: start;
    flex-direction: column;
  }
  .forecast-grid {
    grid-template-columns: 1fr;
  }
}
</style>

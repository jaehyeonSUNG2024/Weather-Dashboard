<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { toDisplayTemperature } from '@/utils/weatherDisplay'

const props = defineProps({
  weather: { type: Object, required: true },
  // 재검색에 쓸 canonical 지역명 - weather.location.name은 API 표시명이라 허용 목록과 다를 수 있음
  city: { type: String, required: true },
  unit: { type: String, required: true },
  unitSymbol: { type: String, required: true },
})

const temperature = computed(() => toDisplayTemperature(props.weather.current.temperature, props.unit))
const feelsLike = computed(() => toDisplayTemperature(props.weather.current.feelsLike, props.unit))
</script>

<template>
  <article class="weather-summary">
    <div class="location-row">
      <div>
        <p class="eyebrow">현재 날씨</p>
        <h2>{{ weather.location.flag }} {{ weather.location.name }}, {{ weather.location.countryName }}</h2>
      </div>
      <img
        :src="`https://openweathermap.org/img/wn/${weather.current.icon}@2x.png`"
        :alt="weather.current.description"
        width="88"
        height="88"
      />
    </div>

    <div class="current-grid">
      <div>
        <strong class="temperature">{{ temperature }}{{ unitSymbol }}</strong>
        <p>{{ weather.current.description }} · 체감 {{ feelsLike }}{{ unitSymbol }}</p>
      </div>
      <div v-if="weather.airQuality" class="air-quality">
        <span>대기질 {{ weather.airQuality.label }}</span>
        <strong>AQI {{ weather.airQuality.aqi }}</strong>
        <small>PM2.5 {{ weather.airQuality.pm2_5 }} · PM10 {{ weather.airQuality.pm10 }} ㎍/㎥</small>
      </div>
    </div>

    <RouterLink class="detail-link" :to="{ name: 'WeatherDetail', params: { city } }">
      상세 관측 정보 보기
    </RouterLink>
  </article>
</template>

<style scoped>
.weather-summary {
  padding: 22px;
  background: linear-gradient(135deg, #eef7ff, #ffffff);
  border: 1px solid #dce9f5;
  border-radius: 14px;
}
.location-row,
.current-grid {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}
.eyebrow {
  color: #52749b;
  font-size: 13px;
  font-weight: 700;
}
.temperature {
  display: block;
  font-size: 42px;
  line-height: 1.2;
}
.air-quality {
  display: grid;
  gap: 2px;
  padding: 12px 16px;
  background: #fff;
  border-radius: 10px;
  text-align: right;
}
.detail-link {
  display: inline-block;
  margin-top: 18px;
  color: #2767a5;
  font-weight: 700;
  text-decoration: none;
}
@media (max-width: 640px) {
  .current-grid {
    align-items: stretch;
    flex-direction: column;
  }
  .air-quality {
    text-align: left;
  }
}
</style>

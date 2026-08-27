<script setup>
import { computed } from 'vue'
import { formatForecastDate, toDisplayTemperature } from '@/utils/weatherDisplay'

const props = defineProps({
  day: { type: Object, required: true },
  unit: { type: String, required: true },
  unitSymbol: { type: String, required: true },
})

const minimum = computed(() => toDisplayTemperature(props.day.minTemp, props.unit))
const maximum = computed(() => toDisplayTemperature(props.day.maxTemp, props.unit))
</script>

<template>
  <article class="forecast-card">
    <h4>{{ formatForecastDate(day.date) }}</h4>
    <img
      :src="`https://openweathermap.org/img/wn/${day.icon}@2x.png`"
      :alt="day.description"
      width="64"
      height="64"
    />
    <p class="description">{{ day.description }}</p>
    <p><strong>{{ minimum }}{{ unitSymbol }}</strong> / {{ maximum }}{{ unitSymbol }}</p>
    <p class="rain">비 예보 {{ day.rainSlots }}회</p>
  </article>
</template>

<style scoped>
.forecast-card {
  min-width: 0;
  padding: 14px;
  text-align: center;
  background: #fff;
  border: 1px solid #dce4ec;
  border-radius: 10px;
}
.forecast-card img {
  display: block;
  margin: 0 auto;
}
.description {
  min-height: 24px;
  color: #52606d;
}
.rain {
  margin-top: 6px;
  color: #52749b;
  font-size: 13px;
}
</style>

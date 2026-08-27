<script setup>
import { ref, computed, watch, watchEffect } from 'vue'
import { cities } from '@/data/cities'
import BaseDashboardCard from './BaseDashboardCard.vue'
import SearchBar from './SearchBar.vue'
import WeatherCard from './WeatherCard.vue'
import StatusBar from './StatusBar.vue'

// 모든 반응형 데이터 / 비즈니스 로직은 부모가 단독 보유 (과제 2와 동일)
const weatherList = ref([...cities])
const searchQuery = ref('')
const selectedCityInfo = ref('카드를 클릭하거나 검색해 보세요.')

const filteredWeatherList = computed(() => {
  const query = searchQuery.value.trim()
  if (!query) return weatherList.value
  return weatherList.value.filter((item) => item.name.includes(query))
})

watch(selectedCityInfo, (newInfo) => {
  console.log(`👁️ [watch] 상태바 갱신 -> "${newInfo}"`)
})

watchEffect(() => {
  console.log(`🤖 [watchEffect] 검색어 '${searchQuery.value}' 매칭 데이터 필터링`)
})

const showDetail = (city) => {
  window.alert(`${city.name}의 현재 날씨는 [${city.status}] 상태입니다.`)
}
</script>

<template>
  <div class="dashboard-wrapper">
    <!-- slot 자식은 부모 스코프에서 컴파일 -> 부모 상태와 직접 바인딩 가능 -->
    <BaseDashboardCard>
      <SearchBar :current-query="searchQuery" @update-query="(val) => (searchQuery = val)" />
    </BaseDashboardCard>

    <BaseDashboardCard class="weather-results-panel">
      <h3>🏙️ 지역별 날씨 현황</h3>
      <WeatherCard
        v-for="item in filteredWeatherList"
        :key="item.id"
        :city-item="item"
        @select-card="(msg) => (selectedCityInfo = msg)"
        @click-detail="showDetail"
      />
      <p v-if="filteredWeatherList.length === 0" class="empty">
        😭 검색 결과와 일치하는 도시가 없습니다.
      </p>
    </BaseDashboardCard>

    <StatusBar :message="selectedCityInfo" />
  </div>
</template>

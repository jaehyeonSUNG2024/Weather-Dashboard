<script setup>
import { ref, computed, watch, watchEffect } from 'vue'
import { cities } from '@/data/cities'

// 1. 반응형 상태 (과제 1과 동일)
const weatherList = ref([...cities])
const searchQuery = ref('')
const selectedCityInfo = ref('카드를 클릭하거나 검색해 보세요.')

// 1-1. 추가 반응형 상태 : 더운 도시만 보기 토글
const hotOnly = ref(false)

// 2. computed : 검색어 + 토글 조건으로 실시간 필터링
const filteredWeatherList = computed(() => {
  const query = searchQuery.value.trim()
  return weatherList.value.filter(
    (item) => (!query || item.name.includes(query)) && (!hotOnly.value || item.temp >= 25),
  )
})

// 2-1. 추가 computed : 필터 결과의 평균 기온
const avgTemp = computed(() => {
  const list = filteredWeatherList.value
  if (!list.length) return 0
  return Math.round(list.reduce((sum, item) => sum + item.temp, 0) / list.length)
})

// 3. watch : 상태바 문구가 바뀔 때만 로그
watch(selectedCityInfo, (newInfo) => {
  console.log(`👁️ [watch] 상태바 갱신 -> "${newInfo}"`)
})

// 3-1. 추가 watch : 토글 변경 감시
watch(hotOnly, (on) => {
  console.log(`🔥 [watch] 더운 도시만 보기 -> ${on ? 'ON' : 'OFF'}`)
})

// 3-2. watchEffect : 의존성 자동 추적 (searchQuery 타이핑마다 호출)
watchEffect(() => {
  console.log(`🤖 [watchEffect] 검색어 '${searchQuery.value}' 매칭 데이터 필터링`)
})

const showDetail = (name, status) => {
  window.alert(`${name}의 현재 날씨는 [${status}] 상태입니다.`)
}
</script>

<template>
  <div class="dashboard-wrapper">
    <section class="panel">
      <h3>🔍 도시 검색</h3>
      <input
        type="text"
        placeholder="검색할 도시 이름 입력"
        :value="searchQuery"
        @input="searchQuery = $event.target.value"
      />
      <p>
        검색 중인 도시: <strong>{{ searchQuery }}</strong>
      </p>
      <label><input type="checkbox" v-model="hotOnly" /> 더운 도시(25도 이상)만 보기</label>
    </section>

    <section class="panel weather-results-panel">
      <h3>🏙️ 지역별 날씨 현황 (평균 {{ avgTemp }}°C)</h3>

      <div
        v-for="item in filteredWeatherList"
        :key="item.id"
        class="weather-card"
        @click="selectedCityInfo = `${item.name}이 선택되었습니다.`"
      >
        <h4>{{ item.name }} ({{ item.status }})</h4>
        <p>현재 기온: {{ item.temp }}°C</p>

        <span v-if="item.temp >= 25" class="badge hot">🔥 더움 (25도 이상)</span>
        <span v-else class="badge cool">❄️ 선선함 (25도 미만)</span>

        <button class="btn-detail" @click.stop="showDetail(item.name, item.status)">
          상세보기
        </button>
      </div>

      <!-- 검색 결과 없음 안내 -->
      <p v-if="filteredWeatherList.length === 0" class="empty">
        😭 검색 결과와 일치하는 도시가 없습니다.
      </p>
    </section>

    <div class="status-bar">{{ selectedCityInfo }}</div>
  </div>
</template>

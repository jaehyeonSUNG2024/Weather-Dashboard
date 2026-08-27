<script setup>
import { ref } from 'vue'
import { cities } from '@/data/cities'

// 1. 배열 렌더링용 반응형 데이터
const weatherList = ref([...cities])

// 2. 양방향 바인딩용 검색어 / 상태바 문구
const searchQuery = ref('')
const selectedCityInfo = ref('카드를 클릭하거나 검색해 보세요.')

// 3. 상세보기 알림 (버블링 차단은 템플릿의 @click.stop이 담당)
const showDetail = (name, status) => {
  window.alert(`${name}의 현재 날씨는 [${status}] 상태입니다.`)
}
</script>

<template>
  <div class="dashboard-wrapper">
    <section class="panel">
      <h3>🔍 도시 검색</h3>
      <!-- v-model 대신 :value + @input : 한글 조합 중에도 즉시 동기화 -->
      <input
        type="text"
        placeholder="검색할 도시 이름 입력"
        :value="searchQuery"
        @input="searchQuery = $event.target.value"
      />
      <p>
        검색 중인 도시: <strong>{{ searchQuery }}</strong>
      </p>
    </section>

    <section class="panel">
      <h3>🏙️ 지역별 날씨 현황</h3>
      <!-- :key에 고유 id 바인딩 필수 -->
      <div
        v-for="item in weatherList"
        :key="item.id"
        class="weather-card"
        @click="selectedCityInfo = `${item.name}이 선택되었습니다.`"
      >
        <h4>{{ item.name }} ({{ item.status }})</h4>
        <p>현재 기온: {{ item.temp }}°C</p>

        <!-- 25도 기준 조건부 라벨 -->
        <span v-if="item.temp >= 25" class="badge hot">🔥 더움 (25도 이상)</span>
        <span v-else class="badge cool">❄️ 선선함 (25도 미만)</span>

        <!-- .stop : 카드 클릭 이벤트로 버블링 방지 -->
        <button class="btn-detail" @click.stop="showDetail(item.name, item.status)">
          상세보기
        </button>
      </div>
    </section>

    <div class="status-bar">{{ selectedCityInfo }}</div>
  </div>
</template>

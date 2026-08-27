<script setup>
import { computed } from 'vue'
import { useConfigStore } from '@/stores/configStore'
import { toDisplayTemp } from '@/data/cities'

// 부모 -> 자식 : 도시 객체 1건
const props = defineProps({ cityItem: { type: Object, required: true } })

// 자식 -> 부모 : 카드 선택 / 상세보기 (두 경로 분리)
const emit = defineEmits(['select-card', 'click-detail'])

// 과제 5 : 스토어 단위 설정에 따라 표시 기온만 변환 (원본 temp는 섭씨 유지)
const configStore = useConfigStore()
const displayTemp = computed(() => toDisplayTemp(props.cityItem.temp, configStore.unit))
</script>

<template>
  <div class="weather-card" @click="emit('select-card', `${cityItem.name}이 선택되었습니다.`)">
    <h4>{{ cityItem.name }} ({{ cityItem.status }})</h4>
    <p>현재 기온: {{ displayTemp }}{{ configStore.unitSymbol }}</p>

    <!-- 더움/선선함 판정은 항상 섭씨 원본 기준 -->
    <span v-if="cityItem.temp >= 25" class="badge hot">🔥 더움</span>
    <span v-else class="badge cool">❄️ 선선함</span>

    <!-- .stop : 카드 선택 이벤트로 버블링 방지 -->
    <button class="btn-detail" @click.stop="emit('click-detail', cityItem)">상세보기</button>
  </div>
</template>

<style scoped>
.weather-card {
  background: #fff;
  border: 1px solid #dee2e6;
  padding: 12px;
  margin-bottom: 10px;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
}
.badge {
  display: inline-block;
  padding: 4px 8px;
  font-size: 12px;
  border-radius: 4px;
  color: #fff;
}
.hot {
  background-color: #ff7675;
}
.cool {
  background-color: #74b9ff;
}
.btn-detail {
  position: absolute;
  right: 12px;
  top: 15px;
  padding: 6px 10px;
  cursor: pointer;
}
</style>

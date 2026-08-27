import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

export const useConfigStore = defineStore('config', () => {
  // state : 기온 단위 ('celsius' | 'fahrenheit')
  const unit = ref('celsius')

  // getter : 현재 단위 기호
  const unitSymbol = computed(() => (unit.value === 'celsius' ? '℃' : '℉'))

  // getter : 추가 getter - 화면 표시용 단위 이름
  const unitLabel = computed(() => (unit.value === 'celsius' ? '섭씨(℃)' : '화씨(℉)'))

  // action : 단위 토글
  function toggleUnit() {
    unit.value = unit.value === 'celsius' ? 'fahrenheit' : 'celsius'
  }

  return { unit, unitSymbol, unitLabel, toggleUnit }
})

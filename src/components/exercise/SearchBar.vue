<script setup>
// 부모 -> 자식 : 현재 검색어(한글 조합 상태 유지용) / 검색 가능한 지역 목록
defineProps({
  currentQuery: { type: String, default: '' },
  cities: { type: Array, default: () => [] },
})

// 자식 -> 부모 : 입력값 전달 / Enter 검색 실행
const emit = defineEmits(['update-query', 'submit-city'])

const submit = () => emit('submit-city')
</script>

<template>
  <form class="search-form" role="search" @submit.prevent="submit">
    <label for="city-search">🔍 도시 검색</label>
    <input
      id="city-search"
      type="text"
      list="supported-cities"
      placeholder="도시 이름을 입력하고 Enter를 누르세요"
      :value="currentQuery"
      @input="$emit('update-query', $event.target.value)"
    />
    <datalist id="supported-cities">
      <option v-for="city in cities" :key="city" :value="city" />
    </datalist>
    <button type="submit">검색</button>
    <p class="hint">지원 지역: {{ cities.join(', ') }}</p>
  </form>
</template>

<style scoped>
.search-form {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 8px;
}
label {
  grid-column: 1 / -1;
  font-weight: 700;
}
.hint {
  grid-column: 1 / -1;
  margin: 4px 0 0;
  font-size: 12px;
  color: #687786;
}
input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #b8c4d0;
  border-radius: 6px;
}
button {
  padding: 10px 18px;
  border: 0;
  border-radius: 6px;
  background: #2767a5;
  color: #fff;
  cursor: pointer;
  font-weight: 700;
}
</style>

// 전 과제 공용 목업 데이터
// - temp: 항상 섭씨 원본값 (화씨 변환은 표시 시점에 계산)
export const cities = [
  { id: 'city_01', name: '서울', temp: 28, status: '맑음' },
  { id: 'city_02', name: '수원', temp: 24, status: '비' },
  { id: 'city_03', name: '부산', temp: 26, status: '구름' },
  { id: 'city_04', name: '제주', temp: 22, status: '바람' }, // 추가 데이터
  { id: 'city_05', name: '울산', temp: 20, status: '맑음' }, // 추가 데이터
  { id: 'city_06', name: '레이캬비크', temp: 10, status: '흐림' }, // 추가 데이터 - 상시 선선한 지역
  { id: 'city_07', name: '오슬로', temp: 18, status: '흐림' }, // 추가 데이터 - 선선한 지역
  { id: 'city_08', name: '앵커리지', temp: 15, status: '맑음' }, // 추가 데이터 - 선선한 지역
  { id: 'city_09', name: '웰링턴', temp: 12, status: '비' }, // 추가 데이터 - 남반구 겨울, 선선한 지역
  { id: 'city_10', name: '케이프타운', temp: 15, status: '흐림' }, // 추가 데이터 - 남반구 겨울, 선선한 지역
]

// 섭씨 -> 화씨 변환 (unit === 'fahrenheit'일 때만 적용)
export const toDisplayTemp = (celsius, unit) =>
  unit === 'fahrenheit' ? Math.round((celsius * 9) / 5 + 32) : celsius

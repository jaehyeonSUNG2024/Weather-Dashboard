import axios from 'axios'
import { ref } from 'vue'
import { defineStore } from 'pinia'

const DEFAULT_CITY = '서울'

export const useWeatherStore = defineStore('weather', () => {
  const weather = ref(null)
  const currentCity = ref('')
  const loading = ref(false)
  const error = ref('')
  const overview = ref([])
  const overviewLoading = ref(false)
  const overviewError = ref('')
  let latestRequestId = 0
  let latestOverviewRequestId = 0

  const fetchByCity = async (city = DEFAULT_CITY, { httpClient = axios } = {}) => {
    const normalizedCity = city?.trim() || DEFAULT_CITY
    const requestId = ++latestRequestId
    loading.value = true
    error.value = ''

    try {
      const response = await httpClient.get('/api/weather', {
        params: { city: normalizedCity },
      })

      if (requestId === latestRequestId) {
        weather.value = response.data
        // API가 돌려주는 표시명(예: '수원시')이 아니라 검색에 쓴 이름을 기준으로 유지해야
        // 다음 재검색(상세/통계 링크, 카드 클릭)도 허용 목록과 일치해 성공한다.
        currentCity.value = normalizedCity
      }

      return response.data
    } catch (requestError) {
      if (requestId === latestRequestId) {
        error.value =
          requestError.response?.data?.message ?? '날씨 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.'
      }
      return null
    } finally {
      if (requestId === latestRequestId) loading.value = false
    }
  }

  // 특정 도시를 보고 있지 않은 화면(홈 개요, 소개)으로 이동하면 선택을 지운다 -
  // 이걸 안 하면 통계 페이지가 예전에 검색했던 도시를 계속 들고 있게 된다.
  const resetCity = () => {
    latestRequestId += 1 // 진행 중이던 fetchByCity 응답이 있다면 무시
    weather.value = null
    currentCity.value = ''
    error.value = ''
    loading.value = false
  }

  const fetchOverview = async (cityNames, { httpClient = axios } = {}) => {
    const requestId = ++latestOverviewRequestId
    overviewLoading.value = true
    overviewError.value = ''

    const results = await Promise.allSettled(
      cityNames.map((city) => httpClient.get('/api/weather', { params: { city } })),
    )

    if (requestId !== latestOverviewRequestId) return

    overview.value = results
      .map((result, index) =>
        result.status === 'fulfilled' ? { city: cityNames[index], ...result.value.data } : null,
      )
      .filter(Boolean)
    overviewError.value = overview.value.length
      ? ''
      : '날씨 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.'
    overviewLoading.value = false
  }

  return {
    weather,
    currentCity,
    loading,
    error,
    overview,
    overviewLoading,
    overviewError,
    fetchByCity,
    fetchOverview,
    resetCity,
  }
})

import test from 'node:test'
import assert from 'node:assert/strict'
import { createPinia, setActivePinia } from 'pinia'

import { useWeatherStore } from '../src/stores/weatherStore.js'

const deferred = () => {
  let resolve
  let reject
  const promise = new Promise((resolvePromise, rejectPromise) => {
    resolve = resolvePromise
    reject = rejectPromise
  })
  return { promise, resolve, reject }
}

const activateStore = () => {
  setActivePinia(createPinia())
  return useWeatherStore()
}

test('fetchByCity defaults to Seoul and stores the returned weather bundle', async () => {
  const store = activateStore()
  const expected = { location: { name: '서울' }, forecast: [] }
  let requestedCity
  const httpClient = {
    get: async (_url, config) => {
      requestedCity = config.params.city
      return { data: expected }
    },
  }

  await store.fetchByCity(undefined, { httpClient })

  assert.equal(requestedCity, '서울')
  assert.deepEqual(store.weather, expected)
  assert.equal(store.currentCity, '서울')
  assert.equal(store.loading, false)
  assert.equal(store.error, '')
})

test('fetchByCity exposes loading state while a request is pending', async () => {
  const store = activateStore()
  const request = deferred()
  const promise = store.fetchByCity('부산', {
    httpClient: { get: () => request.promise },
  })

  assert.equal(store.loading, true)

  request.resolve({ data: { location: { name: '부산' }, forecast: [] } })
  await promise
  assert.equal(store.loading, false)
})

test('a late response from an older search cannot overwrite the latest city', async () => {
  const store = activateStore()
  const requests = new Map([
    ['서울', deferred()],
    ['부산', deferred()],
  ])
  const httpClient = {
    get: (_url, config) => requests.get(config.params.city).promise,
  }

  const seoulPromise = store.fetchByCity('서울', { httpClient })
  const busanPromise = store.fetchByCity('부산', { httpClient })

  requests.get('부산').resolve({ data: { location: { name: '부산' }, forecast: [] } })
  await busanPromise
  requests.get('서울').resolve({ data: { location: { name: '서울' }, forecast: [] } })
  await seoulPromise

  assert.equal(store.weather.location.name, '부산')
  assert.equal(store.currentCity, '부산')
})

test('fetchOverview loads weather for every requested city in parallel', async () => {
  const store = activateStore()
  // 실제 API처럼 검색어와 다른 표시명을 돌려줘도 canonical city는 검색어를 유지해야 한다.
  const httpClient = {
    get: async (_url, config) => ({
      data: { location: { name: `${config.params.city}시` }, forecast: [] },
    }),
  }

  await store.fetchOverview(['서울', '부산', '제주'], { httpClient })

  assert.equal(store.overview.length, 3)
  assert.deepEqual(
    store.overview.map((item) => item.city),
    ['서울', '부산', '제주'],
  )
  assert.deepEqual(
    store.overview.map((item) => item.location.name),
    ['서울시', '부산시', '제주시'],
  )
  assert.equal(store.overviewLoading, false)
  assert.equal(store.overviewError, '')
})

test('fetchOverview keeps the cities that succeeded when a middle city fails', async () => {
  const store = activateStore()
  const httpClient = {
    get: async (_url, config) => {
      if (config.params.city === '부산') throw new Error('upstream failed')
      return { data: { location: { name: config.params.city }, forecast: [] } }
    },
  }

  await store.fetchOverview(['서울', '부산', '제주'], { httpClient })

  assert.equal(store.overview.length, 2)
  assert.deepEqual(
    store.overview.map((item) => item.city),
    ['서울', '제주'],
  )
  assert.equal(store.overviewError, '')
})

test('resetCity clears the selected city so stats cannot reuse a stale value', async () => {
  const store = activateStore()
  const httpClient = { get: async () => ({ data: { location: { name: '서울' }, forecast: [] } }) }
  await store.fetchByCity('서울', { httpClient })
  assert.equal(store.currentCity, '서울')

  store.resetCity()

  assert.equal(store.weather, null)
  assert.equal(store.currentCity, '')
  assert.equal(store.error, '')
})

test('resetCity ignores a fetchByCity response that resolves after the reset', async () => {
  const store = activateStore()
  const request = deferred()
  const promise = store.fetchByCity('서울', { httpClient: { get: () => request.promise } })

  store.resetCity()
  request.resolve({ data: { location: { name: '서울' }, forecast: [] } })
  await promise

  assert.equal(store.weather, null)
  assert.equal(store.currentCity, '')
})

test('fetchByCity keeps the previous weather and exposes a safe API error message', async () => {
  const store = activateStore()
  store.weather = { location: { name: '서울' }, forecast: [] }
  const httpClient = {
    get: async () => {
      throw { response: { data: { message: '검색한 도시를 찾을 수 없습니다.' } } }
    },
  }

  await store.fetchByCity('없는도시', { httpClient })

  assert.equal(store.weather.location.name, '서울')
  assert.equal(store.error, '검색한 도시를 찾을 수 없습니다.')
  assert.equal(store.loading, false)
})

import test from 'node:test'
import assert from 'node:assert/strict'

import {
  WeatherServiceError,
  fetchWeatherBundle,
  summarizeForecast,
} from '../server/weatherService.js'

const unix = (iso) => Math.floor(new Date(iso).getTime() / 1000)

const forecastItem = ({ iso, temp, tempMin, tempMax, description, icon, pop = 0 }) => ({
  dt: unix(iso),
  main: { temp, temp_min: tempMin, temp_max: tempMax },
  weather: [{ main: pop >= 0.5 ? 'Rain' : 'Clear', description, icon }],
  pop,
})

const forecastList = [
  forecastItem({
    iso: '2026-08-27T00:00:00Z',
    temp: 24,
    tempMin: 22,
    tempMax: 25,
    description: '맑음',
    icon: '01d',
  }),
  forecastItem({
    iso: '2026-08-27T03:00:00Z',
    temp: 27,
    tempMin: 24,
    tempMax: 29,
    description: '약한 비',
    icon: '10d',
    pop: 0.7,
  }),
  ...['28', '29', '30', '31'].map((day, index) =>
    forecastItem({
      iso: `2026-08-${day}T03:00:00Z`,
      temp: 25 + index,
      tempMin: 20 + index,
      tempMax: 28 + index,
      description: '구름 조금',
      icon: '02d',
      pop: index === 1 ? 0.6 : 0.1,
    }),
  ),
]

test('summarizeForecast groups three-hour data into five local calendar days', () => {
  const result = summarizeForecast(forecastList, 9 * 60 * 60)

  assert.equal(result.length, 5)
  assert.deepEqual(result[0], {
    date: '2026-08-27',
    minTemp: 22,
    maxTemp: 29,
    temperature: 27,
    description: '약한 비',
    icon: '10d',
    rainSlots: 1,
  })
  assert.equal(result[2].date, '2026-08-29')
  assert.equal(result[2].rainSlots, 1)
})

test('fetchWeatherBundle combines OpenWeather and Open-Meteo responses', async () => {
  const responses = new Map([
    [
      'https://api.openweathermap.org/geo/1.0/direct',
      [
        {
          name: 'Seoul',
          local_names: { ko: '서울' },
          lat: 37.5665,
          lon: 126.978,
          country: 'KR',
        },
      ],
    ],
    [
      'https://api.openweathermap.org/data/2.5/weather',
      {
        dt: unix('2026-08-27T01:00:00Z'),
        main: {
          temp: 28.4,
          feels_like: 29.1,
          temp_min: 26.8,
          temp_max: 30.2,
          humidity: 65,
          pressure: 1009,
        },
        visibility: 10000,
        wind: { speed: 2.5 },
        weather: [{ description: '맑음', icon: '01d' }],
        sys: {
          country: 'KR',
          sunrise: unix('2026-08-26T20:55:00Z'),
          sunset: unix('2026-08-27T10:05:00Z'),
        },
        timezone: 32400,
      },
    ],
    [
      'https://api.openweathermap.org/data/2.5/forecast',
      { city: { timezone: 32400 }, list: forecastList },
    ],
    [
      'https://air-quality-api.open-meteo.com/v1/air-quality',
      { current: { us_aqi: 42, pm2_5: 8.1, pm10: 17.3 } },
    ],
  ])

  const httpClient = {
    async get(url) {
      assert.ok(responses.has(url), `unexpected URL: ${url}`)
      return { data: responses.get(url) }
    },
  }

  const result = await fetchWeatherBundle({ city: '서울', apiKey: 'test-key', httpClient })

  assert.deepEqual(result.location, {
    name: '서울',
    countryCode: 'KR',
    countryName: '대한민국',
    flag: '🇰🇷',
    lat: 37.5665,
    lon: 126.978,
  })
  assert.equal(result.current.temperature, 28.4)
  assert.equal(result.current.visibilityKm, 10)
  assert.equal(result.forecast.length, 5)
  assert.deepEqual(result.airQuality, {
    aqi: 42,
    label: '좋음',
    pm2_5: 8.1,
    pm10: 17.3,
  })
})

test('fetchWeatherBundle rejects cities outside the supported list before calling the API', async () => {
  let called = false
  const httpClient = {
    get: async () => {
      called = true
      return { data: [] }
    },
  }

  await assert.rejects(
    fetchWeatherBundle({ city: '망원동', apiKey: 'test-key', httpClient }),
    (error) =>
      error instanceof WeatherServiceError &&
      error.code === 'CITY_NOT_FOUND' &&
      error.status === 404,
  )
  assert.equal(called, false)
})

test('fetchWeatherBundle rejects missing API configuration before network access', async () => {
  let called = false
  const httpClient = {
    get: async () => {
      called = true
    },
  }

  await assert.rejects(
    fetchWeatherBundle({ city: '서울', apiKey: '', httpClient }),
    (error) => error instanceof WeatherServiceError && error.code === 'CONFIG_ERROR',
  )
  assert.equal(called, false)
})

import axios from 'axios'
import { cities } from '../src/data/cities.js'

const OPENWEATHER_BASE_URL = 'https://api.openweathermap.org'
const AIR_QUALITY_URL = 'https://air-quality-api.open-meteo.com/v1/air-quality'
export const SUPPORTED_CITIES = cities.map((city) => city.name)

export class WeatherServiceError extends Error {
  constructor(message, { code, status, cause } = {}) {
    super(message, { cause })
    this.name = 'WeatherServiceError'
    this.code = code ?? 'WEATHER_SERVICE_ERROR'
    this.status = status ?? 500
  }
}

const localDateParts = (timestamp, timezoneOffset) => {
  const date = new Date((timestamp + timezoneOffset) * 1000)
  return {
    date: date.toISOString().slice(0, 10),
    hour: date.getUTCHours(),
  }
}

export const summarizeForecast = (list, timezoneOffset = 0) => {
  const groups = new Map()

  for (const item of list) {
    const local = localDateParts(item.dt, timezoneOffset)
    const group = groups.get(local.date) ?? []
    group.push({ ...item, localHour: local.hour })
    groups.set(local.date, group)
  }

  return [...groups.entries()].slice(0, 5).map(([date, items]) => {
    const representative = items.reduce((closest, item) =>
      Math.abs(item.localHour - 12) < Math.abs(closest.localHour - 12) ? item : closest,
    )
    const temperatures = items.flatMap((item) => [item.main.temp_min, item.main.temp_max])

    return {
      date,
      minTemp: Math.min(...temperatures),
      maxTemp: Math.max(...temperatures),
      temperature: representative.main.temp,
      description: representative.weather[0]?.description ?? '정보 없음',
      icon: representative.weather[0]?.icon ?? '01d',
      rainSlots: items.filter(
        (item) => item.pop >= 0.5 || ['Rain', 'Drizzle', 'Thunderstorm'].includes(item.weather[0]?.main),
      ).length,
    }
  })
}

const countryNameInKorean = (countryCode) => {
  try {
    return new Intl.DisplayNames(['ko'], { type: 'region' }).of(countryCode) ?? countryCode
  } catch {
    return countryCode
  }
}

const countryFlag = (countryCode) =>
  [...countryCode.toUpperCase()]
    .map((character) => String.fromCodePoint(127397 + character.charCodeAt(0)))
    .join('')

const airQualityLabel = (aqi) => {
  if (!Number.isFinite(aqi)) return '정보 없음'
  if (aqi <= 50) return '좋음'
  if (aqi <= 100) return '보통'
  if (aqi <= 150) return '민감군 나쁨'
  if (aqi <= 200) return '나쁨'
  if (aqi <= 300) return '매우 나쁨'
  return '위험'
}

const normalizeAirQuality = (data) => {
  if (!data?.current) return null

  return {
    aqi: data.current.us_aqi,
    label: airQualityLabel(data.current.us_aqi),
    pm2_5: data.current.pm2_5,
    pm10: data.current.pm10,
  }
}

export const fetchWeatherBundle = async ({ city, apiKey, httpClient = axios }) => {
  if (!apiKey?.trim()) {
    throw new WeatherServiceError('OpenWeather API 키가 설정되지 않았습니다.', {
      code: 'CONFIG_ERROR',
      status: 500,
    })
  }

  const normalizedCity = city?.trim()
  if (!normalizedCity) {
    throw new WeatherServiceError('도시 이름을 입력해 주세요.', {
      code: 'INVALID_CITY',
      status: 400,
    })
  }

  if (!SUPPORTED_CITIES.includes(normalizedCity)) {
    throw new WeatherServiceError(
      `지원하는 지역이 아닙니다. (${SUPPORTED_CITIES.join(', ')} 중에서 검색해 주세요.)`,
      { code: 'CITY_NOT_FOUND', status: 404 },
    )
  }

  try {
    const geocodingResponse = await httpClient.get(`${OPENWEATHER_BASE_URL}/geo/1.0/direct`, {
      params: { q: normalizedCity, limit: 5, appid: apiKey },
    })
    const place = geocodingResponse.data?.[0]

    if (!place) {
      throw new WeatherServiceError('검색한 도시를 찾을 수 없습니다.', {
        code: 'CITY_NOT_FOUND',
        status: 404,
      })
    }

    const weatherParams = {
      lat: place.lat,
      lon: place.lon,
      appid: apiKey,
      units: 'metric',
      lang: 'kr',
    }

    const [currentResponse, forecastResponse, airQualityResponse] = await Promise.all([
      httpClient.get(`${OPENWEATHER_BASE_URL}/data/2.5/weather`, { params: weatherParams }),
      httpClient.get(`${OPENWEATHER_BASE_URL}/data/2.5/forecast`, { params: weatherParams }),
      httpClient
        .get(AIR_QUALITY_URL, {
          params: {
            latitude: place.lat,
            longitude: place.lon,
            current: 'us_aqi,pm2_5,pm10',
            timezone: 'auto',
          },
        })
        .catch(() => ({ data: null })),
    ])

    const current = currentResponse.data
    const countryCode = current.sys?.country ?? place.country
    const timezoneOffset = current.timezone ?? forecastResponse.data.city?.timezone ?? 0

    return {
      location: {
        name: place.local_names?.ko ?? current.name ?? place.name,
        countryCode,
        countryName: countryNameInKorean(countryCode),
        flag: countryFlag(countryCode),
        lat: place.lat,
        lon: place.lon,
      },
      current: {
        temperature: current.main.temp,
        feelsLike: current.main.feels_like,
        minTemp: current.main.temp_min,
        maxTemp: current.main.temp_max,
        humidity: current.main.humidity,
        pressure: current.main.pressure,
        visibilityKm: current.visibility == null ? null : current.visibility / 1000,
        windSpeed: current.wind?.speed ?? null,
        description: current.weather?.[0]?.description ?? '정보 없음',
        icon: current.weather?.[0]?.icon ?? '01d',
        sunrise: current.sys?.sunrise ?? null,
        sunset: current.sys?.sunset ?? null,
        observedAt: current.dt,
        timezoneOffset,
      },
      forecast: summarizeForecast(forecastResponse.data.list ?? [], timezoneOffset),
      airQuality: normalizeAirQuality(airQualityResponse.data),
    }
  } catch (error) {
    if (error instanceof WeatherServiceError) throw error

    throw new WeatherServiceError('날씨 제공 서비스에 연결하지 못했습니다.', {
      code: 'UPSTREAM_ERROR',
      status: 502,
      cause: error,
    })
  }
}

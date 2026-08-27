import { WeatherServiceError, fetchWeatherBundle } from '../server/weatherService.js'

export const createWeatherHandler = ({
  apiKey = process.env.OPENWEATHER_API_KEY,
  weatherService = fetchWeatherBundle,
} = {}) => {
  return async (request, response) => {
    if (request.method !== 'GET') {
      response.setHeader('Allow', 'GET')
      return response.status(405).json({
        code: 'METHOD_NOT_ALLOWED',
        message: 'GET 요청만 사용할 수 있습니다.',
      })
    }

    const rawCity = Array.isArray(request.query?.city) ? request.query.city[0] : request.query?.city
    const city = rawCity?.trim()

    if (!city) {
      return response.status(400).json({
        code: 'INVALID_CITY',
        message: '도시 이름을 입력해 주세요.',
      })
    }

    try {
      const bundle = await weatherService({ city, apiKey })
      response.setHeader('Cache-Control', 'public, s-maxage=600, stale-while-revalidate=1800')
      return response.status(200).json(bundle)
    } catch (error) {
      if (error instanceof WeatherServiceError) {
        return response.status(error.status).json({ code: error.code, message: error.message })
      }

      return response.status(500).json({
        code: 'INTERNAL_ERROR',
        message: '날씨 정보를 처리하는 중 오류가 발생했습니다.',
      })
    }
  }
}

export default createWeatherHandler()

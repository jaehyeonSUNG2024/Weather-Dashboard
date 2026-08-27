export const toDisplayTemperature = (celsius, unit) => {
  if (!Number.isFinite(celsius)) return null
  const value = unit === 'fahrenheit' ? (celsius * 9) / 5 + 32 : celsius
  return Math.round(value)
}

export const calculateForecastStats = (forecast, unit) => {
  if (!forecast.length) {
    return { average: null, highest: null, lowest: null, rainSlots: 0, days: 0 }
  }

  const averageCelsius =
    forecast.reduce((sum, day) => sum + day.temperature, 0) / forecast.length
  const highestCelsius = Math.max(...forecast.map((day) => day.maxTemp))
  const lowestCelsius = Math.min(...forecast.map((day) => day.minTemp))

  return {
    average: toDisplayTemperature(averageCelsius, unit),
    highest: toDisplayTemperature(highestCelsius, unit),
    lowest: toDisplayTemperature(lowestCelsius, unit),
    rainSlots: forecast.reduce((sum, day) => sum + day.rainSlots, 0),
    days: forecast.length,
  }
}

export const formatLocalTime = (timestamp, timezoneOffset = 0) => {
  if (!Number.isFinite(timestamp)) return '-'
  const date = new Date((timestamp + timezoneOffset) * 1000)
  return `${String(date.getUTCHours()).padStart(2, '0')}:${String(date.getUTCMinutes()).padStart(2, '0')}`
}

export const formatForecastDate = (dateString) => {
  const [year, month, day] = dateString.split('-').map(Number)
  const weekdays = ['일', '월', '화', '수', '목', '금', '토']
  const weekday = weekdays[new Date(Date.UTC(year, month - 1, day)).getUTCDay()]
  return `${month}월 ${day}일 (${weekday})`
}

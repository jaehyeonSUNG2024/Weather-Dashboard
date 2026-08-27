import test from 'node:test'
import assert from 'node:assert/strict'

import {
  calculateForecastStats,
  formatForecastDate,
  formatLocalTime,
  toDisplayTemperature,
} from '../src/utils/weatherDisplay.js'

test('toDisplayTemperature converts and rounds Celsius only for Fahrenheit mode', () => {
  assert.equal(toDisplayTemperature(28.4, 'celsius'), 28)
  assert.equal(toDisplayTemperature(28.4, 'fahrenheit'), 83)
  assert.equal(toDisplayTemperature(null, 'celsius'), null)
})

test('calculateForecastStats summarizes daily forecasts in the selected unit', () => {
  const forecast = [
    { temperature: 20, minTemp: 15, maxTemp: 24, rainSlots: 1 },
    { temperature: 26, minTemp: 19, maxTemp: 30, rainSlots: 2 },
  ]

  assert.deepEqual(calculateForecastStats(forecast, 'celsius'), {
    average: 23,
    highest: 30,
    lowest: 15,
    rainSlots: 3,
    days: 2,
  })
  assert.deepEqual(calculateForecastStats(forecast, 'fahrenheit'), {
    average: 73,
    highest: 86,
    lowest: 59,
    rainSlots: 3,
    days: 2,
  })
})

test('formatLocalTime applies the searched city timezone offset', () => {
  const timestamp = Math.floor(new Date('2026-08-27T20:55:00Z').getTime() / 1000)

  assert.equal(formatLocalTime(timestamp, 9 * 60 * 60), '05:55')
  assert.equal(formatLocalTime(null, 9 * 60 * 60), '-')
})

test('formatForecastDate returns a deterministic Korean date label', () => {
  assert.equal(formatForecastDate('2026-08-27'), '8월 27일 (목)')
})

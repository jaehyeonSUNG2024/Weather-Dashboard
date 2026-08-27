import test from 'node:test'
import assert from 'node:assert/strict'

import { WeatherServiceError } from '../server/weatherService.js'
import { createWeatherHandler } from '../api/weather.js'

const createResponse = () => ({
  statusCode: 200,
  body: undefined,
  headers: {},
  status(code) {
    this.statusCode = code
    return this
  },
  setHeader(name, value) {
    this.headers[name] = value
  },
  json(body) {
    this.body = body
    return this
  },
  end() {
    return this
  },
})

test('weather handler returns a bundle for a trimmed city query', async () => {
  const expected = { location: { name: '서울' }, forecast: [] }
  let received
  const handler = createWeatherHandler({
    apiKey: 'server-secret',
    weatherService: async (input) => {
      received = input
      return expected
    },
  })
  const response = createResponse()

  await handler({ method: 'GET', query: { city: '  서울  ' } }, response)

  assert.equal(response.statusCode, 200)
  assert.deepEqual(response.body, expected)
  assert.equal(received.city, '서울')
  assert.equal(received.apiKey, 'server-secret')
  assert.match(response.headers['Cache-Control'], /s-maxage/)
})

test('weather handler rejects an empty city without calling the service', async () => {
  let called = false
  const handler = createWeatherHandler({
    apiKey: 'server-secret',
    weatherService: async () => {
      called = true
    },
  })
  const response = createResponse()

  await handler({ method: 'GET', query: { city: '   ' } }, response)

  assert.equal(response.statusCode, 400)
  assert.equal(response.body.code, 'INVALID_CITY')
  assert.equal(called, false)
})

test('weather handler exposes safe typed service errors', async () => {
  const handler = createWeatherHandler({
    apiKey: 'server-secret',
    weatherService: async () => {
      throw new WeatherServiceError('검색한 도시를 찾을 수 없습니다.', {
        code: 'CITY_NOT_FOUND',
        status: 404,
      })
    },
  })
  const response = createResponse()

  await handler({ method: 'GET', query: { city: '없는도시' } }, response)

  assert.equal(response.statusCode, 404)
  assert.deepEqual(response.body, {
    code: 'CITY_NOT_FOUND',
    message: '검색한 도시를 찾을 수 없습니다.',
  })
})

test('weather handler allows GET requests only', async () => {
  const handler = createWeatherHandler({ apiKey: 'server-secret' })
  const response = createResponse()

  await handler({ method: 'POST', query: { city: '서울' } }, response)

  assert.equal(response.statusCode, 405)
  assert.equal(response.headers.Allow, 'GET')
})

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const root = new URL('../', import.meta.url)
const read = (path) => readFileSync(new URL(path, root), 'utf8')

test('index.html uses Korean metadata', () => {
  const html = read('index.html')
  assert.match(html, /<html lang="ko">/)
  assert.match(html, /<title>[^<]*날씨[^<]*<\/title>/)
})

test('App.vue preserves exercise 1-3 source but renders only exercise 4-5', () => {
  const app = read('src/App.vue')
  assert.match(app, /WeatherMockup/, '과제 1 컴포넌트 참조가 소스에 보존되어야 함')
  assert.match(app, /WeatherComposition/, '과제 2 컴포넌트 참조가 소스에 보존되어야 함')
  assert.match(app, /WeatherParent/, '과제 3 컴포넌트 참조가 소스에 보존되어야 함')

  const template = app.match(/<template>([\s\S]*)<\/template>/)[1]
  const activeTemplate = template.replace(/<!--[\s\S]*?-->/g, '')
  assert.doesNotMatch(activeTemplate, /<WeatherMockup/)
  assert.doesNotMatch(activeTemplate, /<WeatherComposition/)
  assert.doesNotMatch(activeTemplate, /<WeatherParent/)
  assert.match(activeTemplate, /<RouterView/)
})

test('vercel.json rewrites SPA routes without breaking /api', () => {
  const config = JSON.parse(read('vercel.json'))
  assert.ok(Array.isArray(config.rewrites) && config.rewrites.length > 0)
  const fallback = config.rewrites.at(-1)
  assert.equal(fallback.destination, '/index.html')
  assert.notEqual(fallback.source, '/(.*)', 'SPA fallback must exclude /api requests')
})

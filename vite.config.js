import { fileURLToPath, URL } from 'node:url'

import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

import { createWeatherHandler } from './api/weather.js'

const weatherApiDevPlugin = (apiKey) => ({
  name: 'weather-api-dev-middleware',
  configureServer(server) {
    server.middlewares.use('/api/weather', async (request, response) => {
      const url = new URL(request.url, 'http://localhost')
      const handler = createWeatherHandler({ apiKey })
      const adapter = {
        setHeader: (name, value) => response.setHeader(name, value),
        status(code) {
          response.statusCode = code
          return this
        },
        json(body) {
          response.setHeader('Content-Type', 'application/json; charset=utf-8')
          response.end(JSON.stringify(body))
          return this
        },
      }

      await handler(
        { method: request.method, query: { city: url.searchParams.get('city') ?? '' } },
        adapter,
      )
    })
  },
})

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [vue(), vueDevTools(), weatherApiDevPlugin(env.OPENWEATHER_API_KEY)],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
  }
})

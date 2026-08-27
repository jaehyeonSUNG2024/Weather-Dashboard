import { createRouter, createWebHistory } from 'vue-router'
import WeatherHomeView from '@/views/WeatherHomeView.vue'

const routes = [
  // 홈만 정적 import - 첫 화면 지연 방지
  { path: '/', name: 'WeatherHome', component: WeatherHomeView },

  // 나머지는 지연 로딩 (route level code-splitting)
  { path: '/about', name: 'WeatherAbout', component: () => import('@/views/WeatherAboutView.vue') },
  { path: '/stats', name: 'WeatherStats', component: () => import('@/views/WeatherStatsView.vue') },
  {
    path: '/kk',
    name: 'CityRequired',
    component: () => import('@/views/CityRequiredView.vue'),
  },
  {
    path: '/weather/:city',
    name: 'WeatherDetail',
    component: () => import('@/views/WeatherDetailView.vue'),
  },

  // Catch-all - 정의되지 않은 모든 경로
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/NotFoundView.vue'),
  },
]

export default createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

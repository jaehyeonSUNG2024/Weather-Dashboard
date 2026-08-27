# Weather Dashboard

Vue 3 + Vite + Pinia 기반 날씨 대시보드. OpenWeather(지오코딩/현재 날씨/5일 예보)와 Open-Meteo(대기질) API를 서버 함수 뒤에서 호출한다.

**사이트: https://weather-six-sand-14.vercel.app**

## 실행 방법

```bash
npm install
```

루트에 `.env.local`을 만들고 OpenWeather API 키를 넣는다 (`.env.example` 참고).

```
OPENWEATHER_API_KEY=발급받은_키
```

```bash
npm run dev      # http://localhost:5173
npm run build    # 프로덕션 빌드
```

API 키는 브라우저에 노출되지 않는다. 로컬에서는 Vite 개발 미들웨어가, 배포 환경에서는 Vercel 서버 함수가 같은 서비스 코드(`server/weatherService.js`)를 통해 대신 호출한다.

## 구조

| 경로 | 역할 |
| --- | --- |
| `server/weatherService.js` | OpenWeather + Open-Meteo 호출, 응답 정규화, 허용 지역 검사 |
| `api/weather.js` | Vercel 서버 함수 - 요청 검증(400/404/500/502) 후 서비스 호출 |
| `vite.config.js` | 로컬 개발용 미들웨어 - `api/weather.js`를 그대로 재사용 |
| `src/data/cities.js` | 검색 허용 지역 목록 (자동완성 힌트·허용 목록·홈 개요 카드가 여기서 파생) |
| `src/stores/weatherStore.js` | 단일 지역 조회(`fetchByCity`), 전체 개요 조회(`fetchOverview`), 선택 초기화(`resetCity`) |
| `src/stores/configStore.js` | 섭씨/화씨 단위 전역 상태 |
| `src/views/` | `WeatherHome`, `WeatherAbout`, `WeatherStats`, `WeatherDetail`, `CityRequired`(`/kk`), `NotFound` |
| `src/components/weather/` | `ForecastCard`, `WeatherSummary` - 실 API 데이터 표시 전용 |
| `src/components/exercise/` | Vue 실습 과제 1~3 컴포넌트. `App.vue`에 주석 처리되어 화면에는 렌더링되지 않고 소스만 남아있음 |

`/api/weather`는 잘못된 입력이면 400, 허용 목록 밖 지역이면 404, 서버에 키가 없으면 500, 업스트림(OpenWeather/Open-Meteo) 오류면 502를 반환한다.

## 화면 구성

```
App.vue  — 상단 네비게이션(홈·통계·소개, UnitToggler) + <RouterView>
│
├─ / (WeatherHomeView)
│    ├─ BaseDashboardCard + SearchBar          지역 검색 입력 (Enter 제출)
│    ├─ [검색 전] 개요 카드 그리드               weatherStore.overview 순회, 카드 클릭 시 그 지역으로 재검색
│    └─ [검색 후] WeatherSummary + ForecastCard×5   weatherStore.weather 표시, 상세·통계 링크 제공
│
├─ /weather/:city (WeatherDetailView)   습도·풍속·기압·일출몰 등 상세 관측치
├─ /stats (WeatherStatsView)            5일 예보 평균·최고·최저·강수 통계
├─ /about (WeatherAboutView)            서비스 소개 - 진입 시 weatherStore.resetCity() 호출
├─ /kk (CityRequiredView)               지역 미선택 안내 + 홈 링크
└─ * (NotFoundView)                     404
```

**스토어 연결**

- `weatherStore` — Home·Detail·Stats가 `fetchByCity`/`fetchOverview`로 지역 데이터를 읽고 표시한다. About·홈 개요는 `resetCity`로 선택을 비운다.
- `configStore` — 섭씨/화씨 단위. Home·Detail·Stats의 온도 표시와 `UnitToggler`(네비게이션)가 값을 공유한다.

**과제 1~3 컴포넌트** (`src/components/exercise/`, 화면엔 렌더링되지 않고 소스만 존재)

- `WeatherMockup`, `WeatherComposition` — 각각 독립적으로 `cities` 목업을 들고 배열 렌더링·검색을 연습한 버전
- `WeatherParent` — 같은 기능을 `BaseDashboardCard`(slot) / `SearchBar` / `WeatherCard` / `StatusBar`로 쪼갠 버전 (props·emits 연습)
- 이 중 `BaseDashboardCard`와 `SearchBar`는 최종 화면(Home)에서도 그대로 재사용 중이다

## 이슈

### 검색 가능 지역 제한

OpenWeather Geocoding은 도시명뿐 아니라 동 단위 지명까지 임의로 검색이 된다. 이 프로젝트에서는 `src/data/cities.js`에 등록된 지역만 검색할 수 있게 막았다.

```js
// server/weatherService.js
export const SUPPORTED_CITIES = cities.map((city) => city.name)

export const fetchWeatherBundle = async ({ city, apiKey, httpClient = axios }) => {
  // ... apiKey / city 값 검증 ...

  if (!SUPPORTED_CITIES.includes(normalizedCity)) {
    throw new WeatherServiceError(
      `지원하는 지역이 아닙니다. (${SUPPORTED_CITIES.join(', ')} 중에서 검색해 주세요.)`,
      { code: 'CITY_NOT_FOUND', status: 404 },
    )
  }

  // 여기부터 OpenWeather Geocoding 호출 - 목록에 없으면 여기까지 오지 않는다
  const geocodingResponse = await httpClient.get(`${OPENWEATHER_BASE_URL}/geo/1.0/direct`, ...)
```

검사는 `cities.js`의 이름 배열(`SUPPORTED_CITIES`)에 `Array.includes`로 포함 여부만 확인하는 단순한 방식이고, 이 검사가 OpenWeather를 호출하는 코드보다 먼저 실행되기 때문에 목록에 없는 지역은 외부 API 요청 자체가 나가지 않는다. 거부는 `WeatherServiceError(status: 404)`를 던지는 방식으로 이루어지고, 이걸 호출한 `api/weather.js`가 다음처럼 받아서 그대로 HTTP 응답으로 바꾼다.

```js
// api/weather.js
} catch (error) {
  if (error instanceof WeatherServiceError) {
    return response.status(error.status).json({ code: error.code, message: error.message })
  }
  ...
}
```

즉 브라우저는 `404 { code: "CITY_NOT_FOUND", message: "지원하는 지역이 아닙니다. (...)" }`를 그대로 받는다. `SearchBar`의 자동완성 힌트(`<datalist>`)와 홈 개요 카드도 같은 `cities.js` 목록을 그대로 쓰기 때문에, 화면에서 검색 가능하다고 보여주는 지역과 서버가 실제로 허용하는 지역이 항상 일치한다.

### 재검색 시 다른 지역이 뜨던 문제

OpenWeather가 돌려주는 지역 표시명은 검색어와 다를 수 있다 (`수원`으로 검색해도 응답의 `location.name`은 `수원시`). 상세보기·통계·홈 개요 카드 클릭이 이 표시명을 그대로 다음 검색어로 재사용하면, `수원시`는 `SUPPORTED_CITIES`에 정확히 일치하지 않아 위 검사에서 404가 나고, `fetchByCity`가 실패 시 기존 `weather` 값을 그대로 두는 로직 때문에 화면이 안 바뀐 것처럼 보였다.

```js
// src/stores/weatherStore.js
if (requestId === latestRequestId) {
  weather.value = response.data
  // API가 돌려주는 표시명이 아니라 검색에 쓴 이름을 기준으로 유지해야
  // 다음 재검색(상세/통계 링크, 카드 클릭)도 허용 목록과 일치해 성공한다.
  currentCity.value = normalizedCity
}
```

`currentCity`를 응답이 아니라 검색어(`normalizedCity`) 그대로 저장하도록 바꾸고, 이 값을 재검색 경로 전체가 쓰도록 통일했다.

- `WeatherHomeView`의 개요 카드는 `item.location.name`이 아니라 `fetchOverview`가 각 결과에 붙여둔 `item.city`(요청에 쓴 원래 이름)로 클릭 시 이동한다.
- `WeatherSummary`는 부모(`WeatherHomeView`)로부터 `city` prop을 받아 상세보기 링크(`{ name: 'WeatherDetail', params: { city } }`)에 쓴다.
- `WeatherDetailView`·`WeatherStatsView`의 "돌아가기" 링크도 `weather.location.name` 대신 `weatherStore.currentCity`를 쓴다.

화면에 지역 이름을 보여줄 때(제목, 카드 라벨)는 지금도 `location.name`을 그대로 쓴다 - 재검색용 값과 표시용 값을 분리한 것이지, 표시명 자체를 감춘 건 아니다.

### 지역 선택 없이 통계에 접근하는 문제

`/stats`가 지역 선택 없이 열리면 마지막으로 조회했던 지역(또는 기본값)으로 조용히 계산되어, 이전 값이 남아있는 것처럼 보였다. 두 가지 장치로 막았다.

```js
// src/views/WeatherStatsView.vue
const target = typeof city === 'string' && city.trim() ? city.trim() : weatherStore.currentCity

if (!target) {
  await router.replace({ name: 'CityRequired' }) // /kk 로 이동, 통계 계산 안 함
  return
}
```

URL 쿼리(`route.query.city`)에도, 스토어의 `currentCity`에도 지역이 없으면 통계를 계산하지 않고 `/kk`(`CityRequiredView`)로 보낸다. 여기서 핵심은 `currentCity`가 "예전에 봤던 지역"으로 남아있으면 안 된다는 것 - 그래서 지역과 무관한 화면에 들어갈 때 스토어를 비운다.

```js
// src/stores/weatherStore.js
const resetCity = () => {
  latestRequestId += 1 // 진행 중이던 fetchByCity 응답이 있다면 무시
  weather.value = null
  currentCity.value = ''
  error.value = ''
  loading.value = false
}
```

`resetCity()`는 `WeatherHomeView`가 검색 없이(개요 상태로) 진입할 때, 그리고 `WeatherAboutView`가 마운트될 때 호출된다. 그래서 지역을 본 뒤 홈이나 소개를 거쳐 통계로 이동하면 `currentCity`가 이미 비어 있어 `/kk`로 빠지고, 직접 지역을 다시 선택했을 때만 통계가 계산된다.

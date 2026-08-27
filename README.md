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

OpenWeather Geocoding은 도시명뿐 아니라 임의의 지명까지 검색이 된다. `fetchWeatherBundle`이 외부 API를 호출하기 전에 `src/data/cities.js`에 등록된 이름인지 먼저 검사해서, 목록 밖 지역은 404로 즉시 거부한다. 검색 자동완성 힌트와 홈 개요 카드도 같은 목록을 사용해서 허용 범위가 화면과 서버 양쪽에서 항상 일치한다.

### 재검색 시 다른 지역이 뜨던 문제

OpenWeather가 돌려주는 지역 표시명은 검색어와 다를 수 있다 (`수원` → `수원시`). 상세보기·통계·뒤로가기 링크가 이 표시명을 그대로 재검색에 사용하면 허용 목록과 일치하지 않아 404가 나고, 실패 시 이전 데이터를 유지하는 로직 때문에 화면이 바뀌지 않은 것처럼 보였다. `weatherStore.currentCity`를 API 응답이 아니라 실제 검색어로 저장하도록 바꾸고, 모든 재검색 경로가 이 값을 쓰도록 통일해서 해결했다. API가 돌려준 표시명(`location.name`)은 화면 출력에만 사용한다.

### 지역 선택 없이 통계에 접근하는 문제

통계 화면(`/stats`)이 지역 선택 없이 열리면 마지막으로 조회했던 지역(또는 기본값)으로 계산되어, 사용자 입장에서는 이전 값이 그대로 남아있는 것처럼 보였다. 두 가지로 해결했다.

- 지역이 없는 상태로 `/stats`에 진입하면 계산 없이 `/kk`(`CityRequiredView`)로 보내 지역 선택을 유도한다.
- 특정 지역과 무관한 화면(홈 개요, 소개)에 진입하면 `weatherStore.resetCity()`가 선택을 초기화한다. 그래서 지역을 본 뒤 홈이나 소개를 거쳐 통계로 이동해도 이전 지역 값이 남지 않고, 직접 지역을 다시 선택했을 때만 통계가 보인다.

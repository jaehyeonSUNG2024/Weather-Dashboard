# Weather Dashboard

Vue 3 + Vite + Pinia로 만든 날씨 대시보드.

실제 날씨 데이터는 이 앱이 직접 만드는 게 아니라 외부 서비스에서 가져온다. **OpenWeather**가 지역 검색(지오코딩), 현재 날씨, 5일 예보를 제공하는 메인 API이고, **Open-Meteo**는 대기질(AQI, 미세먼지) 정보만 추가로 가져오는 보조 API다. 둘 다 브라우저가 아니라 서버 쪽 코드(`server/weatherService.js`)에서만 호출하고, 그 결과를 우리 앱이 쓰기 좋은 형태로 합쳐서 화면에 내려준다.

**사이트: https://weather-six-sand-14.vercel.app**

## 실행 방법

```bash
npm install
```

루트에 `.env.local`을 만들고 OpenWeather에서 발급받은 API 키를 넣는다 (`.env.example` 참고).

```
OPENWEATHER_API_KEY=발급받은_키
```

| 명령 | 내용 |
| --- | --- |
| `npm run dev` | 개발 서버 실행 (http://localhost:5173) |
| `npm run build` | 프로덕션 빌드 |

API 키는 브라우저로 절대 전달되지 않는다. 로컬에서는 Vite 개발 서버의 미들웨어가, 배포 환경에서는 Vercel 서버 함수가 대신 OpenWeather/Open-Meteo를 호출한다. 둘 다 같은 코드(`server/weatherService.js`)를 공유한다.

## 구조

| 경로 | 역할 |
| --- | --- |
| `server/weatherService.js` | OpenWeather + Open-Meteo 호출, 응답 정규화, 검색 가능 지역 검사 |
| `api/weather.js` | Vercel 서버 함수 - 요청 검증 후 서비스 호출, 결과를 HTTP 응답으로 변환 |
| `vite.config.js` | 로컬 개발 서버용 미들웨어 - `api/weather.js`를 그대로 재사용 |
| `src/data/cities.js` | 검색 가능한 지역 이름 목록 (검색 힌트·허용 목록·홈 개요 카드가 모두 여기서 나온다) |
| `src/stores/weatherStore.js` | 지역 하나 조회(`fetchByCity`), 전체 개요 조회(`fetchOverview`), 선택 초기화(`resetCity`) |
| `src/stores/configStore.js` | 섭씨/화씨 단위 전역 상태 |
| `src/views/` | 라우트별 화면 (아래 "화면 구성" 참고) |
| `src/components/weather/` | `ForecastCard`, `WeatherSummary` - 실제 API 데이터를 보여주는 컴포넌트 |
| `src/components/exercise/` | Vue 실습 과제 1~3 컴포넌트. `App.vue`에 주석 처리되어 있어 화면에는 안 나오고 소스만 남아있음 |

`/api/weather` 응답 상태 코드는 다음 규칙을 따른다.

| 상태 코드 | 의미 |
| --- | --- |
| 400 | 지역 이름을 안 보냈을 때 |
| 404 | 지역 이름이 허용 목록에 없을 때 |
| 500 | 서버에 API 키가 설정되지 않았을 때 |
| 502 | OpenWeather/Open-Meteo 쪽 오류로 데이터를 못 받아왔을 때 |

## 화면 구성

```
App.vue  — 상단 네비게이션(홈·통계·소개, UnitToggler) + <RouterView>
│
├─ / (WeatherHomeView)
│    ├─ BaseDashboardCard + SearchBar          지역 검색 입력 (Enter로 검색)
│    ├─ [검색 전] 개요 카드 그리드               weatherStore.overview 순회, 카드 클릭 시 그 지역으로 이동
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

## 겪었던 문제와 해결

### 1. 아무 지명이나 검색되던 문제

OpenWeather의 지역 검색(지오코딩)은 우리가 등록한 도시뿐 아니라 세상의 거의 모든 지명을 다 받아준다. 그대로 두면 "망원동"처럼 이 프로젝트가 다루기로 한 범위를 벗어나는 검색도 그냥 통과된다.

그래서 `server/weatherService.js`가 OpenWeather를 부르기 **전에** 검색어가 `src/data/cities.js`에 등록된 이름인지부터 확인하고, 아니면 곧바로 거부한다.

| 검색어 | `cities.js`에 등록? | 결과 |
| --- | --- | --- |
| 수원 | O | OpenWeather 호출 → 날씨 데이터 반환 |
| 망원동 | X | OpenWeather를 부르지도 않고 404 반환 |

```js
// server/weatherService.js
export const SUPPORTED_CITIES = cities.map((city) => city.name)

if (!SUPPORTED_CITIES.includes(normalizedCity)) {
  throw new WeatherServiceError(
    `지원하는 지역이 아닙니다. (${SUPPORTED_CITIES.join(', ')} 중에서 검색해 주세요.)`,
    { code: 'CITY_NOT_FOUND', status: 404 },
  )
}
// 이 지점을 통과해야만 아래에서 OpenWeather 지오코딩을 호출한다
```

이 예외는 `api/weather.js`가 그대로 HTTP 404 응답으로 바꿔서 브라우저에 전달한다. 검색창의 자동완성 힌트나 홈 화면의 개요 카드도 같은 `cities.js` 목록을 쓰기 때문에, 화면에서 "검색해볼 수 있다"고 보여주는 지역과 서버가 실제로 허용하는 지역은 항상 같다.

### 2. 다른 화면으로 이동하면 검색이 실패하던 문제

**증상:** "수원"을 검색해서 날씨를 본 다음, 상세보기나 통계 링크를 누르면 화면이 안 바뀌고 그대로 있었다.

**원인:** OpenWeather는 날씨 데이터와 함께 그 지역의 "정식 이름"도 같이 돌려주는데, 이 이름이 검색어와 다를 수 있다. "수원"으로 검색해도 응답에는 "수원시"로 돌아온다. 그런데 상세보기·통계 링크는 이 화면에 표시된 이름("수원시")을 다음 목적지로 그대로 사용하고 있었다. "수원시"는 위에서 설명한 허용 목록에 정확히 일치하는 게 없으니 이동하자마자 다시 404가 나고, 실패했을 때는 화면에 있던 이전 데이터를 그대로 두게 만들어놔서 - 사용자 입장에서는 아무것도 안 바뀐 것처럼 보였던 것이다.

| | 검색어 | OpenWeather가 돌려준 이름 | 다음 이동에 쓴 이름 | 결과 |
| --- | --- | --- | --- | --- |
| 수정 전 | 수원 | 수원시 | 수원시 (돌려받은 이름 그대로) | 허용 목록에 없어 404 → 화면 그대로 |
| 수정 후 | 수원 | 수원시 | 수원 (처음 검색한 단어 그대로) | 정상 이동 |

해결 방법은 "검색에 실제로 쓴 단어"와 "화면에 보여줄 이름"을 분리하는 것이었다. 스토어는 API가 돌려준 이름이 아니라 검색어 자체를 기억하고, 다른 화면으로 이동할 때는 항상 이 기억해둔 검색어를 쓴다.

```js
// src/stores/weatherStore.js
weather.value = response.data
currentCity.value = normalizedCity // API가 돌려준 이름이 아니라 검색어를 저장
```

이렇게 저장한 `currentCity`를 상세보기 링크, 통계 링크, 뒤로가기 링크, 개요 카드 클릭까지 전부 동일하게 사용하도록 통일했다. 화면에 지역 이름을 "보여줄" 때는(제목, 카드 라벨) 지금도 OpenWeather가 돌려준 이름을 그대로 쓴다 - 안 바뀐 건 화면에 보이는 텍스트고, 바뀐 건 다음 검색에 쓰는 값이다.

### 3. 지역을 안 골라도 통계가 나오던 문제

**증상:** 통계 화면(`/stats`)에 지역을 하나도 선택하지 않은 채로 들어가면, 예전에 봤던 지역(또는 서울) 통계가 그냥 계산되어 있었다. 사용자 입장에서는 고르지도 않았는데 이전 값이 남아있는 것처럼 보였다.

두 가지를 같이 고쳤다.

**하나, 지역이 없으면 통계를 계산하지 않고 안내 화면으로 보낸다.**

```js
// src/views/WeatherStatsView.vue
if (!target) {
  await router.replace({ name: 'CityRequired' }) // /kk 로 이동
  return
}
```

**둘, "이전에 봤던 지역"이라는 상태 자체를 없앤다.** 특정 지역과 상관없는 화면(홈 개요, 소개)에 들어가면 스토어에 남아있던 선택을 지운다.

```js
// src/stores/weatherStore.js
const resetCity = () => {
  weather.value = null
  currentCity.value = ''
  error.value = ''
}
```

| 사용자의 이동 경로 | 통계 화면에 도착했을 때 선택된 지역 | 결과 |
| --- | --- | --- |
| 홈에서 "수원" 검색 → 통계 | 수원 | 수원 통계 표시 |
| 홈(검색 안 함) → 통계 | 없음 | `/kk`로 안내 |
| 홈에서 "수원" 검색 → 소개 → 통계 | 없음 (소개 진입 시 초기화됨) | `/kk`로 안내 |

지역을 본 뒤 홈이나 소개를 거쳐서 통계로 가면 이전 지역이 남아있지 않고, 직접 지역을 다시 선택했을 때만 통계가 보인다.

## 소감

프론트엔드를 처음 접해봤는데, 생각보다 복잡했다. 화면 하나 바꾸는 게 단순히 보이는 부분만 고치면 끝나는 게 아니라, 허용되지 않은 지역은 애초에 API도 안 부르게 막는다거나 화면이 이전 값을 잘못 들고 있지 않게 관리하는 것처럼 눈에 안 보이는 곳에서 챙겨야 할 게 많았다. 겉으로는 단순해 보여도 안에서는 이것저것 조치를 취하고 있다는 걸 느꼈다.

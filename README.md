# Weather Dashboard

Vue 3 + Vite로 만든 날씨 대시보드. 처음엔 SKALA Vue 실습용 목업 프로젝트로 시작했는데, 진행하다 보니 실제 OpenWeather API를 붙인 배포 가능한 앱까지 가게 됐다. 이 문서는 그 과정을 최대한 있었던 그대로 적어둔 것이다.

배포: https://weather-six-sand-14.vercel.app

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
npm test         # node --test, 서비스/스토어/컴포넌트 계약 검증
npm run lint     # oxlint + eslint
npm run build    # 프로덕션 빌드
```

API 키는 브라우저에 절대 노출되지 않는다. 로컬에서는 Vite 개발 미들웨어가, 배포 시에는 Vercel 서버 함수가 같은 서비스 코드를 통해 대신 호출해준다.

## 어쩌다 이렇게 됐는지

### 목업으로 Vue 기본기 연습

시작은 단순했다. 도시 5개짜리 배열을 `v-for`로 뿌리고, 기온에 따라 `v-if`로 "더움/선선함" 배지를 붙이고, 검색창을 만들었다. 근데 검색창에 `v-model`을 그대로 썼더니 한글을 입력할 때 조합 중인 글자가 화면에 안 뜨는 문제가 있었다 — `v-model`은 조합이 끝나야 갱신되는데 `input` 이벤트는 매 타이핑마다 발생하니까, `:value` + `@input`으로 바꿔서 해결했다.

그다음엔 `computed`로 검색 필터링, `watch`/`watchEffect`로 상태 변화 감지를 연습하고, 같은 로직을 컴포넌트 여러 개로 쪼갰다. `BaseDashboardCard`는 `<slot>`으로 껍데기만 제공하고, `SearchBar`/`WeatherCard`는 `props`로 받고 `emits`로 올려보내는 식. 이후 `vue-router`로 `/about`, `/weather/:cityId` 같은 라우트를 붙이고 지연 로딩을 확인했고, Pinia 스토어로 섭씨/화씨 토글 상태를 전역으로 뺐다. 여기까지는 전부 목업 데이터 기반이었다.

이 시점의 컴포넌트들(`WeatherMockup`, `WeatherComposition`, `WeatherParent`와 그 하위 컴포넌트들)은 지금도 `src/components/exercise/`에 그대로 남아있다. 다만 최종 화면에는 렌더링하지 않는다 — `App.vue`에 주석으로 남겨두고 실제로는 검색/라우팅 기반의 4·5번 화면만 띄운다.

### 실제 API로 갈아타기

목업을 실데이터로 바꾸기로 하면서 서버 쪽 작업이 늘었다. `server/weatherService.js`에서 OpenWeather Geocoding으로 도시 이름을 좌표로 바꾸고, 그 좌표로 현재 날씨 + 5일/3시간 단위 예보를 받아오고, Open-Meteo 대기질 API까지 묶어서 하나의 응답으로 정규화한다. 이 서비스 함수는 Vercel 서버 함수(`api/weather.js`)와 Vite 개발 미들웨어(`vite.config.js`)가 동시에 재사용한다 — 로컬과 배포 환경에서 같은 코드 경로를 타게 하려고 나눈 구조다. 검색할 수 있는 지역은 `cities.js`에 정해둔 목록으로만 제한했고, 검색 안 한 기본 화면에서는 이 목록 전체를 한 번에 조회해서 카드로 보여준다.

### 도시를 클릭했는데 다른 도시가 나오는 버그

지역 카드를 눌러서 이동했더니 가끔 방금 본 도시가 아니라 그 전에 검색했던 도시 정보가 그대로 남아있는 문제가 있었다. 원인은 OpenWeather가 돌려주는 지역 표시명이 검색어와 다르다는 점이었다 — "수원"으로 검색해도 응답에는 "수원시"로 온다. 그런데 상세보기 링크나 통계 링크를 만들 때 이 표시명을 그대로 재사용해서 다음 검색에 넘기고 있었고, "수원시"는 허용 목록에 정확히 일치하는 게 없으니 404가 나고, 실패했을 때 이전 데이터를 그대로 유지하는 로직 때문에 화면이 안 바뀐 것처럼 보였던 것이다.

고친 방법은 표시용 이름과 재검색용 이름을 분리하는 것이었다. `weatherStore.currentCity`는 API 응답이 아니라 실제로 검색에 쓴 문자열을 저장하도록 바꾸고, 상세/통계/뒤로가기 링크들도 전부 이 값을 쓰도록 통일했다. `location.name`은 화면에 보여줄 때만 쓴다.

### 통계 페이지가 이전 값을 쓰는 것처럼 보이던 문제

비슷한 종류의 문제가 통계 화면에도 있었다. `/stats`에 도시를 한 번도 선택하지 않고 들어가면, 마지막으로 봤던 도시(또는 기본값 서울)로 슬쩍 통계를 계산해버렸다 — 사용자 입장에서는 "내가 고르지도 않았는데 이전 값으로 계산되네"로 보이는 상황이었다. 이 부분은 아예 조건을 바꿔서, 선택된 도시가 없으면 통계를 계산하지 않고 `/kk`라는 안내 페이지로 보내도록 했다. `/kk`에서는 "먼저 지역을 선택해 주세요"라고 안내하고 홈으로 돌아가는 버튼만 준다. 이미 도시를 본 상태에서 통계로 이동하면(홈의 "예보 통계 보기" 링크나 상단 네비게이션 모두) 정상적으로 그 도시 기준 통계가 나온다.

## 구조

```
server/weatherService.js   OpenWeather + Open-Meteo 호출, 정규화, 허용 목록 검사
api/weather.js              Vercel 서버 함수 (요청 검증 + 상태 코드 매핑)
vite.config.js               로컬 개발용 미들웨어 - api/weather.js를 그대로 재사용
src/stores/weatherStore.js  단일 도시 조회(fetchByCity) + 전체 개요 조회(fetchOverview)
src/stores/configStore.js   섭씨/화씨 단위 전역 상태
src/data/cities.js           검색 허용 지역 목록 (단일 소스 - 자동완성/허용목록/개요 카드 전부 여기서 파생)
src/views/                   WeatherHome, WeatherAbout, WeatherStats, WeatherDetail, CityRequired(/kk), NotFound
src/components/weather/      ForecastCard, WeatherSummary - 실 데이터 표시 전용
src/components/exercise/     과제 1~3 잔재 + 4·5에서 재사용 중인 SearchBar/BaseDashboardCard/UnitToggler
```

API 키가 필요한 요청은 브라우저에서 바로 나가지 않고 항상 `/api/weather`를 거친다. 이 엔드포인트는 잘못된 입력이면 400, 허용되지 않은 지역이면 404, 서버에 키가 없으면 500, 업스트림(OpenWeather/Open-Meteo) 문제면 502를 돌려준다.

## 테스트

`node --test` 하나로 다 돈다 (`npm test`, 21개).

- `weatherService`: 지오코딩+날씨+대기질 조합, 허용 목록 밖 지역 차단, API 키 누락 처리
- `weatherHandler`: HTTP 메서드/파라미터 검증, 상태 코드 매핑
- `weatherStore`: 기본 도시(서울) 초기화, 오래된 요청이 최신 응답을 덮어쓰지 않는지, 개요 조회 중 일부 실패해도 나머지가 살아남는지
- `weatherDisplay`: 온도 단위 변환, 예보 통계 계산, 시간/날짜 포맷
- 설정 파일들: `index.html` 한글 메타데이터, `App.vue`의 과제 1~3 보존 여부, `vercel.json`의 SPA 라우팅이 `/api`를 건드리지 않는지

## 배포

GitHub(`main`)에 push하면 Vercel이 연결된 프로젝트로 자동 빌드/배포한다. `OPENWEATHER_API_KEY`는 Vercel 프로덕션 환경변수로만 저장되어 있고, `.env.local`처럼 저장소에는 올라가지 않는다.

- https://weather-six-sand-14.vercel.app

## 남은 일

- 로딩/에러 화면 다듬기
- 접근성 점검
- 컴포넌트 단위 테스트 추가
- 배포 후 모니터링, 의존성 업데이트

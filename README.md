# Utility Dashboard (Vite + React)

간단하고 빠른 웹 기반 유틸리티 대시보드 예제입니다.
- Vite + React
- 외부 차트 라이브러리 없이 SVG 스파크라인
- 반응형 레이아웃

## 시작하기

```bash
npm i
npm run dev
```

브라우저에서 http://localhost:5173 에 접속하세요.

## 빌드

```bash
npm run build
npm run preview
```

## Vercel 배포

### 방법 A) Git 연동 (권장)
1. 이 폴더를 GitHub/GitLab/Bitbucket 저장소에 푸시합니다.
2. [Vercel 대시보드]에서 **New Project** → 저장소 선택.
3. Framework는 **Vite**(자동 인식), Build Command: `npm run build`, Output: `dist`(자동).
4. `vercel.json`이 포함되어 있으므로 SPA 라우팅이 정상 동작합니다.
5. 배포 후 제공된 도메인으로 접속.

### 방법 B) Vercel CLI
```bash
npm i -g vercel
vercel login
vercel   # 최초 설정 (build: npm run build / output: dist)
vercel --prod
```

> 라우팅: `vercel.json`의 rewrites 설정으로 모든 경로가 `/index.html`로 리라이트되어,
> Vite SPA가 새로고침에서도 정상 작동합니다.

## 기능 요약
- 카테고리: **요약, 전기, 수도, 가스‑LPG, 가스‑LN2**
- 이번년도 평균, 사계절 평균(봄/여름/가을/겨울)
- 이번달/이번년도 **예상 사용량 & 예상 금액**
- **CO₂ 배출량**(전기/LPG/LN2 계수 설정 가능)
- **경기도 안성시 일죽면** 날씨/습도 (Open‑Meteo)
- **무입력 10분 후 자동 순환**(1분 간격 화면 전환)

## 환경 변수 (선택)
요금 단가를 사내 API나 별도 서비스에서 불러오려면 `.env`에 아래를 지정하세요.
```env
VITE_TARIFF_ELECTRICITY_URL=https://example.com/electricity.json
VITE_TARIFF_WATER_URL=https://example.com/water.json
VITE_TARIFF_LPG_URL=https://example.com/lpg.json
VITE_TARIFF_LN2_URL=https://example.com/ln2.json
```
각 응답은 `{ "unitPrice": number }` 형태를 기대합니다.

## 배출계수
`src/utils/calc.js`의 `K_CO2`를 필요에 맞게 조정하세요.
- electricity: kg CO₂ / kWh
- lpg: kg CO₂ / kg
- ln2: 기본 0 (사용 단계 기준). 생산 배출을 포함하려면 값 지정.

## 참고
- 실데이터 연동 전까지는 **모의 데이터**가 표시됩니다.
- 수도 CO₂는 기본 0 취급입니다. 수처리/공급 전력 배출까지 포함하려면 계수를 설정하세요.

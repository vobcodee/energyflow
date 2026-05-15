---
name: EnergyFlow Design System
colors:
  surface: '#131315'
  surface-dim: '#131315'
  surface-bright: '#39393b'
  surface-container-lowest: '#0e0e10'
  surface-container-low: '#1c1b1d'
  surface-container: '#201f21'
  surface-container-high: '#2a2a2c'
  surface-container-highest: '#353436'
  on-surface: '#e5e1e4'
  on-surface-variant: '#c7c5ce'
  inverse-surface: '#e5e1e4'
  inverse-on-surface: '#313032'
  outline: '#919097'
  outline-variant: '#46464d'
  surface-tint: '#c1c5e3'
  primary: '#c1c5e3'
  on-primary: '#2a2f47'
  primary-container: '#0b1026'
  on-primary-container: '#777c97'
  inverse-primary: '#585d77'
  secondary: '#ffb77f'
  on-secondary: '#4e2600'
  secondary-container: '#ff8a00'
  on-secondary-container: '#613100'
  tertiary: '#e6bfa0'
  on-tertiary: '#432b15'
  tertiary-container: '#1f0d00'
  on-tertiary-container: '#97775b'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#dde1ff'
  primary-fixed-dim: '#c1c5e3'
  on-primary-fixed: '#151a31'
  on-primary-fixed-variant: '#41455e'
  secondary-fixed: '#ffdcc4'
  secondary-fixed-dim: '#ffb77f'
  on-secondary-fixed: '#2f1500'
  on-secondary-fixed-variant: '#6f3900'
  tertiary-fixed: '#ffdcc0'
  tertiary-fixed-dim: '#e6bfa0'
  on-tertiary-fixed: '#2b1704'
  on-tertiary-fixed-variant: '#5c4129'
  background: '#131315'
  on-background: '#e5e1e4'
  surface-variant: '#353436'
  background-pure: '#000000'
  accent-yellow: '#FFD600'
  surface-navy: '#161C38'
typography:
  display-score:
    fontFamily: Hanken Grotesk
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Hanken Grotesk
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
  headline-md:
    fontFamily: Hanken Grotesk
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  body-lg:
    fontFamily: Hanken Grotesk
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Hanken Grotesk
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-caps:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.05em
  data-point:
    fontFamily: JetBrains Mono
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  safe-area-top: env(safe-area-inset-top)
  safe-area-bottom: env(safe-area-inset-bottom)
  gutter: 1.25rem
  stack-sm: 0.5rem
  stack-md: 1rem
  stack-lg: 2rem
---

EnergyFlow 서비스의 목업 제작을 위해, 3건의 컨설팅 보고서 내용을 바탕으로 한 **디자인 상세 명세서**를 작성해 드립니다. 이 명세서는 개발자와 디자이너가 PWA 환경에서 최적의 UX를 구현하는 데 초점을 맞춥니다.

---

## 1. 디자인 컨셉 및 톤앤매너

* **핵심 키워드:** 신뢰감, 차분함, 직관적인 데이터 시각화.
* **컬러 팔레트:**
* **Primary:** 딥 네이비(#0B1026) - 수면과 밤의 분위기 조성.
* **Accent:** 에너지 오렌지(#FF8A00) 또는 선플라워 옐로우 - 활기찬 낮의 에너지 표현.
* **Background:** 다크 모드 지향(#000000) - OLED 액정의 배터리 소모 최적화 및 빛 공해 방지.


* **타이포그래피:** 가독성이 높은 San-serif 계열 폰트 (Pretendard 등)를 사용하여 데이터 수치를 명확하게 전달.

---

## 2. 주요 화면별 상세 명세

### ① 홈 화면 (오늘의 에너지 대시보드)

* **최상단:** 오늘 나의 '에너지 점수'를 큰 원형 게이지 차트로 표시.
* **중앙:** **Two-Process Model 그래프** — 시간 흐름에 따른 에너지 변화를 꺾은선 그래프로 시각화.
* 현재 시간을 기점으로 과거는 실선, 미래 예측치는 점선으로 표현.


* **하단 카드:** "오늘의 AI 코멘트" — "오후 2시경 집중력이 저하될 수 있으니 15분간 낮잠을 추천합니다"와 같은 텍스트 배치.
* **플로팅 버튼(FAB):** 빠른 수면/카페인 기록 버튼 (+ 모양).

### ② 아침 체크인 화면 (데이터 입력)

* **입력 마찰 최소화:** 슬라이더나 이모지(1~5단계)를 활용한 주관적 컨디션 선택.
* **시간 선택:** 휠 형태의 타임 피커로 취침 및 기상 시간 입력.
* **간결한 레이아웃:** 한 화면에 하나의 질문만 노출하여 30초 내에 완료 가능한 UX 설계.

### ③ 인사이트 화면 (주간 분석)

* **상단:** 최근 7일간의 수면 시간 및 컨디션 상관관계 차트 (Recharts 활용).
* **중간:** '수면 규칙성' 및 '카페인 민감도' 분석 결과 노출.
* **하단:** "지난주보다 1시간 더 잤을 때 에너지가 15% 상승했습니다"와 같은 데이터 기반 통계 문구.

### ④ 공유 카드 생성 화면

* **디자인:** 인스타그램 스토리 규격(9:16)에 최적화된 레이아웃 제공.
* **포함 요소:** 이번 주 수면 성적표(등급), 요약 그래프, 서비스 로고.
* **버튼:** "이미지로 저장" 및 "URL 복사" 버튼 배치.

---

## 3. PWA 특화 UX 및 인터랙션

* **설치 유도 배너:** 첫 방문 시 혹은 3회 방문 시 "홈 화면에 추가하여 앱처럼 사용하세요"라는 안내 레이어 노출.
* **블랙 스크린 모드 (코골이 녹음 시):**
* 녹음 시작 시 화면 전체를 완전한 검은색(#000000)으로 전환.
* 화면 중앙에 아주 희미한 밝기로 "측정 중... 중단하려면 길게 누르세요"라는 안내 텍스트만 노출하여 번인 및 빛 공해 방지.


* **푸시 알림:** 취침 30분 전 "이제 잘 시간입니다"라는 부드러운 톤의 알림 팝업 디자인.

---

## 4. 디자인 제약 사항

* **웹 환경 고려:** 브라우저 상단 주소창이나 하단 네비게이션 바가 생길 수 있음을 고려한 Safe Area 설정.
* **반응형 대응:** 모바일 환경을 최우선으로 하되, 태블릿이나 데스크탑에서도 중앙 정렬된 모바일 뷰를 유지하도록 설계.

---

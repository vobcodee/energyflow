# [TODO] EnergyFlow 개발 로드맵 및 작업 목록

이 문서는 EnergyFlow PWA 개발을 위한 단계별 상세 작업 목록을 담고 있습니다. 각 단계는 기술적 구현과 사용자 가치 검증을 병행하며 진행됩니다.

## 🛠 기술 스택 (2025년 12월 기준 최신 버전 준수)
- **Framework:** Next.js 16.0.7 (App Router)
- **Library:** React 19.2.1, Framer Motion 12.23.26, GSAP 3.x
- **Styling:** Tailwind CSS 4.x
- **State Management/Data Fetching:** TanStack Query ~5.90.x, React Hook Form ~7.68.x
- **Icons:** Lucide React ~0.556.x
- **Visualization:** Recharts
- **Database/Auth:** Supabase (PostgreSQL, Auth, Edge Functions)
- **Deployment:** Vercel

---

## 📅 Phase 0: 프로젝트 준비 및 환경 설정
- [ ] **Next.js 프로젝트 초기화**
    - `npx create-next-app@latest` (Next.js 16 기반)
    - TypeScript, ESLint 9.x, Tailwind CSS 4.x 설정
- [ ] **Supabase 설정**
    - 프로젝트 생성 및 환경 변수(`.env.local`) 설정
    - 데이터베이스 스키마 설계 (Profiles, SleepLogs, CaffeineLogs 테이블)
- [ ] **기초 UI 시스템 구축**
    - `01-5_design.md` 기반 컬러 팔레트 및 타이포그래피 설정 (Tailwind 4.x)
    - 공통 컴포넌트 라이브러리 설치 (Lucide React, Framer Motion)
- [ ] **PWA 기본 설정**
    - `next-pwa` 또는 `serwist` 등을 활용한 manifest.json 및 서비스 워커 설정

---

## 🚀 Phase 1: MVP (아침 체크인 + 에너지 대시보드)
- [ ] **인증 시스템 구현**
    - Supabase Auth 연동 (이메일 + 카카오 OAuth)
    - 로그인/회원가입 페이지 구현
- [ ] **아침 체크인 기능 (Sleep Log)**
    - 취침/기상 시간 선택기 (Wheel Picker UI)
    - 주관적 컨디션/피로도 입력 (이모지 및 슬라이더)
    - React Hook Form을 사용한 폼 검증 및 제출
- [ ] **에너지 예측 엔진 구현**
    - Two-Process Model 기반 JavaScript 수식 구현
    - 사용자의 수면 데이터를 기반으로 시간대별 에너지 점수 계산 로직 작성
- [ ] **에너지 대시보드 (Home)**
    - Recharts를 활용한 에너지 레벨 꺾은선 그래프 (현재 시간 기준 예측치 점선 처리)
    - 현재 에너지 점수 게이지 차트 (Framer Motion 애니메이션 적용)
- [ ] **기초 히스토리 뷰**
    - 최근 7일간의 수면 및 컨디션 상관관계 차트

---

## 📈 Phase 2: Growth (AI 인사이트 + 공유 기능)
- [ ] **Web Push 알림**
    - Web Push API 및 Supabase Edge Functions 연동
    - 목표 취침 시간 30분 전 알림 기능
- [ ] **AI 수면 코칭 (LLM Integration)**
    - Supabase Edge Functions에서 OpenAI (GPT-4o mini) 연동
    - 사용자 패턴 분석 후 맞춤형 아침 코멘트 생성
- [ ] **카페인 트래커**
    - 커피/에너지 드링크 섭취 기록 기능
    - 카페인 섭취 시간에 따른 야간 수면 영향도 시각화
- [ ] **인사이트 공유 카드 (Viral)**
    - Canvas API 또는 `html-to-image`를 활용한 성적표 생성
    - SNS 공유용 9:16 레이아웃 디자인 및 이미지 다운로드 기능

---

## 💰 Phase 3: Monetization (프리미엄 전환)
- [ ] **결제 시스템 연동**
    - 토스페이먼츠(Toss Payments) API 연동
    - 구독 모델(Pro 플랜) 구현
- [ ] **프리미엄 리포트 잠금 해제**
    - 30일 데이터 누적 시 월간 리포트 자동 생성
    - 결제 사용자 대상 상세 인사이트 대시보드 제공
- [ ] **AI 코칭 고도화**
    - Pro 사용자를 위한 실시간 질의응답 기능 및 개인화된 4주 수면 플랜

---

## 🔍 Phase 4: Advanced (고도화 및 확장)
- [ ] **블랙 스크린 코골이 감지 (선택 사항)**
    - Screen Wake Lock API를 활용한 화면 유지
    - Web Audio API 기반 실시간 음압 분석 및 코골이 구간 기록
    - OLED 대응 완전 블랙(#000000) UI 구현
- [ ] **외부 건강 데이터 연동**
    - 삼성 헬스 API / Google Fit REST API 연동 검토
    - 자동 데이터 동기화 파이프라인 구축
- [ ] **네이티브 앱 검토**
    - React Native 전환 가능성 판단 및 아키텍처 설계

---

## ✅ 완료 기준 및 테스트
- [ ] **크로스 브라우징:** iOS Safari, Android Chrome에서 PWA 정상 작동 확인
- [ ] **성능 최적화:** Lighthouse 점수 (Performance, PWA, Accessibility) 90점 이상 달성
- [ ] **사용성 테스트:** 지인 10명 대상 7일 연속 사용성 확인 및 피드백 반영

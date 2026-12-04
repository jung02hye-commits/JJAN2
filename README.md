# Jan (잔)

상황만 고르면 술 3병을 추천하고, 근처 매장 픽업 예약까지 하는 앱입니다.
Figma 와이어프레임 「Jan(잔) 와이어프레임 · S1 홈파티 시나리오」의 화면 11개를 구현했습니다.

| 구성 | 기술 | 포트 |
| --- | --- | --- |
| frontend | Next.js 15 (App Router) · React 19 · TypeScript · CSS Modules | 3000 |
| backend | FastAPI · SQLAlchemy 2 · psycopg 3 | 8000 |
| db | PostgreSQL 16 | 5432 |

## 실행

```bash
docker compose up --build
```

- 앱: http://localhost:3000 (모바일 화면 기준이라 브라우저 개발자도구의 모바일 보기로 보면 좋아요)
- API 문서(Swagger): http://localhost:8000/docs

처음 실행하면 백엔드가 테이블을 만들고 데모 데이터(술 20종, 매장 4곳, 재고, 테마 4개)를 넣습니다.
성인 인증을 통과한 새 사용자에게는 테스트용으로 지난 예약 2건(픽업 완료 1, 취소 1)이 생겨서 평가 화면까지 바로 확인할 수 있어요.

데이터를 초기화하려면:

```bash
docker compose down -v
```

## 화면 ↔ 경로

| Figma 화면 | 경로 |
| --- | --- |
| 01 성인 확인 · 온보딩 | `/onboarding` |
| 02 홈 · 상황 고르기 | `/` |
| 03 추천 결과 3병 | `/recommend?who=…&occasion=…` |
| 04 술 상세 | `/products/[id]` |
| 05 매장 선택 · 픽업 예약 | `/products/[id]/reserve` |
| 06 예약 확정 · 픽업 코드 | `/reservations/[id]` |
| 07 예약 내역 | `/reservations` |
| 08 픽업 후 평가 | `/reservations/[id]/review` |
| 09 홈 · 둘러보기 | `/browse` |
| 10 카테고리 · 상품 목록 | `/category/[name]` |
| 11 테마 큐레이션 | `/themes/[id]` |
| (와이어프레임 없음) 검색 / 지도 탭 / 마이 탭 | `/search`, `/map`, `/my` |

## 구조

```
backend/app/
  main.py     API 라우트 (추천, 상품, 테마, 매장, 예약, 평가)
  models.py   SQLAlchemy 모델
  seed.py     데모 데이터
  db.py       DB 연결
frontend/src/
  app/        화면(App Router). app/api/[...path] 는 백엔드로 넘기는 프록시
  components/ Figma 컴포넌트 (Button, Chip, NavBar, TabBar, HomeTabs, RecoCard, StoreRow, ProductCard …)
  lib/        API 클라이언트, 타입, 훅
```

브라우저는 Next.js(`/api/*`)만 호출하고, Next.js 서버가 `BACKEND_URL`(기본 `http://backend:8000`)로 넘깁니다.

## 주요 API

| 메서드 | 경로 | 설명 |
| --- | --- | --- |
| POST | `/api/users` | 생년월일·약관 동의로 성인 확인 (만 19세 미만 403) |
| GET | `/api/options` | 상황 고르기 질문/선택지 |
| POST | `/api/recommendations/count` | 조건에 맞는 술 개수 |
| POST | `/api/recommendations` | 3병 추천 (`exclude`로 "다른 3병 보기") |
| GET | `/api/home` | 둘러보기 메인 (테마, 인기, 근처 특가) |
| GET | `/api/products` | 목록·검색 (`category`, `subtype`, `q`, `price`, `pickup_only`, `sort`) |
| GET | `/api/products/{id}` | 상세 (맛 지표, 마시는 법, 비슷한 술, 매장별 가격·재고) |
| GET | `/api/themes/{id}` | 테마 큐레이션 |
| POST | `/api/reservations` | 픽업 예약 (재고 차감, 6자리 픽업 코드) |
| GET | `/api/reservations` | 진행 중 / 지난 예약 (마감 지난 예약은 자동 취소) |
| POST | `/api/reservations/{id}/cancel` | 예약 취소 (재고 복구) |
| POST | `/api/reservations/{id}/pickup` | 픽업 완료 처리 (매장 POS 연동 자리, 테스트용) |
| POST | `/api/reservations/{id}/review` | 평가 남기기 |

예약 관련 API는 `X-User-Id` 헤더가 필요합니다(로그인 기능이 와이어프레임에 없어 성인 인증 때 받은 ID를 씁니다).

## 아직 자리만 있는 것

- 술 사진, 로고, QR, 테마 이미지: 와이어프레임처럼 회색 자리로 둠
- 지도: MapKit 자리에 매장 위치를 대략 찍는 간단한 지도. 실제 지도 SDK로 바꿔야 함
- AI에게 물어보기 (P1), 푸시 알림, 결제(매장 결제라 앱에서는 없음)
- 실제 로그인/본인인증: 지금은 생년월일 입력만으로 확인

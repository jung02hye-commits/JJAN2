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

처음 실행하면 백엔드가 테이블을 만들고 데모 데이터(술 27종, 매장 4곳, 재고, 테마 5개, 취향 기능용 샘플 사용자 12명)를 넣습니다.
이미 실행해 둔 DB가 있어도 `docker compose up --build`만 하면 새 컬럼·새 술·샘플 사용자가 자동으로 추가돼요(기존 예약은 그대로).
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
| (추가) 평가하기 | `/rate` |
| (추가) 유저 페이지 · 취향 일치도 | `/people/[id]` |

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

## 추가 기능 1 · 술 사진

- 사진은 `frontend/public/images/bottles/`에 있고, `backend/app/seed.py`의 `IMAGES`에서 술 이름과 연결해요.
- 와인 12종은 한 장의 병 사진을 색만 바꿔서 나눠 써요(모스카토·아스티·소비뇽 블랑·프로세코·까바·복숭아 스파클링·로제 3종·레드 2종·오렌지 와인).
- 사진이 있어서 새로 추가한 술: 짐빔 화이트(위스키), 깔루아·베일리스·말리부·미도리·피치트리·사워 애플 퍼커(새 카테고리 **리큐르**) + 테마 「홈파티 칵테일 리큐르」
- 사진이 없는 술(RTD·맥주·전통주·싱글몰트·버번 위스키 등)은 원래처럼 회색 자리로 남아요.

## 추가 기능 2 · 취향 (왓챠피디아 레퍼런스)

- **별점**: 0.5~5.0, 0.5 단위. 술 상세 화면이나 `/rate`(평가하기)에서 남기고, 같은 점수를 다시 누르면 지워져요. 08 픽업 후 평가의 별점도 여기에 반영돼요.
- **취향 일치도**: 함께 평가한 술이 3개 이상인 사람과만 계산. `100% − (평균 별점 차이 ÷ 4.5)`. 목록은 함께 평가한 술이 적을수록 조금 낮춰 정렬해요.
- **유저 페이지** `/people/[id]`: 일치도, 둘 다 좋아한 술(둘 다 4점↑), 그 사람이 좋아했는데 내가 안 마셔본 술, 그 사람에게 별로였던 술(2점↓), 평가가 갈린 술(2.5점 이상 차이, 나 vs 상대), 평가 수·평균 별점·가장 좋아하는 주종, 평가한 술 전체
- **마이 탭**: 닉네임·한 줄 소개 수정, 내 평가 수, 나와 취향이 비슷한 사람 목록(5개 이상 평가하면 보임)
- **술 상세**: 내 별점, 평균 별점, 나와 취향 비슷한 사람(일치도 70% 이상)이 이 술에 준 별점
- **샘플 사용자 12명**: 취향이 다른 가상 인물과 평가를 넣어 둬서 바로 테스트할 수 있어요(화면에 '샘플' 표시). 계산 로직과 샘플 데이터는 `backend/app/taste.py`.
- 테스트: 마이 → 평가하기에서 5개 이상 별점 → 마이 탭 → 취향 비슷한 사람 → 유저 페이지

| 메서드 | 경로 | 설명 |
| --- | --- | --- |
| PATCH | `/api/users/me` | 닉네임·한 줄 소개 |
| PUT | `/api/ratings` | 별점 남기기/지우기 (`score: null`) |
| GET | `/api/ratings/items` | 평가하기 목록 + 내 별점 |
| GET | `/api/taste/similar` | 나와 취향 비슷한 사람 |
| GET | `/api/taste/users/{id}` | 유저 페이지 (일치도·비교 목록) |
| GET | `/api/products/{id}/ratings` | 술의 내 별점·평균·취향 비슷한 사람들의 별점 |

## 아직 자리만 있는 것

- 로고, QR, 사진이 없는 술: 와이어프레임처럼 회색 자리로 둠
- 지도: MapKit 자리에 매장 위치를 대략 찍는 간단한 지도. 실제 지도 SDK로 바꿔야 함
- AI에게 물어보기 (P1), 푸시 알림, 결제(매장 결제라 앱에서는 없음)
- 실제 로그인/본인인증: 지금은 생년월일 입력만으로 확인

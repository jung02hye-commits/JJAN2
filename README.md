# Jan(잔) · 오늘 자리에 맞는 한 병

상황(누구와 · 어떤 자리 · 음식 · 예산 · 맛)을 고르면 술 3병을 추천하고, 근처 매장에서 픽업 예약까지 하는 주류 픽업 앱 프로토타입이에요.
피그마 와이어프레임 **"Jan(잔) 와이어프레임"** 을 그대로 옮겼어요.

| 구분 | 기술 |
|---|---|
| 프론트엔드 | Next.js 14 (App Router) · React 18 · TypeScript |
| 백엔드 | FastAPI · SQLAlchemy 2 |
| DB | PostgreSQL 16 |
| 실행 | Docker Compose |

## 실행하기 (Docker)

[Docker Desktop](https://www.docker.com/products/docker-desktop/)을 설치한 뒤, 이 폴더에서:

```bash
docker compose up --build
```

처음 빌드는 몇 분 걸려요. 다 뜨면:

- 앱: http://localhost:3000 (휴대폰 화면 폭으로 보여요. 크롬 개발자도구의 모바일 보기로 보면 더 실제 같아요)
- API 문서: http://localhost:8000/docs
- DB: `localhost:5432` (사용자 `jan` / 비밀번호 `jan` / DB `jan`)

처음 실행할 때 백엔드가 테이블을 만들고 예시 데이터(술 21종, 매장 4곳, 칵테일 10종, 사용자 5명과 평가)를 넣어요.

```bash
docker compose down        # 끄기
docker compose down -v     # 끄고 DB 데이터까지 지우기 (다음 실행 때 예시 데이터로 초기화)
```

## 화면과 주소

| 피그마 화면 | 주소 |
|---|---|
| 00 스플래시 (와인잔 애니메이션) | `/` |
| 01 성인 확인 · 01-1 완료 | `/onboarding` · `/welcome` |
| 02 홈 · 맞춤 추천 | `/home` |
| 03 추천 결과 3병 | `/recommend` |
| 04 · 13 · 16 술 상세 | `/drinks/[slug]` |
| 05 매장 선택 · 픽업 예약 | `/reserve/[slug]` |
| 06 예약 확정 · 픽업 코드 | `/reservations/[id]` |
| 07 예약 내역 | `/reservations` |
| 08 평가 | `/rate` |
| 09 홈 · 둘러보기 | `/browse` |
| 10 · 12 · 15 와인 · 리큐르 · 위스키 목록 | `/category/wine` · `/category/liqueur` · `/category/whisky` |
| 11 테마 큐레이션 | `/themes/[slug]` |
| 14 칵테일 레시피 | `/cocktails/[slug]` |
| 17 마이 · 내 취향 | `/my` |
| 18 취향 프로필 (취향 유사도) | `/users/[id]` |
| 지도 탭 | `/map` |

### 테스트 흐름

1. 스플래시 → 생년월일 입력(예: `2000.01.01`) → 약관 체크 → 시작하기
2. 맞춤 추천에서 조건 고르기 → **3병 추천 받기** → 술 상세 → **이 술로 예약하기** → 예약 확정
3. 예약 상세에서 **픽업 완료로 표시 (데모)** → **평가 남기기**
4. 마이 → 취향이 비슷한 사람 → 취향 유사도 · 상반된 평가 보기

## 알아둘 점

- 로그인 없이 데모 사용자 한 명(`잔린이`)으로 동작해요.
- 가격, 재고, 도수 일부, 매장 위치는 **예시 값**이에요. 지도는 실제 지도 대신 간이 지도예요.
- 성인 확인은 청소년보호법의 연 나이 기준(올해 19세가 되는 해부터)으로 계산해요.
- 와인 병 사진 일부는 같은 사진의 색만 바꾼 이미지예요.

## 개발 모드로 실행 (Docker 없이)

```bash
# DB만 Docker로
docker compose up db

# 백엔드
cd backend && pip install -r requirements.txt
DATABASE_URL=postgresql+psycopg://jan:jan@localhost:5432/jan uvicorn app.main:app --reload

# 프론트엔드 (다른 터미널)
cd frontend && npm install && npm run dev
```

백엔드 로직 테스트: `cd backend && pytest`

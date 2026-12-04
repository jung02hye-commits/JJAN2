# Jan(잔) repo guide

Liquor pickup app prototype built from the Figma file "Jan(잔) 와이어프레임"
(https://www.figma.com/design/Djv1YjGjEpgKZESWKFgLk2). The owner is a designer, not a developer:
explain changes in plain Korean, keep the prototype light, and match the Figma screens.

## Layout
- `backend/app/seed_data.py` — ALL demo content (drinks, stores, stock, cocktails, themes, users, ratings, chip options). Edit content here.
- `backend/app/logic.py` — pure logic (age rule, recommend scoring, taste similarity). Tested in `backend/tests/test_logic.py`.
- `backend/app/api.py` — FastAPI routes under `/api`. `models.py` (SQLAlchemy), `seed.py` (fills an empty DB), `main.py` (startup).
- `frontend/src/app/*/page.tsx` — one Next.js page per Figma screen (screen number in the first comment line). All are client components that fetch `/api/...`.
- `frontend/src/components/ui.tsx` — shared UI (NavBar, TabBar, ProductCard, Bottle, UserRow, ...). `frontend/src/app/globals.css` — all styles (grayscale wireframe look).
- `frontend/public/images/bottles/` — bottle PNGs with transparent backgrounds.

## Conventions
- Next.js 14 App Router; page `params` are plain objects (not Promises). Read query strings with `window.location.search` in effects (no `useSearchParams`).
- Frontend calls the backend only through `/api/*` (rewritten in `next.config.mjs`; Docker uses `http://backend:8000`).
- Seed data loads only into an empty DB. After changing `seed_data.py`, reset with `docker compose down -v`.
- No auth: the demo user is the `User` with `is_me=True`.

## Checks
- `cd backend && pytest` (pure logic tests, no DB needed).
- Full run: `docker compose up --build`, then open http://localhost:3000 and http://localhost:8000/docs.

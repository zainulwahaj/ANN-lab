# CSC337 Advanced Web Technologies — Lab Assignment 4 (graded tasks of Labs 10–14)

**Zain Ul Wahaj · FA23-BAI-058**

📄 **Report:** [`report/AWT_Lab_Assignment_04_FA23-BAI-058.pdf`](report/AWT_Lab_Assignment_04_FA23-BAI-058.pdf) — every task, code, explanations, viva answers and screenshots.

| Folder | What |
|---|---|
| `crs-api/` | Express 5 CRS API (MongoDB, JWT roles, pino + correlation ids) — Lab 14 tests, Postman/Newman, CI |
| `crs-web/` | Next.js 15 app — Labs 10, 11, 12 and 13 (Jest + RTL, Playwright, CI) |
| `report/` | PDF/HTML report and all screenshots |

## Run
```bash
# API
cd crs-api && npm install
npm run start:memory          # in-memory MongoDB, auto-seeded (or: cp .env.example .env && npm run seed && npm start)
npm test                      # 30 tests
npm run build:collection && npm run newman:run   # 56 Postman assertions (API must be running)

# Web
cd crs-web && npm install && cp .env.example .env.local   # set AUTH_SECRET (npx auth secret)
npm run build && npm start -- -p 3001
npm test                      # 10 tests
npx playwright test           # 10 end-to-end tests
```
Demo logins (password `password123`): `zain@example.com` (student FA23-BAI-058), `ali@example.com`, `teacher@example.com`, `admin@example.com`.

## Results
| Suite | Result |
|---|---|
| crs-api Jest + Supertest | 30 / 30 |
| Newman (Postman collection) | 16 requests, 56 / 56 assertions |
| crs-web Jest + RTL | 10 / 10 |
| Playwright E2E | 10 / 10 |
| Lighthouse (production build) | Accessibility 100, Performance 99 |
| axe-core contrast, light + dark | 0 violations on 8 pages × 2 themes |

Still to do with your own accounts: the Vercel deployment and rollback (Lab 13 Task 3), and the GitHub Actions run screenshots (Lab 13 CI, Lab 14 Task 4). To make the workflows run, copy each app's `.github/` folder to the root of that app's own repository.

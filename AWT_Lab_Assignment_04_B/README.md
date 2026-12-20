# CSC337 Advanced Web Technologies — Lab Assignment 4 (graded tasks of Labs 10–14) — version B

**Zain Ul Wahaj · FA23-BAI-058**

📄 **Report:** [`report/AWT_Lab_Assignment_04_FA23-BAI-058_B.pdf`](report/AWT_Lab_Assignment_04_FA23-BAI-058_B.pdf) — every task, code, explanations, viva answers and screenshots.

| Folder | What |
|---|---|
| `crs-api/` | Express 5 CRS API (MongoDB, JWT roles, pino + correlation ids) — Lab 14 tests, Postman/Newman, CI |
| `crs-web/` | Next.js 15 app — Labs 10, 11, 12 and 13 (Jest + RTL, Playwright, CI) |
| `report/` | PDF/HTML report and all screenshots |

**How version B differs from version A** (`../AWT_Lab_Assignment_04`): same functionality, API and tests, with a redesigned web UI and a restructured report.

- UI: teal OKLCH palette, Manrope font, dark branded sidebar that collapses to an icon rail, breadcrumb top bar with an avatar chip, split-screen login, dashboard hero with stat cards and a credit-limit bar, two-column course page, a shared `PageHeader`, and a light admin sidebar.
- Report: task cards with acceptance checklists, a results scorecard up front, a system-design chapter, viva answers collected in one chapter, line-numbered code, and new screenshots and terminal captures taken from this version.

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
| Lighthouse (production build) | Accessibility 100, Performance 97–100 |
| axe-core contrast, light + dark | 0 violations on 8 pages × 2 themes |

Still to do with your own accounts: the Vercel deployment and rollback (Lab 13 Task 3), and the GitHub Actions run screenshots (Lab 13 CI, Lab 14 Task 4). To make the workflows run, copy each app's `.github/` folder to the root of that app's own repository.

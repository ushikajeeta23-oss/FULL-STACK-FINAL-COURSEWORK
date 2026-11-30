# Verification summary (final)

| Check | Command / method | Result |
|---|---|---|
| Backend tests | `npm test` in the pushed backend clone, with the ignored production `.env` present | 25 tests, 25 passed, 0 failed; no Atlas mutation |
| Frontend tests | `node --test tests/app.test.js` in the pushed frontend clone | 41 tests, 41 passed, 0 failed |
| Backend syntax | `node --check` on backend source and test files | Passed |
| Postman collection, local | Newman against an in-memory backend, `base_url=http://localhost:4200` | 19 requests, 47 assertions, 0 failed |
| Browser integration, local | Playwright Chromium against local backend + static frontend | 27 checks passed at 390x844, 768x1024 and 1280x900 |
| Postman collection, live | Newman against `https://afterclass-m01036409.onrender.com` | 19 requests, 47 assertions, 0 failed |
| Browser integration, live | Playwright Chromium against GitHub Pages + Render | 27 checks passed at 390x844, 768x1024 and 1280x900 |
| Atlas persistence | Live write, Render restart, post-restart read, then cleanup | Passed; 21 pre-restart checks and 13 post-restart checks |
| Postman artefact JSON | `JSON.parse()` on collection and environment | Passed |
| OpenAPI document | `yaml` parse and `swagger-cli validate` | Valid OpenAPI 3.0.3 |

Live URLs used (copied from the providers, not invented):

- Frontend: https://ushikajeeta23-oss.github.io/FULL-STACK-FINAL-COURSEWORK/
- Backend: https://afterclass-m01036409.onrender.com
- Backend health check: https://afterclass-m01036409.onrender.com/lessons

The local runs prove the code in isolation. The live runs establish the deployed Pages site, Render API and Atlas-backed persistence together. Disposable orders created by live verification were removed and lesson availability was restored to the seed value; exported Atlas collections contain 12 lessons, 6 teachers and 0 orders.

Evidence details are in `browser-results.json`, `live-browser-results.json`, `newman-summary.md`, `live-browser-summary.md`, `atlas-live-verification.md`, `deployment-summary.md`, `render-logs.md` and `atlas-exports/`.

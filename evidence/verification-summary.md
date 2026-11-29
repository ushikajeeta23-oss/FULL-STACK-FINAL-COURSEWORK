# Verification summary (current code)

| Check | Command / method | Result |
|---|---|---|
| Backend unit/integration tests | `npm test` in `afterclass-backend` | 24 tests, 24 passed, 0 failed |
| Frontend tests | `node --test tests/app.test.js` in `afterclass-frontend` | 41 tests, 41 passed, 0 failed |
| Backend syntax | `node --check` on `server.js`, `db.js`, `middleware.js`, `repository.js`, `data/lessons.js`, `data/teachers.js`, `tests/api.test.js` | Passed |
| Postman collection | Newman against local backend, `base_url=http://localhost:4200` | 19 requests, 47 assertions, 0 failed |
| Browser integration | Local Playwright Chromium against local backend + static frontend | 27 checks passed at 390x844, 768x1024 and 1280x900 |
| Postman artefact JSON | `JSON.parse()` on collection and environment | Passed |
| OpenAPI document | `yaml` parse and `@apidevtools/swagger-cli validate` | Valid OpenAPI 3.0.3 |

Browser coverage included: lesson loading, sorting by price in both directions, search and clear search, teacher list and SVG photos, teacher lesson list, cart add and removal, multiple spaces, invalid details, aborted network request, simulated failed PUT, duplicate-click protection, success confirmation, enrolment count after checkout, zero-availability disabling and horizontal-overflow checks at all three viewports. No unexpected browser console errors were observed.

Not verified: MongoDB Atlas connection or writes, Render deployment, GitHub Pages publication, GitHub commits/pushes. No public deployment URL exists yet.

The browser tool for this session was disconnected, so Playwright Chromium was installed temporarily and used instead. The temporary verification scripts are outside the submission folders.

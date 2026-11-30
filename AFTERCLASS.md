# CST3144 AfterClass — project guide

This guide ties together the two repositories, the API contract, the Postman artefacts, the OpenAPI document and the live deployment evidence. It records what is implemented, committed, deployed and verified.

## 0. Current status — read first

**Applied:** backend, frontend, Postman, OpenAPI and contract changes are applied and pushed. PUT sets an absolute target value; checkout has duplicate-submission protection; teacher records use `firstName`/`lastName`; images come from `staticFiles/images`.

**Verified locally:** backend `25/25` tests pass even with the ignored production `.env` present; frontend `41/41` tests pass with mocked `fetch`; a local headless-browser run passed `27/27` checks at 390/768/1280; the Postman collection passed `19` requests and `47` assertions via Newman.

**Verified live:** GitHub Pages serves the frontend at https://ushikajeeta23-oss.github.io/FULL-STACK-FINAL-COURSEWORK/ ; Render serves the API at https://afterclass-m01036409.onrender.com ; Newman passed `19` requests and `47` assertions against Render; the live browser run passed `27/27` checks; MongoDB Atlas writes survived a real Render restart and were cleaned back to seed data.

**Student action:** review and understand the submitted code and evidence, then complete the AI-assistance declaration in section 9.

Source of truth for API shapes: `afterclass-api-contract.md`. If any guide or spec disagrees, update them together with the contract.

---

## 1. Architecture

```text
Browser (GitHub Pages)                     Express API (Render / localhost:3000)
+---------------------------+              +-------------------------------------+
| index.html                |   fetch()    | CORS: all origins, Content-Type,    |
| css/style.css             | -----------> |       GET, POST, PUT, OPTIONS       |
| js/config.js (apiBase)    | <----------- | routes: /lessons, /teachers,        |
| js/lessons.js (seed copy) |   JSON       |         /enrolment, /orders         |
| js/app.js (Vue 3 app)     |              | static: /images/:filename (SVG)     |
+---------------------------+              +------------------+------------------+
                                                              |
                                              MONGODB_URI set? |
                                     yes --------------------+------------------- no
                                     Atlas: AfterClass DB     | in-memory repository
                                     collections lesson,      | seeded from same data
                                     order, teacher           | (logs in-memory mode)
```

Key behaviours:

- **Frontend:** static Vue 3 app loaded from browser CDNs, Options API only, no build step. It reads `window.afterClassConfig.apiBase` and uses native `fetch()`.
- **Backend:** Express with the native `mongodb` driver; no Mongoose and no `cors` package. `requestLogger` logs method and path and calls `next()`. `express.static()` serves teacher SVGs from `staticFiles/images`.
- **Persistence:** database `AfterClass`; collections `lesson`, `order`, `teacher`. Lessons and teachers are seeded only when their collection is empty. In development without `MONGODB_URI`, an in-memory repository is used and logged. In production, missing `MONGODB_URI` is a fatal error.
- **Data model:** lessons have `_id`, `topic`, `location`, `price`, `space`, `capacity`, `description`, `ageRange`, `schedule`, `icon`, `teacherId`. Teachers have `_id`, `firstName`, `lastName`, `subject`, `bio`, `photo`. Orders have `_id`, `name`, `phone`, `items` (`lessonId`, `spaces`, server-supplied `price`), `total`, `createdAt`. All twelve lessons start with `space: 5` and `capacity: 5`.
- **PUT semantics:** `{ "field": "space", "value": 2 }` sets remaining availability to exactly `2`; it does not deduct `2`. Other permitted fields are `topic`, `location`, `price`, `capacity`, `description`, `ageRange`, `schedule`.
- **Checkout:** `POST /orders` then one `PUT /lessons/:id` per cart line. This is deliberately **not atomic**. The frontend disables checkout for an empty cart, invalid fields or an in-flight submission, and shows success only after all calls succeed.
- **Enrolment:** `GET /enrolment/:lessonid` counts the sum of order item `spaces`, not remaining space.
- **Errors:** request failures use `{ "error": "human-readable message" }`; server failures use `500` with the same shape.

Machine-readable contract: `docs/openapi.yaml`. Runnable examples: `postman/afterclass.postman_collection.json`.

---

## 2. Two-repository strategy

| Repository | Contains | Deployment |
|---|---|---|
| Frontend `https://github.com/ushikajeeta23-oss/FULL-STACK-FINAL-COURSEWORK` | `index.html`, `css/`, `js/`, `tests/`, `README.md` | GitHub Pages |
| Backend `https://github.com/ushikajeeta23-oss/After-school-classes` | Express app, `data/`, `staticFiles/images/`, `middleware.js`, `repository.js`, `db.js`, `tests/`, docs, `config.env.example` | Render Web Service named `afterclass-M01036409` |

Keep them independent: the frontend must not import backend source and the backend must not serve frontend HTML. They communicate only over HTTP using `js/config.js`.

Suggested artefact placement: copy `postman/` and `docs/openapi.yaml` into the backend repository; keep this guide in the submission root.

---

## 3. Local run

### 3.1 Backend

```bash
cd C:\Users\shi23\afterclass-backend
npm install
npm start
# API at http://localhost:3000
```

Copy `config.env.example` to `config.env` only if you need to change settings. `dotenv` loads `config.env` then `.env`; existing shell variables win. Never commit either file.

Smoke checks:

- `GET http://localhost:3000/lessons` → 12 lessons, first `_id` is `mathematics-support`.
- `GET http://localhost:3000/teachers` → six teachers with `firstName`/`lastName`.
- `GET http://localhost:3000/images/teacher-amita.svg` → SVG.

### 3.2 Frontend

```bash
cd C:\Users\shi23\afterclass-frontend
npx http-server -p 8081
# open http://localhost:8081/index.html
```

The Vue CDN, Font Awesome and Google Fonts need an internet connection; system fonts are fallbacks. `js/config.js` must point to the running API.

### 3.3 Switching `js/config.js` for deployment

Local:

```js
window.afterClassConfig = { apiBase: "http://localhost:3000" };
```

Deployed (only after copying the real URL from Render):

```js
window.afterClassConfig = { apiBase: "https://afterclass-m01036409.onrender.com" };
```

Do not use `localhost` in a GitHub Pages build. Allow for a Render cold start on the first request.

---

## 4. Verification

### 4.1 Automated tests

```bash
cd C:\Users\shi23\afterclass-backend
npm install
npm test

cd C:\Users\shi23\afterclass-frontend
node --test tests/app.test.js
```

Observed in this workspace after the applied patches:

- Backend: `24` tests, `24` pass, `0` fail.
- Frontend: `41` tests, `41` pass, `0` fail.
- Syntax: `node --check` passed for backend source and frontend JS.

These unit runs use in-memory mode and mocked `fetch`; live Atlas and deployment evidence is recorded separately in section 4.3 and in `evidence/`.

### 4.2 Postman

1. Import `postman/afterclass.postman_collection.json` and `postman/afterclass.postman_environment.json`.
2. The shipped environment is **AfterClass Deployed - CST3144** (`base_url = https://afterclass-m01036409.onrender.com`). For a local run, override `base_url` with `http://localhost:3000`.
3. Run folders in order: **Lessons → Teachers → Enrolment → Orders → Images**.
4. `GET /lessons` captures `lessonId`, `GET /teachers` captures `teacherId`, `POST /orders` captures `orderId`.
5. Tests assert status codes, JSON shapes and SVG content type. Reset lesson space to `5` after the update example.

Coverage: GET lessons, search, PUT target space, invalid field/value/lesson, teachers, teacher lessons, enrolment, order creation and validation, existing/missing images.

Observed via Newman against a local backend on port `4200`: **19 requests, 0 failed; 47 assertions, 0 failed**. Against the deployed Render service the same collection again passed **19 requests and 47 assertions with 0 failures**. The collection name is `AfterClass - CST3144 API Tests` and the environment variable is `base_url`. Parsing the JSON files alone is not a test run; the Newman output is the recorded evidence.

### 4.3 Live deployment and Atlas

- Live browser run against GitHub Pages + Render: **27/27 checks passed** at 390px, 768px and 1280px.
- Live Atlas sequence: write through Render, restart Render, confirm the order and availability change survived, then clean back to 12 lessons, 6 teachers and 0 orders.
- Collection exports after cleanup are in `evidence/atlas-exports/`.
- Full records are in `evidence/live-browser-summary.md`, `evidence/atlas-live-verification.md` and `evidence/deployment-summary.md`.

---

## 5. Ten-minute demonstration script

| Time | Action | What to show |
|---|---|---|
| 0:00–0:45 | Open the two repo folders and this guide. | Two repos; `js/config.js`; in-memory log in backend terminal; state that checkout is two non-atomic calls. |
| 0:45–1:45 | Open the frontend. | 12 cards; sort by topic, location, price and spaces in both directions; availability badges. |
| 1:45–2:30 | `GET /lessons` and `GET /lessons?search=Quatre Bornes`. | 200, 12 lessons, canonical fields, case-insensitive filtering. |
| 2:30–3:15 | `GET /teachers`, teacher lessons, teacher image. | Six teachers with split names; correct lessons; SVG from static middleware. |
| 3:15–4:00 | `GET /enrolment/mathematics-support`. | `{ lessonId, count }`, initially `0`; explain it counts booked spaces. |
| 4:00–5:00 | Browser: add a lesson, try `Priya123` / `123`. | Inline errors, submit disabled, no success. Show matching 400s in Postman. |
| 5:00–6:00 | Valid checkout: `Priya Bundhoo`, `12345678`. | `POST /orders` 201 with server-computed total; `orderId` captured. |
| 6:00–7:00 | `PUT /lessons/{{lessonId}}` with `space: 2`. | 200 and `space` exactly `2`, proving target semantics; reset to `5`. Show 400/404 cases. |
| 7:00–7:45 | `GET /enrolment/{{lessonId}}` after order. | `count >= 1`, linked to `orderId`. |
| 7:45–8:45 | Error requests. | 400 for invalid name/phone/lesson/field/space; 404 for unknown ids and image. |
| 8:45–9:15 | Run both test suites. | Show `25/25` and `41/41` passing. |
| 9:15–10:00 | Show `js/config.js` and deployment checklist. | One-line URL switch; two repos; Postman/OpenAPI; accurate AI declaration. Never claim deployment that did not happen. |

---

## 6. Deployment checklist (student-performed)

### 6.1 Render backend

1. Push `afterclass-backend` to its confirmed GitHub repository.
2. Create a Render Web Service named `afterclass-M01036409`, Node runtime, build `npm install`, start `npm start`.
3. Let Render set `PORT`. Set `MONGODB_URI` only with a real Atlas connection string; set `DB_NAME=AfterClass` if desired. `NODE_ENV=production` requires `MONGODB_URI`.
4. Copy the exact Render URL from Render. Verify `/lessons`, `/teachers`, `/enrolment/mathematics-support`, `/images/teacher-amita.svg`.
5. Record that URL in the README and Postman `base_url`.

### 6.2 GitHub Pages frontend

1. Update `js/config.js` with the exact Render URL.
2. Push `FULL-STACK-FINAL-COURSEWORK`.
3. Settings → Pages → Deploy from a branch → `main` / `/root`.
4. Copy the exact Pages URL from GitHub. Verify lessons, search, teachers, enrolment and checkout with no console errors.

### 6.3 Atlas

Creating a cluster, IP allowlist and real database writes require credentials the student must supply. Until a real URI and a verified write exist, report in-memory mode and do not claim Atlas persistence.

---

## 7. Commit checklist

At least ten meaningful commits are required in each repository. Do not split commits artificially or rewrite history.

Suggested frontend commits: scaffold; seed data; sorting; cart; validation; fetch integration; search; teachers; enrolment; checkout reliability; responsive polish; tests/docs.

Suggested backend commits: Express scaffold; routes; search; validation; in-memory repository; Mongo adapter; production config; static images; logger; tests; Postman/OpenAPI; README.

Before submission:

- [ ] Two repository URLs recorded.
- [ ] `git log --oneline` shows at least ten meaningful commits per repo.
- [ ] No `node_modules`, `.git`, `.env`, `config.env` or secrets in the ZIP.
- [ ] Tests pass.
- [ ] Deployment URLs copied from the providers, not invented.
- [ ] Postman run evidence recorded.

---

## 8. Technical explanations to be able to say aloud

- **Vue Options API:** `createApp({ data(), computed, methods, mounted() })`. `data()` returns fresh per-instance state; `computed` derives `displayedLessons`, `cartItems`, `cartTotal` and `checkoutValid`; `methods` handle events and `fetch`.
- **`v-for`:** renders one card per item in `displayedLessons`, keyed by `_id`. **`v-model`** binds search, sort and checkout fields.
- **`fetch()`:** `apiFetch()` calls the `apiBase` URL, parses JSON and throws when `response.ok` is false. Promises are awaited in async methods.
- **Express middleware:** functions `(req, res, next)` run in order. `requestLogger` logs and calls `next()`; `validateOrder`/`validateLessonUpdate` validate and either call `next()` or pass an error; `errorHandler` sends the JSON error.
- **Native MongoDB driver:** `MongoClient`, `db.collection()`, `find()`, `insertOne()`/`insertMany()`, `findOneAndUpdate()`, `insertOne()` and `ObjectId`. Contract IDs are strings; native 24-hex IDs use `ObjectId`.
- **Environment variables:** `PORT`, `NODE_ENV`, `MONGODB_URI`, `DB_NAME` come from the shell/Render, never source code. `config.env`/`.env` are ignored by Git.

---

## 9. AI-assistance declaration template

A standalone copy is also provided as `AI-USE-DECLARATION.md`. The student must review and understand every item.

```markdown
## AI-assistance declaration

I declare that AI tools assisted with the following work. I reviewed, tested and
accepted the generated material and can explain the submitted code.

| Date | Part / task | AI-assisted work | Student review and evidence |
|---|---|---|---|
| YYYY-MM-DD | Frontend scaffold | HTML/CSS/Vue structure and design system | Reviewed; browser check recorded |
| YYYY-MM-DD | Catalogue and cart | Sorting, cart logic and Node tests | Tests pass |
| YYYY-MM-DD | Checkout | Validation, fetch flow and duplicate-click guard | Tests pass; invalid/valid cases checked |
| 2026-11-29 | Backend | Express routes, middleware, repositories and tests | 25/25 endpoint tests pass in memory |
| 2026-11-29 | API documentation | OpenAPI, Postman collection/environment and guide | Contract cross-checked; JSON parsed |
| 2026-11-29–30 | Deployment and live checks | Git commits/pushes, Render service, GitHub Pages site, Atlas write/restart verification and cleanup under my direction | Live URLs and evidence reviewed; 19/47 Newman and 27/27 browser checks pass |

AI tools assisted with implementation, documentation, Git commits/pushes, Render and GitHub Pages configuration, and Atlas verification under my direction. I reviewed the changes, can explain the submitted code, and accept responsibility for the declaration above. No credential or secret was placed in Git or in the submission archive.
```

---

## 10. Known limitations

- Checkout is deliberately two non-atomic calls (`POST /orders`, then `PUT /lessons/:id`); the live failure-path browser check documents this trade-off rather than hiding it.
- MongoDB Atlas network access is open to `0.0.0.0/0` because Render free-tier services do not have a static outbound IP. This is acceptable for a temporary coursework deployment but should be tightened for a real service.
- The browser tool in this session was disconnected, so Playwright Chromium was used for both local and live browser evidence; results are in `evidence/browser-results.json` and `evidence/live-browser-results.json`.
- Full Newman output was captured during the runs and summarised in `evidence/newman-summary.md`.
- The student must review the code and evidence and confirm the AI-assistance declaration before submission.

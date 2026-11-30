# CST3144 AfterClass submission (FINAL)

Student number: **M01036409**

This archive is the final submission for the AfterClass full-stack coursework. It contains the pushed Vue 3 frontend, Express/native-MongoDB backend, Postman artefacts, OpenAPI contract, verification evidence and Atlas exports.

## Established URLs

| Item | URL / value |
|---|---|
| Frontend repository | https://github.com/ushikajeeta23-oss/FULL-STACK-FINAL-COURSEWORK |
| Backend repository | https://github.com/ushikajeeta23-oss/After-school-classes |
| Deployed frontend (GitHub Pages) | https://ushikajeeta23-oss.github.io/FULL-STACK-FINAL-COURSEWORK/ |
| Deployed backend (Render) | https://afterclass-m01036409.onrender.com |
| Backend health check | https://afterclass-m01036409.onrender.com/lessons |
| Render service | `afterclass-M01036409` (`srv-dc66heec6qcc73b8olpg`) |
| MongoDB Atlas | database `AfterClass`; collections `lesson`, `order`, `teacher` |

All URLs above were copied from the providers. No URL was invented.

## Git state

- Frontend: **16+ new commits** pushed to `main` on `FULL-STACK-FINAL-COURSEWORK` (requirement: at least 10).
- Backend: **20+ new commits** pushed to `main` on `After-school-classes` (requirement: at least 10).
- Both clones were clean and in sync with `origin/main` after the final push.
- Existing history was preserved: no squash, reset, force-push or history rewrite was performed.

## Archive contents

```text
README.md                       Required links for the Vue app and Express API
frontend/                       Vue 3 CDN Options API static app and tests
backend/                        Express + native MongoDB driver API and tests
postman/                        Runnable collection and environment (base_url)
docs/openapi.yaml               OpenAPI 3 contract
evidence/                       Local, live and deployment verification records
evidence/atlas-exports/         Final Atlas collection exports (12/0/6 documents)
evidence/render-logs.md         Render logger output and explanation
afterclass-api-contract.md      Shared source of truth for API shapes
AFTERCLASS.md                   Full guide, demo script and verification narrative
AI-USE-DECLARATION.md           Standalone GenAI use record and acknowledgement
SUBMISSION.md                   This file
```

Excluded: `node_modules`, `.git`, `.env`, `config.env`, temporary probe files and all credentials.

## Verification

| Check | Result |
|---|---|
| Backend tests | 25/25 passed, including isolation from the production `.env` |
| Frontend tests | 41/41 passed |
| Postman Newman run, local | 19 requests, 47 assertions, 0 failed |
| Postman Newman run, deployed | 19 requests, 47 assertions, 0 failed |
| Headless browser checks, local | 27/27 at 390px, 768px and 1280px |
| Headless browser checks, live | 27/27 at 390px, 768px and 1280px |
| Atlas persistence | Live write survived a real Render restart; cleanup restored seed state |
| Final Atlas state | 12 lessons, 6 teachers, 0 orders |
| OpenAPI validation | Valid OpenAPI 3.0.3 |
| Postman JSON parse | Passed |

Evidence details are in `evidence/verification-summary.md`, `evidence/browser-results.json`, `evidence/live-browser-results.json`, `evidence/newman-summary.md`, `evidence/live-browser-summary.md`, `evidence/atlas-live-verification.md`, `evidence/deployment-summary.md` and `evidence/atlas-exports/`.

## Design notes

- `PUT /lessons/:id` sets the supplied target value. `{ "field": "space", "value": 2 }` means remaining availability becomes exactly `2`, not `current - 2`. The same route accepts every editable lesson attribute: `topic`, `location`, `price`, `space`, `capacity`, `description`, `ageRange`, `schedule`, `icon` and `teacherId`.
- Checkout is `POST /orders` followed by one `PUT /lessons/:id` per cart line. The calls are deliberately non-atomic; the live browser test documents the failure path.
- `NODE_ENV=production` without `MONGODB_URI` fails fast with `MISSING_MONGODB_URI_IN_PRODUCTION`. There is no silent in-memory fallback in production.
- The Atlas connection string is supplied only through Render environment variables and an ignored local `.env`. It is not in Git or this archive.
- Atlas network access is open to `0.0.0.0/0` because Render free-tier services have no static outbound IP; this is noted as a coursework-only limitation.

## Academic integrity

The AI-assistance declaration is completed in `AI-USE-DECLARATION.md` and summarised in `AFTERCLASS.md` section 9. The student must review the code and evidence and be able to explain every submitted part before final submission.

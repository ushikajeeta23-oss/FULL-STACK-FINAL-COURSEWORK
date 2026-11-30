# Postman / Newman evidence

## Local run

Command executed from `C:\Users\shi23\AppData\Local\Temp\opencode\afterclass-verify`:

```text
node newman-check.js
```

The wrapper started `C:\Users\shi23\afterclass-backend\server.js` with `PORT=4200`, `NODE_ENV=development` and no `MONGODB_URI`, then ran the collection with `--env-var base_url=http://localhost:4200`.

Result: **exit code 0**, **1 iteration**, **19 requests**, **0 failed**, **19 test scripts**, **47 assertions**, **0 failed**. This run used in-memory storage and is not evidence of Atlas persistence or deployment.

## Deployed run

Command executed from the same verification folder:

```text
node newman-live.js
```

The wrapper ran the same collection and environment against the exact Render URL copied from Render:

```text
newman run C:\Users\shi23\postman\afterclass.postman_collection.json
  -e C:\Users\shi23\postman\afterclass.postman_environment.json
  --env-var base_url=https://afterclass-m01036409.onrender.com
  --reporters cli
```

Result: **exit code 0**, **1 iteration**, **19 requests**, **0 failed**, **47 assertions**, **0 failed**. The deployed collection name is `AfterClass - CST3144 API Tests`; the deployed environment is `AfterClass Deployed - CST3144`; the variable is `base_url`.

Requests covered against the live API:

- `GET /lessons` with contract-shape assertions and `lessonId` capture.
- `GET /lessons?search=Quatre Bornes` with case-insensitive match assertions.
- `PUT /lessons/:id` target-space update and reset, plus 400 invalid field, 400 above capacity and 404 unknown lesson cases.
- `GET /teachers` with `firstName`/`lastName` assertions and `teacherId` capture.
- `GET /teachers/:id/lessons` success and 404.
- `GET /enrolment/:lessonid` success and 404.
- `POST /orders` success with `orderId` capture, plus 400 invalid name, 400 invalid phone and 400 unknown lesson.
- `GET /enrolment/:lessonid` after checkout, checking the created order contributed to the count.
- `GET /images/teacher-amita.svg` with SVG content-type and markup assertions, plus 404 for a missing image.

The live run created one disposable order named `Priya Bundhoo`; it was removed afterwards, lesson availability was restored, and a final Atlas check reported 12 lessons, 6 teachers and 0 orders.

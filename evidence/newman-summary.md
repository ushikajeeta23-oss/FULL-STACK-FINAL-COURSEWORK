# Postman / Newman evidence

Command executed from `C:\Users\shi23\AppData\Local\Temp\opencode\afterclass-verify`:

```text
node newman-check.js
```

The wrapper started `C:\Users\shi23\afterclass-backend\server.js` with `PORT=4200`, `NODE_ENV=development` and no `MONGODB_URI`, then ran:

```text
newman run C:\Users\shi23\postman\afterclass.postman_collection.json
  -e C:\Users\shi23\postman\afterclass.postman_environment.json
  --env-var base_url=http://localhost:4200
  --reporters cli
```

Result: **exit code 0**, **1 iteration**, **19 requests**, **0 failed**, **19 test scripts**, **47 assertions**, **0 failed**. Total run duration was 1675 ms; average response time was 3 ms.

Collection: `AfterClass - CST3144 API Tests`. Environment: `AfterClass Local - CST3144`. Variable used: `base_url`.

Requests covered:

- `GET /lessons` with contract-shape assertions and `lessonId` capture.
- `GET /lessons?search=Quatre Bornes` with case-insensitive match assertions.
- `PUT /lessons/:id` target-space update and reset, plus 400 invalid field, 400 above capacity and 404 unknown lesson cases.
- `GET /teachers` with `firstName`/`lastName` assertions and `teacherId` capture.
- `GET /teachers/:id/lessons` success and 404.
- `GET /enrolment/:lessonid` success and 404.
- `POST /orders` success with `orderId` capture, plus 400 invalid name, 400 invalid phone and 400 unknown lesson.
- `GET /enrolment/:lessonid` after checkout, checking the created order contributed to the count.
- `GET /images/teacher-amita.svg` with SVG content-type and markup assertions, plus 404 for a missing image.

This was a local in-memory run. It is not evidence of Atlas persistence or a deployed endpoint.

# Render server log evidence

Source: Render CLI logs for service `srv-dc66heec6qcc73b8olpg` (`afterclass-M01036409`), retrieved with:

```text
render logs --resources srv-dc66heec6qcc73b8olpg --limit 120 --output json
```

Sanitised excerpt (only method/path lines from the application logger are shown; no environment values or request bodies are included):

```text
2026-11-30T03:06:11.699Z  [AfterClass] GET /lessons
2026-11-30T03:06:11.927Z  [AfterClass] GET /enrolment/science-discovery
2026-11-30T03:06:11.929Z  [AfterClass] GET /enrolment/english-language-workshop
2026-11-30T03:06:11.935Z  [AfterClass] GET /enrolment/mathematics-support
2026-11-30T03:06:11.936Z  [AfterClass] GET /enrolment/french-language-workshop
2026-11-30T03:06:11.937Z  [AfterClass] GET /enrolment/creative-arts-studio
2026-11-30T03:06:11.939Z  [AfterClass] GET /enrolment/coding-and-digital-skills
2026-11-30T03:06:11.944Z  [AfterClass] GET /enrolment/hindustani-vocal-music
2026-11-30T03:06:11.946Z  [AfterClass] GET /enrolment/classical-dance
2026-11-30T03:06:11.948Z  [AfterClass] GET /enrolment/beginner-sanskrit
2026-11-30T03:06:11.951Z  [AfterClass] GET /enrolment/robotics-club
2026-11-30T03:06:11.956Z  [AfterClass] GET /enrolment/homework-and-study-skills
2026-11-30T03:06:11.959Z  [AfterClass] GET /enrolment/public-speaking
2026-11-30T03:06:14.239Z  [AfterClass] GET /lessons
```

## Explanation

`middleware.js` defines `requestLogger(req, res, next)` as:

```js
console.log(`[AfterClass] ${req.method} ${req.path}`);
```

`server.js` mounts it before the routes, so every incoming request writes one line to the Render console.

- `GET /lessons` is the health-check and catalogue route. Render calls it repeatedly, which is why it appears every few seconds.
- The cluster of `GET /enrolment/<lessonid>` lines came from the live browser run loading the lesson catalogue: the frontend requests the purchased-place count for each visible lesson card.
- The timestamps are Render's UTC timestamps. The `instance` label identifies the running service instance, not user data.

This log demonstrates that the logger middleware outputs requests to the deployed server console and that the output can be inspected on Render. It contains no secrets, request bodies or personal data.

# Frontend integration notes

## Single configuration point

`js/config.js` is the only file that changes between local development and deployment:

```js
// local
window.afterClassConfig = { apiBase: "http://localhost:3000" };

// deployed value copied from Render
window.afterClassConfig = { apiBase: "https://afterclass-m01036409.onrender.com" };
```

The published build uses the deployed value above. Do not guess the URL and do not leave `localhost` in a GitHub Pages build. The live site is https://ushikajeeta23-oss.github.io/FULL-STACK-FINAL-COURSEWORK/ .

## Request map

| UI action | Request |
|---|---|
| Mount / clear search | `GET /lessons` |
| Search button / Enter | `GET /lessons?search=<encoded query>` |
| Teachers navigation | `GET /teachers` |
| Teacher "View lessons" | `GET /teachers/:id/lessons` |
| Lesson card / teacher card render | `GET /enrolment/:lessonid` |
| Confirm booking | `POST /orders`, then `PUT /lessons/:id` once per cart line |

`apiFetch()` centralises JSON parsing and converts non-2xx responses into `Error` objects. Error text comes from the API's `{ "error": "..." }` body when present.

## PUT target semantics

For each cart line the frontend sends the **new remaining availability**:

```json
{ "field": "space", "value": 3 }
```

If a user reserved two places from five, the target is `3`. The backend does not deduct `2` from the current value. This was verified in both Node tests and the browser run by intercepting the PUT body.

## Why checkout is disabled

`checkoutValid` is a computed property combining three conditions: a non-empty cart, a valid name and phone, and no submission in flight. The submit button binds to `:disabled="!checkoutValid"`, and `submitCheckout()` repeats the same checks before doing any work. This protects against keyboard submission and duplicate clicks.

## Failure behaviour

- Failed lesson load: local seed remains visible and a dismissible error banner appears.
- Failed search or teacher load: current data remains visible with an error banner.
- Failed enrolment fetch: the count falls back to `0` for that lesson.
- Failed order POST or lesson PUT: an error message is shown, no success message is shown, and the cart is retained so the user can retry.

## Responsive checks

Verified with headless Chromium at 390x844, 768x1024 and 1280x900. Each viewport was checked for 12 rendered lessons, working search and sort, and no horizontal overflow (`document.documentElement.scrollWidth <= window.innerWidth + 1`).

## Tech stack constraints

Vue 3 is loaded from a CDN using the global build and Options API. No framework CLI, TypeScript, SCSS or bundler is used. Styling is plain CSS3; network calls use native `fetch()`.

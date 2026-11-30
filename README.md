# AfterClass — Frontend

AfterClass is a fictional after-school lesson booking service for families in Mauritius, built for CST3144 Full Stack Development at Middlesex University Mauritius.

This repository contains the **frontend only**. It uses Vue 3 through the browser CDN with the Options API, custom CSS3, HTML5 and native `fetch()`. There is no build step.

## Run locally

1. Start the backend from the separate `After-school-classes` repository (`npm install`, `npm start`).
2. Serve this folder over HTTP, for example:

```bash
npx http-server -p 8081
# open http://localhost:8081/index.html
```

3. Keep `js/config.js` pointing at the local API while developing.

## Files

| File | Purpose |
|---|---|
| `index.html` | Semantic HTML5 shell and Vue templates. |
| `css/style.css` | Custom CSS design system, cards, controls and responsive layout. |
| `js/config.js` | `window.afterClassConfig = { apiBase: "..." }` — the only deployment-specific setting. |
| `js/lessons.js` | Local fallback seed with the same 12 lesson IDs and canonical fields as the API. |
| `js/app.js` | Vue 3 Options API app: `data()`, `computed`, `methods`, `mounted()`. |
| `tests/app.test.js` | Node test suite using a stubbed Vue and mocked `global.fetch`. |

## API integration

On mount the app calls `GET /lessons` and replaces the local seed with the API response. If the request fails, a dismissible banner appears and the local seed stays visible.

Implemented features:

- Lesson loading, search (`GET /lessons?search=<query>`) and clear search.
- Sorting by topic, location, price and available places, ascending or descending, without mutating the source array.
- Availability badges for open, limited and full lessons.
- Teachers loaded from `GET /teachers`; a teacher's lessons from `GET /teachers/:id/lessons`.
- Teacher names rendered from `firstName` and `lastName`; photos requested from the backend's `/images/:filename` static route using `apiBase`.
- Enrolment counts from `GET /enrolment/:lessonid`, distinct from remaining spaces.
- Add to cart, remove one place, grouped cart lines and estimated total.
- Checkout validation: alphabetic names with single spaces and 7–8 digit phone numbers.
- Checkout posts `{ name, phone, items: [{ lessonId, spaces }] }` to `POST /orders`, then sends one `PUT /lessons/:id` per cart line with `{ field: "space", value: <new remaining spaces> }`. `value` is an absolute target, not a deduction.
- Checkout is disabled when the cart is empty, a field is invalid, or a submission is in flight; duplicate clicks cannot create a second order.
- Success appears only after both steps succeed; a failed POST or PUT produces an error message and no success confirmation.

The two checkout calls are deliberately **not atomic**. This is a documented coursework simplification.

## Deployment

The published GitHub Pages site is https://ushikajeeta23-oss.github.io/FULL-STACK-FINAL-COURSEWORK/ . It is backed by the exact Render URL copied from Render in `js/config.js`:

```js
window.afterClassConfig = {
    apiBase: "https://afterclass-m01036409.onrender.com"
};
```

Do not commit `localhost` into a deployed build, and do not invent a URL. GitHub Pages serves static files only; it cannot proxy the API.

## Tests

```bash
cd afterclass-frontend
node --test tests/app.test.js
```

Observed after the latest patches: **41 tests passed, 0 failed**. A local headless-browser integration run passed **27 checks** at 390px, 768px and 1280px. The same **27 checks** also passed against the live GitHub Pages site and Render API, and the deployed run used the real `js/config.js` without a local override. Coverage includes lesson loading, sorting, search, teacher selection and photos, enrolment, cart, removal, checkout, invalid details, network failure, failed PUT, duplicate clicks, confirmation, zero availability and horizontal-overflow checks. Full records are in `evidence/live-browser-summary.md` and `evidence/live-browser-results.json`.

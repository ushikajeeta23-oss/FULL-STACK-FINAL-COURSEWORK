# Live browser verification

Command executed from `C:\Users\shi23\AppData\Local\Temp\opencode\afterclass-verify`:

```text
node live-browser-check.js
```

The script drove headless Chromium against the published site and the deployed API, without starting local servers or overriding `js/config.js`:

- Frontend: https://ushikajeeta23-oss.github.io/FULL-STACK-FINAL-COURSEWORK/index.html
- API: https://afterclass-m01036409.onrender.com

Result: **27 checks passed, 0 failed**, at **390x844**, **768x1024** and **1280x900**. No unexpected browser console errors were observed.

Coverage included:

- 12 lesson cards rendered from live `GET /lessons` at every viewport.
- No horizontal overflow at any viewport.
- Search for `Quatre Bornes` returning two lessons and clear restoring 12.
- Price sorting ascending then descending.
- Six teacher cards, live backend SVG photo loading, and two lessons for Amita Ramful.
- Cart add/removal, multiple lesson lines, checkout disabled for empty or invalid details.
- Aborted `POST /orders` producing an error without success.
- Intercepted failed `PUT /lessons/:id` after a successful order, confirming the non-atomic flow does not show false success.
- Duplicate-click protection: one order only for two rapid clicks.
- Successful checkout confirmation and increased enrolment count.
- A lesson set to zero remaining spaces becoming disabled as `Fully booked`, then restored to five.

Live checkout created disposable orders named `Priya Bundhoo`. Cleanup removed all four, restored the affected lessons, and verified the final Atlas state as 12 lessons, 6 teachers and 0 orders. The raw results are in `live-browser-results.json`.

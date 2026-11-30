# Record and Acknowledgement of GenAI Use

Student number: **M01036409**
Module: **CST3144 Full Stack Development**
Coursework: **AfterClass — after-school lesson booking application**

I declare that generative AI tools assisted with the work below. I reviewed, tested and accepted the generated material, and I can explain the submitted code and evidence.

| Date | Task / component | GenAI-assisted work | Student review, testing and acknowledgement |
|---|---|---|---|
| 2026-11-29 | Frontend scaffold and design | HTML5 structure, custom CSS3 design system, Vue 3 CDN Options API layout | Reviewed all files; 41/41 frontend tests and 27/27 browser checks passed |
| 2026-11-29 | Catalogue, sorting and cart | `v-for` lesson rendering, sorting by topic/location/price/spaces in both directions, cart add/remove logic | Reviewed logic; unit tests cover every sort field and direction, add, remove and zero-space disabling |
| 2026-11-29 | Checkout | JavaScript name/phone validation, `fetch()` POST/PUT flow and duplicate-click guard | Reviewed validation and failure paths; live browser checks cover invalid details, network failure, failed PUT and duplicate clicks |
| 2026-11-29 | Backend API | Express routes, manual CORS, logger middleware, static image middleware, validation and repositories | Reviewed code; 25/25 backend tests pass, including production fail-fast and `.env` isolation |
| 2026-11-29 | MongoDB Atlas | Native Node.js driver connection, database `AfterClass`, seed collections `lesson`, `order`, `teacher` | Reviewed schema and exports; live write survived a real Render restart and was cleaned back to seed data |
| 2026-11-29–30 | API documentation and Postman | OpenAPI 3 document, shared API contract, Postman collection and environment | Cross-checked contract, JSON parsed, OpenAPI validated; Newman passed 19 requests/47 assertions locally and live |
| 2026-11-29–30 | Deployment and verification | Git commits/pushes, Render service, GitHub Pages publication, Atlas verification, evidence records | Reviewed live URLs and evidence; student number appears in the Render URL; no credentials were committed |

## Acknowledgements

- AI tools were used under my direction for implementation, documentation, testing scripts, Git operations and deployment configuration.
- I independently reviewed the output, ran the tests, inspected the deployed services and accept responsibility for the final submission.
- No secret, password or MongoDB connection string is stored in Git or in the submission archive. Credentials were supplied only through ignored local configuration and Render environment variables.

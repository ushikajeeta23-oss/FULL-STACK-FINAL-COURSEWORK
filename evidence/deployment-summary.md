# Deployment summary

| Item | Value copied from provider |
|---|---|
| Frontend repository | https://github.com/ushikajeeta23-oss/FULL-STACK-FINAL-COURSEWORK |
| Backend repository | https://github.com/ushikajeeta23-oss/After-school-classes |
| GitHub Pages site | https://ushikajeeta23-oss.github.io/FULL-STACK-FINAL-COURSEWORK/ |
| Render service | `afterclass-M01036409` (`srv-dc66heec6qcc73b8olpg`) |
| Render URL | https://afterclass-m01036409.onrender.com |
| Render health check | https://afterclass-m01036409.onrender.com/lessons |
| Render dashboard | https://dashboard.render.com/web/srv-dc66heec6qcc73b8olpg |
| MongoDB Atlas project | `AfterClass` project containing cluster `AfterClassCluster` (AWS `US_EAST_1`) |
| Database / collections | `AfterClass` / `lesson`, `order`, `teacher` |

All pushes used `main` and preserved existing history. No squash, reset, force-push or history rewrite was performed.

The backend uses `process.env.PORT || 3000`, so it starts on port 3000 locally and on Render's assigned port in production. `NODE_ENV=production` without `MONGODB_URI` fails fast with `MISSING_MONGODB_URI_IN_PRODUCTION`; there is no silent in-memory fallback. The Atlas connection string was supplied only through the ignored local environment file during verification and through Render's environment variable UI for the deployed service. It is not present in Git, this archive or chat.

The final commit on the backend pushed the deployed Render base URL into the Postman collection/environment and documentation. The frontend `js/config.js` points only at the exact Render URL. Both repository READMEs list the actual Pages and Render URLs.

Atlas verification followed this sequence:

1. Clean seed state: 12 lessons, 6 teachers, 0 orders.
2. A real order and a target-space change were written through the deployed Render API.
3. The Render service was restarted with `render restart srv-dc66heec6qcc73b8olpg --confirm`.
4. After the new instance was live, both the order and the changed availability were still present.
5. Disposable records were removed and availability was restored; final exported state is 12 lessons, 6 teachers and 0 orders.

See `atlas-live-verification.md` and `atlas-exports/` for the detailed report and collection exports.

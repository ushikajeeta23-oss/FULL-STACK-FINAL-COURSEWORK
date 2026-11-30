# MongoDB Atlas live verification

- Verified at: 2026-11-30
- Database: `AfterClass`
- Collections: `lesson`, `order`, `teacher`
- Deployed API: https://afterclass-m01036409.onrender.com
- Authentication: native MongoDB driver with credentials read from the ignored local `.env` file only; no credential is stored in Git or this archive.

## Method

1. `node atlas-live-check.js before` verified the clean seed state, then inserted a disposable order and changed one lesson's remaining spaces through the deployed API.
2. `render restart srv-dc66heec6qcc73b8olpg --confirm` was run. The new instance became live and served health checks.
3. `node atlas-live-check.js after` verified the write had survived the restart, then removed the disposable order, restored the lesson and exported all three collections.

## Before restart — 21 checks passed

- 12 lessons and 6 teachers with canonical `topic`/`ageRange` and `firstName`/`lastName` fields.
- All seeded lessons start with five remaining spaces; the order collection starts empty.
- Live `GET /lessons`, search, teachers and teacher-lessons all read Atlas-backed records.
- Image success/404 and invalid lesson/order validation cases passed.
- `POST /orders` inserted a real Atlas order with the correct lesson, space count and server-computed total.
- `PUT /lessons/:id` set remaining spaces to exactly the supplied target value and persisted it in Atlas.
- Enrolment calculation reflected the stored order.
- State saved for the post-restart phase: `orderId=order-1`.

## After restart — 13 checks passed

- PASS Test order persists in Atlas after a Render service restart.
- PASS Updated lesson availability persists in Atlas after restart.
- PASS Enrolment still reflects the persisted order after restart.
- PASS Atlas-backed search still works after restart.
- PASS Invalid lesson ID still returns 404 after restart.
- PASS Disposable test order removed from Atlas.
- PASS Lesson availability restored to its original value.
- PASS Restored availability is persisted in Atlas.
- PASS Enrolment returns to zero after test-order cleanup.
- PASS No disposable verification orders remain.
- PASS Exported Atlas collection `lesson` (12 documents).
- PASS Exported Atlas collection `order` (0 documents).
- PASS Exported Atlas collection `teacher` (6 documents).

## Scope and cleanup

The checks establish that the deployed API reads and writes MongoDB Atlas, and that a committed order plus a space change survive a real service restart. They do not establish atomicity: checkout remains two separate calls by design.

Additional live browser and Newman runs created temporary orders; `cleanup-atlas.js` removed them and restored affected lessons. Final exports in `evidence/atlas-exports/` contain only seed data: 12 lessons, 6 teachers and no orders.

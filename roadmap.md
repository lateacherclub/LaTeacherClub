# Requested changes
- [ ] Add optional topic/grammar tags to resource creation and editing, compact catalogue text and existing search; verify persistence with a test account.
- [x] Clarify The Club with Requests & Questions, Ask or request, examples and answered/fulfilled labels; remove the leftover test post and verify the signed-in board/form on desktop and mobile. Four Club regression tests passed.
- [x] Add member-only Club news and shared requests/replies with owner/admin moderation; verified teacher CRUD, reply persistence, fulfil/reopen, admin news CRUD and Home readback, anonymous redirect, and 697/390/1280 layouts. 41 tests passed; temporary content removed.
- [x] Add classroom projection with large QR, optional view-only Canva embed, fullscreen controls and shared timer; verified signed-in QR/project entry, fullscreen/close, countdown completion/pause/reset and simultaneous QR+timer at 743px, plus 1280px/390px layouts. All 37 tests pass; build OK. Existing resources have no embeddable view-only Canva URL, so external Canva rendering remains unverified.

## Later phases (deferred by the user)
- Small New star and recent-resource filter next; global search deferred.
- Teaching tips deferred; review the existing description field first.

## Completed
- [x] Add Copy link with feedback, Newest/A–Z sorting, and per-account locally saved resources; verified with the signed-in catalogue, clipboard readback, saved/unsaved persistence after reload, search, grid actions, and 535px/390px layouts. All 32 tests pass; build OK.
- [x] Add and verify admin-only cancellation of unaccepted invitations: confirmation/keep, removal after reload, and rejection of the old link checked end-to-end with a disposable invitation; all 27 tests pass.
- [x] Verify resource deletion from the catalogue and My account, including cancellation and keeping external files untouched.
- [x] Verify admin-only teacher access revocation and reauthorisation from My account (live removal and authorisation state; permission regression tests).
- [x] Run regression tests and confirm the platform loads without errors (20 tests passed).
- [x] Simplify the resource catalogue: default list view, remembered grid toggle, secondary action menu, clear search/filters; verified signed-in search, edit dialog, QR rendering, delete cancellation, and desktop/mobile layouts. All 27 regression tests pass.

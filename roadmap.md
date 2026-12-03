# Requested changes
- [x] Add Copy link with feedback, Newest/A–Z sorting, and per-account locally saved resources; verified with the signed-in catalogue, clipboard readback, saved/unsaved persistence after reload, search, grid actions, and 535px/390px layouts. All 32 tests pass; build OK.
- [x] Add and verify admin-only cancellation of unaccepted invitations: confirmation/keep, removal after reload, and rejection of the old link checked end-to-end with a disposable invitation; all 27 tests pass.
- [x] Verify resource deletion from the catalogue and My account, including cancellation and keeping external files untouched.
- [x] Verify admin-only teacher access revocation and reauthorisation from My account (live removal and authorisation state; permission regression tests).
- [x] Run regression tests and confirm the platform loads without errors (20 tests passed).
- [x] Simplify the resource catalogue: default list view, remembered grid toggle, secondary action menu, clear search/filters; verified signed-in search, edit dialog, QR rendering, delete cancellation, and desktop/mobile layouts. All 27 regression tests pass.

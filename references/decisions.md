# Tuning decision log

One entry per decision in #64 (D1–D8), #291 (D9), #256 (D10) and the 2026-11-14 filing rules (D11), then the cross-cutting tripwire that guards no single decision, then the metric definitions the tripwires are computed under, then the dismissals. SKILL.md step 7 runs `telemetry.mjs tripwires` and answers a tripped tripwire here. D1–D8 and the cross-cutting tripwire were decided on 2026-10-08 ("go with recommendations", #64), so their first review date is 2026-12-07, 60 days later; D9 was decided on 2026-10-20 (#291), so its first review date is 2026-12-19; D10 was decided on 2026-10-16 (#256), so its first review date is 2026-12-15.

Each entry's *Review date* is also the `reviewDate` of every row in `references/tripwires.json` whose `decision` names that entry: `D1`–`D10` name a decision, and `all` names the entry of the row's own id under *Cross-cutting tripwires*. `tripwires` reports `reviewOverdue` once that date has passed. Change the two together; `scripts/lib/tripwires.test.mjs` fails when they disagree. When a review is answered, move the date to the answer date + 60 days in both places, or every later wave reports it overdue again.

## Decisions

### D1: the review effort floor stays `high` for both passes

- **Choice:** #11 proposed `medium` for the verify pass and for in-diff explore. Both passes stay at `high`.
- **Decided:** 2026-10-08.
- **Tripwire:** T-floor, from the eval, verify pass only: trips when `verify-medium`'s recall is within 5 points of `verify-high`'s and its cost is at most 70% of high's. It is not in `tripwires.json` yet; #171 adds the row and its evaluator, reading a saved scorecard. The explore floor is not eval-tunable; T-explore-unique governs it.
- **PR:** none. The decision keeps today's setting. U4 (#76) adds the `verify-high` and `verify-medium` eval variants.
- **Review date:** 2026-12-07.

### D2: two Opus passes per PR

- **Choice:** verify and explore, including the step 6 item 2 post-rebase re-gate.
- **Decided:** 2026-10-08.
- **Tripwires:** T-explore-unique and T-escapes (rows in `tripwires.json`), and T-review-latency and T-review-cost (not in it yet; #170 adds them).
- **PR:** the two-pass review lands with the W slices (W2a #79, W2b #80, switched on by W4 #83). None has landed yet.
- **Review date:** 2026-12-07. A tier that has not reached 73 PRs by then gets a decision on the evidence there is.

### D3: scoped re-gate only after a `/review-loop` fix

- **Choice:** step 6 item 2 stays a full review.
- **Decided:** 2026-10-08.
- **Tripwire:** T-scoped.
- **PR:** W4 (#83), not yet landed.
- **Review date:** 2026-12-07. If scoped-then-full pairs have not reached 10, the date forces a decision.

### D4: triage emits `reach` and `decisions`

- **Choice:** the main agent no longer sets them.
- **Decided:** 2026-10-08.
- **Tripwire:** T-reach.
- **PR:** #90 (W3, #81), which also carries them through the ready-wave spec.
- **Review date:** 2026-12-07.

### D5: the `workflow.js` fallback stays single-pass

- **Choice:** only the engine path gets two passes.
- **Decided:** 2026-10-08.
- **Tripwire:** T-fallback.
- **PR:** none. `workflow.js` is unchanged.
- **Review date:** 2026-12-07.

### D6: #17 lands, reworked and split

- **Choice:** wave telemetry is derived from the engine's own artifacts, not remembered.
- **Decided:** 2026-10-08.
- **Tripwire:** T-coverage.
- **PR:** #86 (T1 #67, the append-only wave sidecar that `ingest-wave` and `audit` read), #98, #102, #103, #104, #105, #146 and #159, with the tripwire itself in #163.
- **Review date:** 2026-12-07.

### D7: retry dirs `-b` and `-c` fold into their base run

- **Choice:** `sameRun` folds `-w…`, `-r…`, `-wave…`, `-resume`, `-b`, `-c`, the `ship-dag-` prefix and case.
- **Decided:** 2026-10-08.
- **Tripwire:** the deterministic family check from R1: every engine dir's family agrees with its config `name`. It is not a row in `tripwires.json`, and it is not a test: the unit suite no longer reads the real state dir. PR #85 ran it once by hand on 2026-10-08 (81 of 81 dirs, 0 mismatches). Nothing has re-run it since, so re-run it by hand at the review date.
- **PR:** #85.
- **Review date:** 2026-12-07.

### D8: close #11 and #17

- **Choice:** both are closed with comments linking the replacement issues. Either can be reopened.
- **Decided:** 2026-10-08.
- **Tripwire:** none. The decision is reversible.
- **PR:** none. #11 and #17 are closed.
- **Review date:** 2026-12-07.

### D9: point D's approval rate is watched

- **Choice:** the step 6.5 retrospective stays, and a tripwire reports when its proposals are approved almost wholesale. Over the newest retro records, taken whole until their proposals (refactors plus plan adjustments) reach 100, it trips when the Wilson lower bound of the approval rate is above 0.9. A record with 0 proposals adds nothing. It is not limited to the current tuning version, because retro records carry none.
- **Decided:** 2026-10-20, in the comment on #291.
- **Tripwire:** T-retro-approval.
- **Baseline:** 1130 of 1156 proposals approved (97.8%) over the 196 retro records in the log on 2026-10-20, as a frozen cohort. The 2 records with legacy keys are left out of the baseline and of the window: `sd-20260916-213414` (`approvedAll`) and `sd-20261002-211445` (`refactorsProposed`, `adjustmentsProposed`). The newest 100 proposals read 104 of 104, so it is expected to trip on the first wave after it ships.
- **PR:** none yet; it closes #291.
- **Review date:** 2026-12-19.

### D10: a CONFIRMED `correctness` finding about text only blocks only when flagged `blocking`

- **Choice:** a CONFIRMED `correctness` finding about text only (a comment, docblock or doc) no longer blocks by itself. It blocks only when the reviewer marks it `blocking: true`; otherwise it is a nit. A `correctness` finding about code is unchanged: CONFIRMED still blocks whatever the reviewer's flag. The gate needs a way to tell the two apart, such as a reviewer-set `subject: text|code` field or a separate category, whichever keeps the schema simplest. Until #256 lands, `ALWAYS_BLOCK` in `scripts/review-gate.mjs` still blocks every CONFIRMED `correctness` finding.
- **Decided:** 2026-10-16, in the comment on #256. Evidence: WXYC/Backend-Service#2035, #2260 and #2378 each spent a full fix round on a wrong comment filed as `correctness`.
- **Tripwire:** none. Escapes of text-only findings show up under T-escapes.
- **PR:** none yet; #256 implements it, after #46, #42 and #157.
- **Review date:** 2026-12-15.

### D11: a retrospective files within six rules

- **Choice:** the step 6.5 retrospective follows six filing rules (`references/retrospective-schema.md`, *Filing rules*): a CONFIRMED defect fix is always eligible; a helper or refactor needs two or more copies already in merged code; no test-only ticket that pins one feature's internals (a `respec` of the feature's next leaf instead); at most two filed tickets per pass, and only a defect fix may block a pending leaf; a retro-filed ticket open more than 7 days is scheduled into a wave or closed as not planned, with a comment, checked at each wave's step 6.5; no refactor and feature in the same files at the same time, so a refactor that touches files a pending leaf edits waits for that leaf unless the retrospective says why it goes first. Point D declines, and records as observations, a proposal that breaks rule 2, 3 or 4. Respecs stay uncapped, since they are comments.
- **Decided:** 2026-11-14. Evidence: an analysis of the 65 tickets that one app repo's retrospectives filed since 2026-10-13. The value was in defect fixes (10 of the 42 finished), in shared helpers already duplicated two or more times (one is now used in 58 files) and in the local gate script. Test-only tickets that pin one feature's internals cost more than they returned. A third of the tickets (22 of 65) were still open and unscheduled, and six days from ticket to merge for engine work was judged unacceptable.
- **Tripwire:** none. T-retro-approval (D9) keeps watching the approval rate; a rule-5 close shows in the ticket's own history.
- **PR:** the PR that adds this entry; no script changes, since `retro-pick.mjs` and the telemetry validators hard-code no ticket cap.
- **Review date:** 2027-01-13.

## Cross-cutting tripwires

A tripwire whose `decision` in `tripwires.json` is `all` guards every decision at once, so it has its own entry and review date here.

### T-cost: implement cost per version

- **Guards:** every decision. Per tier, it compares the mean exact implement cost of a tuning version's first 30 merged PRs with the previous version's. It trips when the lower bound of the current mean's bootstrap interval is above 1.5 times the previous mean, and the result is surfaced for review. It never reverts anything by itself.
- **Decided:** 2026-10-08, in #64's tripwire table, with D1–D8.
- **PR:** #163, with the tripwire table.
- **Review date:** 2026-12-07.

## Metric definitions

Each definition lists what is counted, when it was settled, and the PR that implements it. **Changing a definition requires recomputing the tripwire's baseline.** A T-escapes or T-coverage tripwire that trips because the definition changed is answered with **retune**: recompute the baseline, never dismiss it.

### T-escapes

- **Definition:** closed-unmerged PR candidates are dropped. Open or merged PRs, and bug issues (open or closed), count. The headline rate counts any citation, with the `strong`/`strongRate` sub-rate beside it. Only the merged PR's own repo is searched. A candidate's state is frozen when its day settles.
- **Settled:** 2026-10-12, at point A for #74.
- **Implemented:** PR #153 (issue #152).
- **Baseline:** every closed-window ship-dag merge before W4 (tuning version 2), computed under this definition.

### T-coverage

- **Definition:** the share of terminal report rows that `rowCovered` (which is `sameEvent`) covers, per run family, counted only for families after T6 (#73). It reads `audit`'s `terminalRows` and `prRows`. The `cost.implement` presence share is counted inside the same window, per record.
- **Counting rules:** a row that a retry carries over counts once for each report that lists it. A run with no engine dir (`audit` finds no dir under the base dir for it) is skipped and counted under `skipped`, neither tripped nor holding.
- **Settled:** 2026-10-12 (2:15 PM PDT), the wave-10 respec of #74.
- **Implemented:** PR #163. Its window is per family, from `since` = `2026-10-12T23:52:28Z` (4:52 PM PDT on 2026-10-12), when PR #159 merged. A family with any current-version record at or after `since` is audited whole, its earlier rows included.
- **Note:** run sd-20261008-153059 spans `since`, so its pre-T6 rows are in the first readings.
- **Changed:** 2026-10-12, issue #160, PR #185. `rowCovered` reads a report row's `ran` fact: a row that launched no session is covered by an earlier report's record only when an earlier report of the run family lists the same ref with the same status and PR (a PR-less failure that a retry re-runs, `error`, never is); ingest derives no record for such a row, so an earlier report ingested after the later one is still recorded whole; any other row is the report's own event and needs a record carrying its `reportId`. A row with no `ran` (a pre-change report) is covered as before. The `cost.implement` presence share leaves out records with `ran` false, which never carry cost. The coverage share can fall for families whose reports carry `ran`: a merge re-run in a later report, or a pre-launch failure, is no longer covered by an earlier report's record. **Baseline:** none recorded yet (`at T4 landing`), so there is nothing to recompute; the first baseline is taken under this definition.

## Dismissals

A tripped tripwire that the human dismisses is logged here, so the same evidence is not proposed again. One entry each: the tripwire id, the date, the evidence that tripped it (sample and rate), and the reason.

- **T-coverage, 2026-10-19.** Tripped at step 7 of run `sd-20261019-150852-followups`, with 373 of 390 terminal rows covered across run families (344 of 361 with a PR). The tripped families were two other runs, `sd-20261016-111400-job-tracker` and `sd-20261018-130016-sentry-exit`, not the run that read the tripwire, whose rows were all covered. Dismissed as a known false trip: a run that is mid-wave has not yet ingested its newest report (ingest runs at step 6.3, after that wave's review and merge queue), so `audit` lists that report under `notIngested` and its rows read as uncovered. The fix is tracked in jakebromberg/ship-dag#293 (leave in-flight reports out of T-coverage); until it lands, a T-coverage trip whose uncovered rows are exactly another live run's newest report is this case, not an ingestion failure.
- **T-coverage, 2026-10-20.** Tripped when read at the close of wave 6 of run `sd-20261018-130016-sentry-exit`. The tripped family was another run, `sd-20261016-111400-job-tracker`, with 61 of 70 rows covered. The 9 uncovered rows are exactly that run's newest report, `2026-10-20T04-00-35.403Z` (the name is UTC, 21:00 PDT 10-19; the report was written at 21:18 PDT 10-19). It was not ingested because that run was mid-wave, with its PRs still in review, so ingest (step 6.3) had not yet run for it. Dismissed as the known false trip from the 2026-10-19 entry; the fix is tracked in jakebromberg/ship-dag#293.
- **T-coverage, 2026-10-20 (second).** Tripped at step 7, wave 2, of run `sd-20261020-114545-retro-followups`, with 465 of 481 terminal rows covered across run families (427 of 443 with a PR). The run that read the tripwire was holding (7 of 7). The tripped families were two other runs: `sd-20261016-111400-job-tracker` (75 of 85), whose report `2026-10-20T21-17-03.406Z` (10 refs) is not ingested, and `sd-20261018-130356-specialty` (6 of 12), whose `-w2` report `2026-10-20T23-39-02.881Z` (6 refs) is not ingested. Neither run had an engine running when read, and both had written session logs within the previous two hours, so each was mid-wave, between its report and its step 6.3 ingest. Dismissed as the known false trip that jakebromberg/ship-dag#293 tracks, as for the two entries above.
- **T-retro-approval, 2026-10-21.** Tripped at step 7, wave 11, of run `sd-20261018-130016-sentry-exit` (epic WXYC/Backend-Service#3393), read across 2026-10-20 and 2026-10-21 PDT, with 104 of 104 retro proposals approved in the window. The proposed action was D9's: "Point D is not filtering: tighten the retrospective (#34) or offer bulk approval". Dismissed by the maintainer: the 100% rate reflects a standing delegation, not a broken filter. The maintainer delegated retro approval ("You don't need my approval for retro findings"), and point D's retro proposals are applied without asking, so every proposal is approved by policy. The tripwire's signal means something only where a human reviews each proposal, so a trip in a run under the standing delegation is this case, and it is not raised again at point D. Product calls that a retrospective surfaces still go to the maintainer, and they are not counted as point-D approvals.
- **T-coverage, 2026-10-22.** Tripped at step 7, wave 13, of run `sd-20261016-111400-job-tracker`, read at 18:27 PDT, with 625 of 637 terminal rows covered across run families (568 of 577 with a PR). The run that read the tripwire was fully covered (`audit` clean). The tripped family was another run, `sd-20261018-130356-specialty` (61 of 73), whose wave 9 reports in `-w9`, `-w9b`, `-w9c` and `-w9z` (12 refs) were not yet ingested, and whose `-w9d` engine was still running and writing session logs at 18:26 PDT. Dismissed as the known false trip that jakebromberg/ship-dag#293 tracks, as for the 2026-10-19 and 2026-10-20 entries.
- **T-retro-approval, 2026-10-23.** Tripped at step 7, wave 2, of run `sd-20261023-094049-ontour`, with 102 of 104 retro proposals approved across 29 retro records (rate 0.98, interval 0.93 to 0.99). This run's own pass made 3 proposals and all 3 were approved, each at point D by the maintainer rather than under the standing delegation logged on 2026-10-21. Dismissed by the maintainer: the pass proposed few items, and each was checked against code or live data before the grilling. One refactor (WXYC/Backend-Service#3705) is a defect confirmed against the live feed. The two respecs correct ticket premises that the code refuted. A high approval rate on a short, verified list is the filter working upstream of point D, not point D failing. Re-raise only with evidence that approved proposals were wrong or unneeded, such as a retro-filed ticket later closed as not planned.
- **T-coverage, 2026-10-29.** Tripped at step 7, wave 1, of run `sd-20261028-191134-lml1497`, read at 19:30 PDT on 10-28, with 805 of 823 terminal rows covered across run families (725 of 734 with a PR). The run that read it was fully covered (`audit` clean, 1 of 1). Two other runs tripped. `sd-20261023-074523-bs-memory` (3 of 5) was mid-wave: its `-w4` report `2026-10-29T02-22-15.161Z` (the name is UTC, 19:22 PDT 10-28) was not yet ingested, and its session logs were written at 19:30 PDT. By 07:14 PDT on 10-29 it had ingested every report, which confirms the known false trip that jakebromberg/ship-dag#293 tracks. `sd-20261026-164204-specialty-blockers` (1 of 7) was not mid-wave. Its `-w1` report `2026-10-26T23-46-45.693Z` (5 refs) and `-w1c` report `2026-10-27T02-11-43.680Z` (1 ref) were never ingested, its last session log was written at 20:01 PDT on 10-26, and no engine of that run was running. That is a real ingestion gap, but it belongs to that run: only its own session knows the outcomes its 6.3 needs (PRs found, point-B holds), and a resumed session runs `audit` first (step 1), which names both reports. Dismissed for this run, with the gap left to that run's resume. Re-read at 07:14 PDT on 10-29: 816 of 832 rows covered (736 of 743 with a PR), with `specialty-blockers` the only tripped family.
- **T-coverage, 2026-11-02.** Tripped at step 7, wave 30, of run `sd-20261016-111400-job-tracker`, read at 15:18 PST, with 828 of 842 terminal rows covered across run families (747 of 752 with a PR). The run that read it was fully covered (`audit` clean after wave 30's ingest). The only tripped family was `sd-20261026-164204-specialty-blockers` (1 of 7), the same gap the 2026-10-29 entry names: its reports `2026-10-26T23-46-45.693Z` (5 refs) and `2026-10-27T02-11-43.680Z` (1 ref) are still not ingested. Dismissed by the owner for this run, with the gap left to that run's resume.

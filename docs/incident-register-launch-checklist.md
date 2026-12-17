# Public Incident Register — controlled launch checklist

This checklist is for the public website implementation only. It does not authorise publication of any incident.

## Before merge or deployment

- [ ] Review the draft page at desktop, tablet and mobile widths.
- [ ] Confirm the homepage navigation and footer links open the correct page.
- [ ] Confirm the empty state is shown while there are no approved public notices.
- [ ] Confirm no private workbook, evidence log, reviewer name, internal note or unapproved incident detail is present in the public repository or page.
- [ ] Confirm every proposed public entry has a stable incident identifier, neutral wording, source links, publication date and last-reviewed date.
- [ ] Confirm the source supports each material claim; distinguish primary statements from secondary reporting.
- [ ] Confirm the public status does not overstate recovery, throughput, backlog clearance, force-majeure status or investigation completion.
- [ ] Confirm historical observations and dated estimates are clearly labelled and never presented as live conditions.
- [ ] Confirm keyboard navigation, visible focus, responsive layout and text contrast.
- [ ] Run the repository validation workflow and resolve any failures.

## Per-incident publication gate

A notice may be added only after a human editor has reviewed and approved:
1. The incident scope and neutral summary.
2. The source set and limitations.
3. The current operational status and last-checked timestamp.
4. The uncertainty and unresolved questions.
5. The exact public wording.

A research status such as "Official source" is a verification label, not publication approval.

## Launch and post-launch review

- [ ] Merge only after code review and validation.
- [ ] Verify the GitHub Pages deployment and live page URL.
- [ ] Inspect the live page at desktop and mobile widths.
- [ ] Confirm the public register still contains only approved notices.
- [ ] Recheck links, dates and status wording after launch.
- [ ] Record deployment and QA outcomes in the private WLM project workbook.

**Current state:** Draft implementation only. No incident is approved or published by this checklist.

# WLM Incident Lifecycle & Publication Governance

**Purpose:** Define how an incident moves through research, editorial review, public monitoring, recovery and archive. This document governs process; it does not approve, publish, update or resolve any individual incident.

## 1. Separate internal workflow from public status

WLM must maintain two distinct concepts:

- **Internal workflow status** describes where the research and editorial work stands.
- **Public incident status** describes the best-supported operational condition communicated to readers.

An internal status change must never automatically change public wording. Every public notice and every material public status change requires a human editor's explicit approval.

## 2. Internal workflow statuses

| Status | Meaning | Exit requirement |
|---|---|---|
| Candidate | A possible material disruption has been identified by a source or monitoring process. | Scope and source leads recorded. |
| Researching | Evidence is being gathered and claims are being checked. | Evidence set, source quality and uncertainties documented. |
| Editorial review | Draft wording and operational interpretation are ready for review. | Editor approves, requests revision or rejects. |
| Approved for publication | Exact wording, sources, limitations and checked date are approved. | Publish the approved version without substantive alteration. |
| Published | Approved notice is visible on the public register. | Continue dated monitoring and review. |
| Rejected / not publishable | Evidence or materiality does not meet WLM's publication threshold. | Retain rationale internally; do not publish. |
| Archived | Public notice is no longer in the active register, with a dated archive record retained internally. | Archive reason and final review recorded. |

A candidate, research result, automated match, source label or workbook row is not publication approval.

## 3. Public incident statuses

Use a public status only when supported by current, attributable evidence:

1. **Active disruption** — a material restriction or interruption is reported as ongoing by an authoritative source.
2. **Recovery** — the restriction has been lifted or operations have resumed in some form, but material recovery work or constraints remain.
3. **Operationally restored** — the relevant operator or authority confirms normal or restored operations for the defined scope. State the scope and source; do not infer full normalization from partial reopening.
4. **Resolved** — the material disruption is confirmed to have ended for the defined scope. A resolved status needs affirmative evidence, not merely an expired notice, silence or disappearance from news coverage.
5. **Archived** — the notice is no longer in the active public register. Preserve its history and last verified status internally; archive does not mean the underlying issue was fully resolved.

If the evidence does not support one of these labels, use neutral wording such as **status not confirmed** and explain what remains unknown. Do not imply that an incident is current merely because the notice remains online.

## 4. Mandatory review at every material update

Before changing public wording or status, the editor must confirm:

- Incident identifier, geography, asset and affected operation are still correctly scoped.
- The newest evidence is dated and attributable; primary sources are preferred.
- Each material claim is supported by a linked source.
- Operator statements are attributed and not presented as independently verified facts.
- Restrictions, throughput limits, backlog, recovery work and investigation status are treated separately.
- Uncertainties and evidence gaps remain visible.
- The last-checked date is updated to the date of the actual review.
- The exact proposed public wording is approved.

If evidence conflicts, retain the conflict and qualify the notice rather than silently choosing the more optimistic interpretation.

## 5. Review cadence and stale notices

- Review active and recovery notices during the established monitoring cycle.
- Recheck sooner when a credible new primary-source update appears or a material operational change is reported.
- A missed review does not automatically mean an incident has ended.
- If a notice cannot be revalidated, do not silently leave it presented as a current alert. Mark the status as unconfirmed through an approved wording change, or archive it with an explicit reason.
- Keep the last verified date visible. Never refresh a date unless a real review occurred.

## 6. Publication and change control

For every new notice or material change:

1. Prepare the evidence record and draft.
2. Complete source and scope review.
3. Obtain explicit human editorial approval for the exact wording.
4. Implement the approved change in a branch.
5. Run automated tests and review the diff.
6. Merge and deploy only after validation.
7. Verify the live page and record the deployment result.
8. Update the private project workbook with separate fields for:
   - Workbook: Updated / Not updated
   - Public website: Updated / Not updated / Not checked
   - Incident publication: Approved and published / Awaiting approval / None approved

A successful deployment is not proof that a notice was editorially approved. An approved notice is not proof that deployment succeeded. A workbook update is not proof of either.

## 7. Minimum public notice fields

Each public notice should contain:

- Stable incident ID
- Category and affected location / asset
- Neutral headline
- Public status label with clearly scoped meaning
- Concise summary of what is known
- Explicit uncertainty / limitations
- Source links with attribution
- Last-checked date
- A clear statement that the register is not a live operational feed

Do not expose private evidence logs, internal reviewer identities, private notes or unapproved incidents.

## 8. Archive requirements

When archiving a notice, retain internally:

- Original and final approved public wording
- Incident ID and relevant dates
- Evidence references and source snapshots where available
- Status history and reasons for each change
- Approval record
- Archive date and reason
- Final known uncertainties

Do not delete the audit trail simply because the public notice is removed from the active register.

## 9. Current register handling

This policy does not change the publication status or wording of the three notices currently on the public Incident Register. It does not approve any additional incident. The Hormuz item and all other unapproved items remain unpublished unless separately reviewed and explicitly approved.

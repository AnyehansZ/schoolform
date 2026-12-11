# schoolform — developer handoff

## Build goal

Create an independent, Android-first companion that makes planning easier without replacing the University of Buea Go-Student portal. The approved *development* scope is offline features, empty/synthetic academic views, and ordinary official-browser links. The provider letter proposes a limited future integration. It is not an authorization, and this handoff does not claim the letter was sent.

Start with [AGENTS.md](./AGENTS.md) and the [design brief](./DESIGN-BRIEF.md). Use Expo + React Native + TypeScript with Expo Router unless the project already has an equivalent stack. Keep dependencies small and setup usable without an Expo cloud account. This directory handoff does not scaffold or publish the app.

## First vertical slice

| Area | Build now | Out of scope now |
| --- | --- | --- |
| Welcome | **Explore demo**, **My planner**, and **Open official portal**. The demo works without an account. Clearly separate demo data from the student's own planner. | A real sign-in form, fictitious login flow presented as real, or browser-to-app session handoff. |
| Home and Courses | Use [demo-academic-data.json](./demo-academic-data.json) for a visibly synthetic academic period and course list. Show course code, title and credits. The real-data state explains that live access is not enabled and links to the portal. | Any live refresh against legacy or undocumented routes, results, registrations, grades, Form B/PDF downloads, or university transactions. |
| My planner | Create, edit and delete a personal timetable entry or study task. Store user-created items locally only; offer **Clear local data** with confirmation. No account required. | Cloud storage, third-party calendar sync, remote push or automatic copying of academic records to disk. |
| About / Help | State that the app is unofficial and that the official portal is the source of record. Show the no-collection policy as it applies to the release. | Official-looking branding, fees, ads, tracking or bundled provider assets. |

**Browser destination:** https://ubstudent.online/. Open it in the system browser only on deliberate user action. Returning to the app restores the prior screen, but does not mark the student as authenticated or cause any request. Do not add guessed link parameters, tracking tags, or payment links.

## Adapter boundary

Define a UI-independent academic interface such as `getCurrentPeriod()` and `getRegisteredCourses(period)`, plus a deterministic demo adapter. Treat a period key as opaque to the UI; don't hard-code resit values from a web or APK picker. Represent availability as not configured, loading, loaded, empty, unavailable/offline or error. Keep the fixture and future normalized view models separate from provider wire formats. The initial release has no live transport, provider secrets, supported endpoint list, or claim of live compatibility.

## Future proposal for the provider — do not enable yet

- **Purpose and fields:** After supported sign-in, a signed-in student may explicitly refresh only their own current academic period (year and semester) and registered courses for that period (course code, title, credits). The provider determines the authenticated student; there is no user-supplied account lookup or bulk access.
- **Request timing:** One user-initiated refresh operation with no timer, app-resume call, background sync, or automatic retry. The adapter may use the approved period lookup followed by the approved course-list lookup if the provider exposes those separately; otherwise use its approved combined endpoint. If the period lookup fails, don't guess or request a course list for the wrong period. Deduplicate taps while pending.
- **Privacy:** Use only provider-approved public-client sign-in and scope; no embedded secret or re-used web cookies. Make approved HTTPS requests directly to the provider. Keep returned academic records in memory, do not log them, clear them upon session end/account change, and use OS-backed storage only for necessary tokens if approved. No backend, device identifier, or telemetry.
- **Release gate:** The operator must confirm supported interfaces, auth scopes, test access, rate limits and review terms; the maintainer must confirm any necessary university permission and privacy review. Provide source, a data-flow summary and a synthetic demo for vetting. The operator may suspend its integration; contributors retain control over their source, roadmap, and releases that do not connect to the portal. The free companion and source stay available without a paywall. No scope expansion without a separate agreement.
- **Not requested in the pilot:** grades/results, PDFs/receipts, notices or profile payloads, payments, account recovery, registration writes, admission/verification, or privileged functions. Keep those out of the planner and adapter.

## Acceptance before handoff to review

1. Start a fresh build offline. Explore the demo, change screens, and create/edit/delete a planning item without a login or a request leaving the app.
2. Exercise empty, loading, failed and populated academic states with synthetic fixtures. Never show sample courses as a student's actual record.
3. Verify that only user-tapped official links launch the separate system browser. Resuming the app performs no auth, refresh, or state change based on browser activity.
4. Inspect the release build and dependencies for outbound traffic, identifiers, cloud backup, telemetry and private diagnostic data. Check that clearing local data removes planner records and preferences as documented. Don't audit using real student records.
5. Document one command to run locally and one to run offline checks. Make synthetic development the default. Do not publish or add a license until the maintainer chooses it.

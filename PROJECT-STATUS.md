# schoolform project status

**Stage:** pre-release, Android-first offline prototype. No store release or approved provider integration.

The development baseline is on local `dev`. The upstream repository still contains the initial bootstrap commit; the app and its contribution workflow have not been published.

## Implemented

- The schoolform wordmark and launcher icon, a cobalt light/dark palette, and glanceable agenda and course cards.
- Home, Planner, and More, with labeled bottom navigation and Android Back history.
- A month calendar, day agenda, and local SQLite planner. Create, edit, delete, flag overlaps, and clear local data.
- Fictional registered courses and read-only course details. The official portal opens in the system browser only when tapped.
- System, Light, and Dark appearance, with a local override. Clearing local data resets it.
- A documented contribution process with a change proposal, PR review checklist, and AI disclosure.

## Verified on December 10, 2026

- ESLint, TypeScript, five offline tests, and the offline Android bundle export passed.
- On the Android emulator in Expo Go: all three destinations, Back history, demo course details, and both themes were exercised. Dark persisted after restarting the preview. The [README](README.md) embeds screenshots from this walkthrough.
- The merged standalone Android manifest requests no internet permission and keeps backup disabled. The latest UI snapshot was not assembled into a standalone APK.

## What is not included

No live university adapter, login, cloud sync, analytics, advertising, payments, grades, or release signing. A future academic pilot depends on documented operator approval and privacy review.

## Before a release

- Assemble and audit a fresh standalone APK. Verify offline startup, planner edits and deletion, and the official browser handoff without using real records.
- Repeat the navigation and appearance walkthrough on a physical Android device, including a narrow viewport, large text, and TalkBack.
- Confirm the development branch is available upstream before inviting contributions.

See [contribution guidelines](CONTRIBUTING.md) for the development workflow.

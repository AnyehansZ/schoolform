# schoolform

**An offline planner for classes and study time.** schoolform is an unofficial, Android-first companion for University of Buea students. Use it without an account. The course preview is fictional, and the university’s portal remains the source for official records.

## A look inside

<table>
  <tr>
    <th>Planner · Light</th>
    <th>Course preview · Dark</th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/planner-light.png" width="280" alt="schoolform month calendar and labeled bottom navigation in light mode"></td>
    <td><img src="docs/screenshots/courses-dark.png" width="280" alt="schoolform synthetic registered courses and credit total in dark mode"></td>
  </tr>
</table>

Screenshots are from an Android emulator running Expo Go. They contain no real academic or planner records.

## What works today

- A month calendar with a selected-day agenda, local entries, and overlap warnings.
- A fictional semester with course information and a credit total.
- System, Light, and Dark appearance; the preference stays on the device.
- An explicit browser link to the official portal. Returning does not sign you into schoolform.

See [project status](PROJECT-STATUS.md) for what has been verified and what remains open.

## Run locally

You’ll need Node.js 22.18+, 24.3+, or 26; JDK 17; and Android SDK Platform 37, Build Tools 37.0.0, and NDK 27.1.12297006 for native builds. Connect an Android device or start an emulator.

```sh
npm ci
npm run lint
npm run android
npm run check
```

`npm run android` builds and installs a standalone release-mode APK using the local test signing key. The first build may download tooling; the installed app needs neither Metro nor a connection. For quicker UI iteration, run `npm start` with an SDK-compatible Expo Go and fictional records only. Expo Go does not apply the standalone Android privacy manifest.

After changing native configuration, regenerate the ignored Android project with `npx expo prebuild --platform android --clean`. Run `npm run audit:android` against the assembled APK to verify permissions and backup rules.

## Privacy and project scope

Planner items and appearance are stored on the device, with no cloud sync or backup. **More → Clear local data** deletes planner entries and resets appearance. The app has no live academic adapter, credential form, analytics, or ads. **Open official portal** hands off to the system browser; schoolform does not handle that session.

## Contribute

Start with [contribution guidelines](CONTRIBUTING.md), including the AI policy and the author explanation required in every PR. Read the [developer handoff](DEV-SUPPORT.md) and [design brief](DESIGN-BRIEF.md) before changing the app’s scope or interaction patterns.

Licensed under [MIT](LICENSE).

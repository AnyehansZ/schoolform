# Contributing to schoolform

schoolform is Android-first, offline, and unofficial. Keep planner data on the device, use [fictional fixtures](demo-academic-data.json), and do not add credentials, live university traffic, tracking, or background services. The [developer handoff](DEV-SUPPORT.md) describes the current boundary.

## From an idea to a pull request

1. **Discuss substantial work first.** Open a change proposal for a feature, privacy change, native dependency, or design overhaul. Explain the user problem, your proposed approach, and what is out of scope. Small fixes can go straight to a PR.
2. **Work on a topic branch.** Fork the upstream repository for external contributions. Add the upstream remote if needed, then branch from the maintained development branch, `dev`:

   ```sh
   git remote add upstream https://github.com/AnyehansZ/campus-student.git
   git fetch upstream
   git switch -c fix/describe-the-change upstream/dev
   npm ci
   ```

   Maintainers can branch from local `dev` instead. If the upstream does not yet contain the development branch and app sources, the repository is still being bootstrapped; check [project status](PROJECT-STATUS.md) before opening a PR.
3. **Check the actual behavior.** Run `npm run lint` before the build and `npm run check` afterward. For a UI change, include Android evidence using fictional data. For native changes, assemble the release-mode APK and run `npm run audit:android`. Say which checks were not run.
4. **Send a focused PR to `dev`.** Use the [PR template](.github/PULL_REQUEST_TEMPLATE.md), link the issue if there is one, and describe review steps. Keep unrelated reformatting, generated builds, and speculative features out of the diff.
5. **Review before merging.** A maintainer checks scope, the author explanation, verification, and the applicable privacy or accessibility concerns. The contribution workflow runs lint, TypeScript, and synthetic tests on pull requests. Passing checks are not a substitute for that review. Maintainers decide when to promote `dev` to `main`.

## AI assistance

AI is allowed for brainstorming, drafting, debugging, test ideas, and review. The contributor owns the submitted code and must be able to explain and change it.

- In the PR, disclose whether AI helped and what you used it for. A short summary is enough; no raw prompts or chat logs are needed.
- In **Implementation in my own words**, explain the user-visible change, how it works through the app, which data it reads or writes, and a trade-off, edge case, or failure you checked. Write this section yourself, even if AI wrote the first draft of the code. If you cannot explain a change, investigate it before submitting it.
- Read every suggested diff, verify unfamiliar APIs against the installed SDK or official docs, and run your own checks. Don’t treat an AI tool’s claim as test evidence.
- Never send credentials, session cookies, private planner entries, real university records, or source and assets you don’t have permission to share to AI tools. Use synthetic examples and redacted logs.
- Check that borrowed designs, code, or assets are original or appropriately licensed. Reference the source when appropriate.

## Where to work

- `src/app/`: Expo Router screens and navigation.
- `src/core/`: planner rules, local storage, and the synthetic academic adapter.
- `src/components/`, `src/ui.tsx`, and `src/theme.ts`: shared controls, navigation, and appearance.
- `plugins/` and `scripts/`: native configuration, offline tests, and release audit.

Keep UI copy clear and concise, keep labels visible on navigation icons, and cover light/dark appearance, large text, and Android Back when relevant. Only include synthetic data in screenshots, tests, and issues.

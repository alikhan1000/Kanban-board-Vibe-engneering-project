# Kanban MVP Plan

## Phase 1: Scaffold

- [x] Create a Next.js app in `frontend` using the App Router and TypeScript.
- [x] Add only the dependencies required for drag-and-drop, unit tests, and browser tests.
- [x] Add concise project documentation.

Success criteria:
- [x] `npm run build` completes.
- [x] The app starts without runtime errors.
- [x] No persistence, authentication, or unrelated product features are added.

## Phase 2: Unit-tested behavior

- [x] Model five fixed columns with rename support.
- [x] Model card creation, deletion, assignment, and movement.
- [x] Add focused unit tests for board operations and validation.

Success criteria:
- [x] Unit tests cover card add/delete/move, responsible person, and column rename behavior.
- [x] `npm test` passes.

## Phase 3: Professional interface

- [x] Build the responsive Kanban board with dummy data.
- [x] Add polished day/night themes with vibrant professional contrast colors.
- [x] Add accessible card creation, deletion, renaming, and drag-and-drop interactions.

Success criteria:
- [x] One board with exactly five columns.
- [x] Cards show title, details, and responsible person.
- [x] The UI is responsive and usable with keyboard and pointer input.
- [x] Day/night mode is available for the current page session.

## Phase 4: Integration testing

- [x] Add Playwright tests for the full user flow.
- [x] Test column rename, card creation/deletion, drag-and-drop, and theme switching.
- [x] Fix defects found by integration tests.

Success criteria:
- [x] Playwright tests pass against the running app.
- [x] No console errors occur during tested flows.
- [x] Drag-and-drop changes the card's column in the UI.

## Phase 5: Final verification

- [x] Run unit tests, build, and Playwright tests.
- [x] Verify the app is responsive at desktop and mobile widths.
- [x] Leave the development server running.

Success criteria:
- [x] `npm test`, `npm run build`, and `npm run test:e2e` pass.
- [x] The server responds at the local URL.
- [x] The MVP contains only the requested features.

# SkillTest Frontend — Project Context

## Purpose

SkillTest is an AI-powered interview-preparation web app. Users log in with an email OTP, build a profile or upload a CV, select skills, take AI-generated assessments, and review their results. It also includes a real-time voice interview feature.

## Technology

- Vite 7 + React 19
- React Router 7
- Tailwind CSS 4 (via `@tailwindcss/vite`)
- Zustand for lightweight UI and interview state
- Axios for HTTP requests
- React Hot Toast for notifications
- Framer Motion and React Icons for UI
- Playwright is installed for browser tests

## Commands

```bash
npm run dev       # Start the Vite development server
npm run build     # Build the production bundle
npm run lint      # Run ESLint
npm run preview   # Serve the production build locally
```

There is currently no `test` script, although Playwright configuration and tests are present.

## Source Layout

- `src/main.jsx` — application entry point, router, route guards, global layout
- `src/App.jsx` — authenticated home/dashboard
- `src/Pages/` — feature pages grouped by domain: `login`, `onboarding`, `skills`, `tests`, `profile`, `resources`, `interview`, and `myAccount`
- `src/Components/` — reusable visual components
- `src/apis/` — HTTP/API helpers and the interview WebSocket hook
- `src/state/Store.js` — Zustand stores for layout state and interview details
- `src/hooks/` — scoring, date/time, and shared helper functions
- `public/` — static assets, including the audio worklet used by interviews

## Runtime Configuration

Set the following in `.env`:

```env
VITE_API_BASE_URL=<backend base URL>
```

API calls use this value. `src/apis/api.js` attaches `Authorization: Bearer <token>` automatically when a token is available in `localStorage`.

## Authentication and Storage

- Login uses email OTP endpoints under `/api/auth`.
- After verification, the app stores `email`, `token`, and `userDetails` in `localStorage`.
- `ProtectedRoute` requires `localStorage.token`; unauthenticated users are sent to `/login`.
- Short-lived assessment state is kept in `sessionStorage`: `selectedSkill`, `selectedLevel`, `generatedTest`, `testId`, `testResponses`, and `testResult`.

## Main User Flows

1. Login → request/verify OTP.
2. Onboarding → either provide details manually or upload a PDF CV.
3. CV upload → `/api/ai/parse-cv`; extracted details are saved with `/api/user/add`.
4. Skill selection → select a skill and level.
5. Test generation → `/api/ai/generate-questions` streams server-sent events.
6. Assessment → MCQs are scored locally; text answers are evaluated via `/api/ai/evaluate-text-answers`.
7. Results/history → use `/api/results` endpoints.
8. Interview → microphone audio and transcript data stream over a WebSocket at `${VITE_API_BASE_URL}/interview`.

## Routes

All routes other than `/login` and `/otp` are protected. Main routes include:

- `/` dashboard
- `/onboarding/*` onboarding steps
- `/skills`, `/skills/:skill`, `/process`, `/select-level`
- `/test-instructions`, `/test`, `/view-progress`, `/all-questions`, `/result`, `/result/:testId`, `/past-tests`
- `/profile`, `/edit-profile`, `/edit/soft-skills`, `/edit/tech-skills`
- `/resources`, `/my-courses`
- `/pre-interview`, `/interview-instructions`, `/interview/:sessionId`
- `/account`, `/user-key`

## Development Notes

- Keep API URLs in environment variables; never hard-code deployment URLs or credentials.
- Preserve the existing storage keys unless the related flow is updated consistently.
- Test generation expects Server-Sent Events (`text/event-stream`), not a normal JSON response.
- The interview feature requires microphone permission and the public audio worklet asset.
- `main.jsx` currently adds global number-input event listeners in `ProtectedRoute`; avoid adding more global listeners without effect cleanup.

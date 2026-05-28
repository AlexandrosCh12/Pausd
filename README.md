# Pausd

A React Native mobile app for stress and anxiety management — built offline-first, with no backend and no account required.

---

## Overview

Pausd is a React Native mobile app (Android-first) for stress and anxiety management. It operates in two modes:

- **Crisis mode** — immediate intervention when the user is overwhelmed (quick breathing, grounding, crisis-oriented copy).
- **Companion mode** — daily habit building and mood tracking (check-ins, charts, streaks, technique library).

**Key differentiators:**

- **100% offline** — no backend, no account, no internet required
- **One-time purchase ($9.99)** — no subscription
- **Two modes in one app** — crisis + companion
- **Built for both adults and teenagers** — onboarding selects `adult` or `teen` mode (affects theming preferences)

---

## Tech Stack

| Package | Version | Purpose |
|---------|---------|---------|
| `@expo-google-fonts/dm-sans` | ^0.4.2 | DM Sans font family for UI typography |
| `@react-native-async-storage/async-storage` | 2.2.0 | Persistent local storage for Zustand stores |
| `expo` | ~54.0.33 | Expo SDK — build tooling, native modules, dev workflow |
| `expo-av` | ~16.0.8 | Audio/video playback (reserved for guided sessions) |
| `expo-font` | ~14.0.11 | Custom font loading at app startup |
| `expo-haptics` | ~15.0.8 | Tactile feedback on buttons and interactions |
| `expo-notifications` | ~0.32.17 | Local notifications for reminders and streak protection |
| `expo-router` | ~6.0.17 | File-based navigation and deep linking |
| `expo-splash-screen` | ~31.0.12 | Splash screen control until fonts and stores hydrate |
| `expo-status-bar` | ~3.0.9 | Status bar appearance per screen |
| `react` | 19.1.0 | UI library |
| `react-dom` | 19.1.0 | Web rendering support (Expo web target) |
| `react-native` | 0.81.5 | Native mobile UI runtime |
| `react-native-reanimated` | ~4.1.1 | Smooth animations (breathing orb, transitions) |
| `react-native-safe-area-context` | ~5.6.0 | Safe area insets for notched devices |
| `react-native-screens` | ~4.16.0 | Native screen containers for navigation stack |
| `react-native-svg` | 15.12.1 | Vector icons and mood face graphics |
| `react-native-worklets` | 0.5.1 | Worklets runtime required by Reanimated 4 |
| `react-native-web` | ~0.21.0 | Web platform support via Expo |
| `zustand` | ^5.0.12 | Lightweight global state with persist middleware |
| `@types/react` | ~19.1.0 | TypeScript types for React (dev) |
| `typescript` | ~5.9.2 | Static typing (dev) |

**Entry point:** `expo-router/entry` (see `package.json` → `main`).

---

## Project Structure

```
pausd/
├── app/                    # Expo Router screens and layouts
├── src/
│   ├── components/         # Reusable UI components
│   ├── constants/          # Theme, breathing techniques, copy
│   ├── store/              # Zustand stores
│   ├── utils/              # Helpers (dates, streaks, pre-event chain)
│   └── types/              # Shared TypeScript interfaces
├── assets/                 # App icon, splash, favicon
├── __tests__/              # Unit tests (logic only)
├── app.json                # Expo configuration
├── babel.config.js         # Babel preset (expo)
├── metro.config.js         # Metro bundler config
├── package.json
└── tsconfig.json
```

| Folder | Description |
|--------|-------------|
| `app/` | Expo Router file-based routing — each file is a route; `_layout.tsx` files define stacks and tabs. |
| `src/components/` | Reusable UI: breathing orb, mood faces, settings modal, technique cards, charts, and tab icons. |
| `src/constants/` | Design tokens (`theme.ts`), breathing technique definitions, onboarding copy, pre-event affirmations, and quotes. |
| `src/store/` | Zustand stores for user prefs, mood, journal, streaks, and crisis/companion mode toggle. |
| `src/utils/` | Pure helpers: date math, streak calculation, notification stubs, and pre-event protocol navigation. |
| `src/types/` | Shared TypeScript interfaces for prefs, moods, journal entries, and streak data. |

---

## Screens

| File path | Screen name | Description | Requires Pro |
|-----------|-------------|-------------|--------------|
| `app/index.tsx` | Entry redirect | Sends users to onboarding or main tabs based on `onboardingComplete`. | No |
| `app/onboarding/mode.tsx` | Onboarding — Mode | Step 1: choose adult or teen mode. | No |
| `app/onboarding/ready.tsx` | Onboarding — Ready | Step 2: confirmation; completes onboarding and opens crisis home. | No |
| `app/(tabs)/index.tsx` | Home | Crisis home (quick breathe, grounding, companion switch) or companion home (mood check-in, chart, streak, featured technique). | No |
| `app/(tabs)/breathe.tsx` | Breathe | Technique library; Pro techniques hidden or locked without purchase. | Partial — 3 techniques are Pro-only |
| `app/(tabs)/journal.tsx` | Journal | Mood chart, insights, daily check-in composer, recent entries. | No |
| `app/(tabs)/_layout.tsx` | Tab layout | Bottom tabs (hidden in crisis mode). | No |
| `app/session.tsx` | Breathing session | Guided breathing with animated orb, phase timer, and streak check-in. | Only if launched with a Pro `techniqueId` |
| `app/completion.tsx` | Session complete | Post-session celebration, optional mood log, return to companion or repeat. | No |
| `app/grounding.tsx` | Grounding (5-4-3-2-1) | Sensory grounding exercise; supports standalone or pre-event protocol step. | No |
| `app/pre-event.tsx` | Pre-Event Mode | Multi-step wizard: event type, time budget, mood, then chained protocol. | Listed on paywall as Pro; no runtime gate yet |
| `app/affirmation.tsx` | Pre-Event affirmation | Timed affirmation screen for pre-event protocol. | No (part of pre-event flow) |
| `app/intention.tsx` | Pre-Event intention | Timed intention-setting step in pre-event protocol. | No (part of pre-event flow) |
| `app/morning-brief.tsx` | Morning brief | Modal with mood-based insight and suggested breathing technique. | No — route registered; no in-app link yet |
| `app/paywall.tsx` | Paywall | One-time $9.99 purchase UI (IAP placeholder). | N/A |
| `app/_layout.tsx` | Root layout | Fonts, splash hide, stack navigator registration. | No |
| `app/onboarding/_layout.tsx` | Onboarding layout | Stack wrapper for onboarding screens. | No |

**Pro-gated breathing techniques** (from `src/constants/breathing.ts`): Wim Hof, Coherent Breathing, Custom.

---

## Data Models

Defined in `src/types/index.ts`.

### `Mode`

`'adult' | 'teen'` — audience selected during onboarding.

### `UserPrefs`

| Field | Type | Description |
|-------|------|-------------|
| `mode` | `Mode` | Adult or teen experience preference |
| `reasons` | `string[]` | Onboarding reasons (reserved for future use) |
| `unlockedPro` | `boolean` | Whether the one-time Pro purchase is active |
| `streakDays` | `number` | Legacy/synced streak counter on user prefs |
| `lastCheckInDate` | `string \| null` | ISO date of last check-in (`YYYY-MM-DD`) |
| `notificationsEnabled` | `boolean` | Daily reminder toggle |
| `reminderTime` | `string` | Reminder time in `HH:mm` (default `08:00`) |
| `streakProtectionEnabled` | `boolean` | Streak protection notification toggle |
| `onboardingComplete` | `boolean` | Whether first-run onboarding is finished |

### `MoodEntry`

| Field | Type | Description |
|-------|------|-------------|
| `id` | `string` | Unique entry identifier |
| `date` | `string` | Calendar date `YYYY-MM-DD` |
| `score` | `number` | Mood score (1–5 scale in UI) |
| `note` | `string \| null` | Optional journal note for that day |
| `createdAt` | `string` | ISO timestamp when the entry was saved |

### `JournalEntry`

| Field | Type | Description |
|-------|------|-------------|
| `id` | `string` | Unique entry identifier |
| `date` | `string` | Calendar date `YYYY-MM-DD` |
| `content` | `string` | Journal body text |
| `mood` | `number \| null` | Optional linked mood score |
| `autoDeleteAt` | `string \| null` | ISO timestamp when entry should expire (ephemeral journals) |
| `createdAt` | `string` | ISO timestamp when created |

### `BreathingSession`

| Field | Type | Description |
|-------|------|-------------|
| `id` | `string` | Session identifier |
| `technique` | `string` | Technique id (e.g. `box`, `478`) |
| `durationSeconds` | `number` | Total session length |
| `completedAt` | `string` | ISO timestamp of completion |

### `StreakData`

| Field | Type | Description |
|-------|------|-------------|
| `currentStreak` | `number` | Consecutive days with activity |
| `longestStreak` | `number` | All-time best streak |
| `lastActiveDate` | `string \| null` | Last activity date `YYYY-MM-DD` |
| `earnedBadges` | `string[]` | Milestone badges (e.g. `3 Days`, `7 Days`) |

---

## State Management

Zustand is used for all global state. Persisted stores use `@react-native-async-storage/async-storage` via `persist` middleware.

### `useUserStore` — `src/store/useUserStore.ts`

| | |
|--|--|
| **State** | All `UserPrefs` fields plus `_hydrated` (rehydration flag) |
| **Actions** | `setMode`, `setUnlockedPro`, `setReminderTime`, `toggleNotifications`, `toggleStreakProtection`, `completeOnboarding`, `setHydrated` |
| **AsyncStorage key** | `pausd-user` |
| **Used by** | `app/index.tsx`, `app/_layout.tsx`, `app/onboarding/mode.tsx`, `app/onboarding/ready.tsx`, `app/(tabs)/breathe.tsx`, `src/components/SettingsModal.tsx` |

### `useModeStore` — `src/store/useModeStore.ts`

| | |
|--|--|
| **State** | `isCrisisMode` (boolean) |
| **Actions** | `setCrisisMode` |
| **AsyncStorage key** | None (in-memory only; resets on app restart to `true`) |
| **Used by** | `app/(tabs)/index.tsx`, `app/(tabs)/_layout.tsx`, `app/onboarding/ready.tsx`, `app/completion.tsx` |

### `useMoodStore` — `src/store/useMoodStore.ts`

| | |
|--|--|
| **State** | `entries: MoodEntry[]`, `hydrated` |
| **Actions** | `addEntry`, `getEntriesForWeek`, `getTodayEntry`, `deleteEntry`, `setHydrated` |
| **AsyncStorage key** | `pausd-mood` |
| **Used by** | `app/(tabs)/index.tsx`, `app/(tabs)/journal.tsx`, `app/completion.tsx`, `app/morning-brief.tsx`, `src/components/SettingsModal.tsx`, `src/components/MoodChart.tsx` |

### `useJournalStore` — `src/store/useJournalStore.ts`

| | |
|--|--|
| **State** | `entries: JournalEntry[]`, `hydrated` |
| **Actions** | `addEntry`, `deleteEntry`, `getRecentEntries`, `setHydrated` (auto-purges expired entries on rehydrate) |
| **AsyncStorage key** | `pausd-journal` |
| **Used by** | Not wired to screens yet — `JournalEntryCard` exists for future use |

### `useStreakStore` — `src/store/useStreakStore.ts`

| | |
|--|--|
| **State** | `StreakData` fields plus `hydrated` |
| **Actions** | `checkInToday`, `getBadges`, `setHydrated` |
| **AsyncStorage key** | `pausd-streak` |
| **Used by** | `app/(tabs)/index.tsx`, `app/session.tsx` |

---

## Color System

From `src/constants/theme.ts`. Primary brand accent: `#7854C8`.

### Crisis mode colors

| Token | Value | Usage |
|-------|-------|-------|
| `crisisBg` | `#0A0A0A` | Crisis screen background |
| `crisisText` | `#FFFFFF` | Primary text |
| `crisisTextMuted` | `rgba(255,255,255,0.28)` | Secondary text |
| `crisisTextHint` | `rgba(255,255,255,0.14)` | Tertiary / hint text |
| `crisisCard` | `rgba(255,255,255,0.06)` | Card surfaces |
| `crisisAccent` | `#7854C8` | Buttons, highlights |
| `crisisBorder` | `rgba(255,255,255,0.08)` | Borders and dividers |

### Companion mode colors

| Token | Value | Usage |
|-------|-------|-------|
| `companionBg` | `#F7F5F0` | Companion screen background |
| `companionBgCard` | `rgba(0,0,0,0.04)` | Card surfaces |
| `companionText` | `#1A1A1A` | Primary text |
| `companionTextMuted` | `rgba(0,0,0,0.35)` | Secondary text |
| `companionTextHint` | `rgba(0,0,0,0.18)` | Hint text |
| `companionAccent` | `#7854C8` | Accent (matches crisis) |
| `companionAccentBg` | `rgba(120,84,200,0.1)` | Accent backgrounds |
| `companionAccentBorder` | `rgba(120,84,200,0.2)` | Accent borders |
| `companionBorder` | `rgba(0,0,0,0.07)` | General borders |
| `companionTabBorder` | `rgba(0,0,0,0.06)` | Tab bar top border |

### Session colors

| Token | Value | Usage |
|-------|-------|-------|
| `sessionBg` | `#0A0A0A` | Active breathing session background |
| `sessionAccent` | `#7854C8` | Phase labels and progress |

### Shared colors

| Token | Value | Usage |
|-------|-------|-------|
| `background` | `#0A0A0A` | Default dark background |
| `backgroundTeen` | `#110820` | Teen-oriented dark variant |
| `accent` | `#7854C8` | Global accent |
| `accentPink` | `#F9A8D4` | Secondary accent |
| `accentCool` | `#8BB8FC` | Cool accent |
| `textPrimary` | `#FFFFFF` | Default light-on-dark text |
| `textSecondary` | `rgba(255,255,255,0.44)` | Secondary on dark |
| `textMuted` | `rgba(255,255,255,0.28)` | Muted on dark |
| `textHint` | `rgba(255,255,255,0.18)` | Hints on dark |
| `cardBg` | `rgba(255,255,255,0.05)` | Generic card fill |
| `cardBgDeep` | `rgba(255,255,255,0.04)` | Deeper card fill |
| `accentBg` | `rgba(120,84,200,0.08)` | Subtle accent fill |
| `accentBgStrong` | `rgba(120,84,200,0.15)` | Stronger accent fill |
| `accentBorder` | `rgba(120,84,200,0.25)` | Accent border |
| `accentBorderStrong` | `rgba(120,84,200,0.4)` | Strong accent border |
| `divider` | `rgba(255,255,255,0.06)` | Dividers |
| `rule` | `rgba(120,84,200,0.15)` | Decorative rules |
| `overlayBackdrop` | `rgba(0,0,0,0.7)` | Modal backdrop |
| `buttonOnAccent` | `#0A0A0A` | Text/icons on accent buttons |
| `progressInactive` | `rgba(255,255,255,0.15)` | Inactive progress dots |
| `progressDone` | `rgba(120,84,200,0.44)` | Completed progress dots |

Additional semantic tokens (`white05`–`white85`, `accent08`–`accent80`, `modalBorder`, `faceInactive`, etc.) are defined for specific components — see `src/constants/theme.ts` for the full list.

**Spacing:** `xs` 4, `sm` 8, `md` 12, `lg` 16, `xl` 24  
**Radius:** `sm` 8, `md` 12, `lg` 14, `xl` 16, `full` 9999

---

## Getting Started

### Prerequisites

- **Node.js 18+**
- **Expo CLI** (via `npx expo` — no global install required)
- **Android device or emulator** (primary target)
- **Expo Go** app (for development on a physical device)

### Installation

```bash
git clone <repository-url>
cd pausd
npm install
```

### Running the app

```bash
npm start
# or
npx expo start --clear
```

### Running on device

1. Start the dev server: `npx expo start --clear`
2. Open **Expo Go** on your Android device
3. Scan the QR code from the terminal or Expo Dev Tools

**Native builds:**

```bash
npm run android   # expo run:android
npm run ios       # expo run:ios
npm run web       # expo start --web
```

---

## Testing

Unit tests live in **`__tests__/pausd.test.ts`**. They exercise pure logic only (no React Native renderer, no device).

| Suite | What it validates |
|-------|-------------------|
| `getMirrorStatement` | Time-of-day home screen messages (morning through late night) |
| `computeStreak` | Consecutive-day streak counting, gaps, duplicate same-day sessions |
| `formatDuration` | Breathing duration labels (`30 sec`, `1 min`, `1 min 30 sec`) |
| `getLatestMoodForDay` | One mood per day; latest timestamp wins |

**Run tests:**

```bash
npx jest
# or target the file directly:
npx jest __tests__/pausd.test.ts
```

> **Note:** Jest is not listed in `package.json` devDependencies yet. Install it before running tests, for example: `npm install --save-dev jest @types/jest ts-jest` and add a minimal `jest.config.js` if needed.

---

## Monetization

**Freemium model** with a **$9.99 one-time** Pro unlock (no subscription).

### Free

- Crisis mode (quick breathe, grounding, companion switch)
- Companion home, mood check-ins, journal tab, mood chart
- Four breathing techniques: Box, 4-7-8, Physiological Sigh, 5-5
- Onboarding, settings, mood data export
- Pre-event flow (currently accessible without purchase)

### Pro ($9.99 one-time)

Advertised on the paywall (`app/paywall.tsx`):

- Advanced breathing techniques (Wim Hof, Coherent, Custom)
- Custom rhythm builder (Custom technique)
- Pre-Event Mode (marketing; runtime gate not enforced yet)
- Future premium tools

**Enforcement today:** `app/(tabs)/breathe.tsx` filters techniques where `pro: true` unless `unlockedPro` is set in `useUserStore`.

### IAP implementation (placeholder)

Purchase handling is stubbed in **`app/paywall.tsx`** — `onPurchase` shows an alert (“Coming Soon”). Wire real IAP in:

1. `app/paywall.tsx` — call store purchase APIs and handle success/cancel
2. `useUserStore.setUnlockedPro(true)` — on successful purchase
3. Optional: restore purchases entry in `src/components/SettingsModal.tsx`

Use **Google Play Billing** (Android-first) and **App Store** APIs via `expo-in-app-purchases` or a supported alternative when ready for production.

---

## Roadmap

### V1 (current)

- Dual-mode UX: crisis home + companion home with mode toggle
- Onboarding (adult / teen selection)
- Breathing session engine with animated orb and haptics
- Technique library (4 free + 3 Pro)
- 5-4-3-2-1 grounding exercise
- Pre-Event Mode wizard and multi-step protocol (breathe → ground → affirm → intention)
- Mood tracking, weekly chart, journal tab with check-in composer
- Streak tracking and milestone badges
- Morning brief screen (mood-based insights)
- Settings modal (notifications toggles, export, paywall link)
- Offline persistence via AsyncStorage
- Paywall UI (IAP not connected)
- Unit tests for core logic in `__tests__/pausd.test.ts`

### V2 (planned)

- **Nervous System Forecast** — predictive insights from patterns
- **Google Health Connect integration**
- Sleep, HRV, and steps data correlation with mood and sessions

---

## Contributing

1. **Fork** the repository and create a branch from `main`.
2. **Follow existing conventions** — TypeScript, Expo Router file routes, Zustand for state, tokens from `src/constants/theme.ts`.
3. **Keep changes focused** — one feature or fix per pull request.
4. **Test logic** — add or update tests in `__tests__/pausd.test.ts` for pure functions.
5. **Run the app** — `npx expo start --clear` and verify on Android (primary) before opening a PR.
6. **Do not commit secrets** — no API keys, keystore files, or credentials.

Open an issue to discuss large changes before significant refactors.

---

## License

MIT

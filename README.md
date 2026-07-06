<div align="center">

<img src="./assets/icon.png" alt="Pausd icon" width="96" height="96" />

# Pausd

**A calm you can carry — offline mindfulness for the moment you need it most.**

[![React Native](https://img.shields.io/badge/React%20Native-0.81.5-61DAFB?logo=react&logoColor=black&labelColor=20232a)](https://reactnative.dev)
[![Expo](https://img.shields.io/badge/Expo-SDK%2054-000020?logo=expo&logoColor=white)](https://expo.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](#license)
[![Platform](https://img.shields.io/badge/Platform-Android%20%7C%20iOS-lightgrey?logo=android&logoColor=white)](#getting-started)

</div>

---

Pausd is a React Native mental clarity app for the moment stress hits — and for the daily habit of checking in before it does. It runs entirely on-device: **no backend, no account, no sign-up**, and a **one-time purchase** instead of a subscription. Swipe between **Crisis mode**, a full-screen 60-second reset for when you're overwhelmed, and **Companion mode**, a calmer daily home for mood check-ins, breathing practice, and streaks.

## 📱 Preview

<!-- Drop real screenshots into docs/screenshots/ and update the paths below (e.g. docs/screenshots/companion-home.png) -->

| Companion Home | Crisis Mode | Breathing Session | Journal & Mood |
|:---:|:---:|:---:|:---:|
| <img src="docs/screenshots/companion-home.png" width="200" alt="Companion home screen" /> | <img src="docs/screenshots/crisis-mode.png" width="200" alt="Crisis mode screen" /> | <img src="docs/screenshots/breathing-session.png" width="200" alt="Breathing session screen" /> | <img src="docs/screenshots/journal-mood.png" width="200" alt="Journal and mood tracking screen" /> |
| Mood check-in, streaks & trends | 60-second guided reset | Animated breathing orb | Weekly mood chart & entries |

## ✨ Key Features

**Crisis mode** — for right now

- One-tap 60-second guided breathing, no setup or menus in the way
- 5-4-3-2-1 grounding exercise to interrupt a spiral
- Time-of-day aware messaging that meets you where you are
- One tap to drop straight into the journal or back into Companion mode

**Companion mode** — for the long game

- Daily mood check-in with five expressive tap-to-log faces
- 7-day mood chart with bar/line toggle and trend insights
- Streak tracking with milestone badges to build the habit
- A library of breathing techniques, from Box Breathing to Wim Hof
- Journal tab for check-ins and notes, all stored locally

## 🛠️ Tech Stack

| Category | Technology |
|---|---|
| Framework | React Native 0.81.5 |
| Platform tooling | Expo SDK 54 (`expo` ~54.0.33) |
| Navigation | Expo Router 6 (file-based routing) |
| Language | TypeScript 5.9 (strict mode) |
| State management | Zustand 5 |
| Local persistence | `@react-native-async-storage/async-storage` |
| Graphics | `react-native-svg`, `react-native-reanimated` |
| Fonts | `@expo-google-fonts/dm-sans` |
| Haptics & notifications | `expo-haptics`, `expo-notifications` |
| Testing | Jest |

<details>
<summary><strong>📂 Project Structure</strong> (click to expand)</summary>

```
pausd/
├── app/                     # Expo Router screens and layouts
│   ├── (tabs)/              # Bottom-tab routes: Home, Breathe, Journal
│   ├── onboarding/          # First-run onboarding flow
│   ├── session.tsx          # Guided breathing session
│   ├── grounding.tsx        # 5-4-3-2-1 grounding exercise
│   ├── pre-event.tsx        # Pre-event protocol wizard
│   ├── paywall.tsx          # One-time purchase screen
│   └── _layout.tsx          # Root stack layout
├── src/
│   ├── components/          # Breathing orb, mood faces, charts, cards, icons
│   ├── constants/           # Theme tokens, breathing techniques, copy
│   ├── store/                # Zustand stores (user, mood, journal, streak, mode)
│   ├── utils/                 # Pure helpers (dates, streaks, notifications)
│   └── types/                # Shared TypeScript interfaces
├── assets/                  # App icon, splash, favicon
├── __tests__/               # Jest unit tests (pure logic)
├── app.json                 # Expo configuration
├── babel.config.js
├── metro.config.js
└── tsconfig.json
```

</details>

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm
- Expo CLI (no global install needed — used via `npx expo`)
- Android emulator/device or [Expo Go](https://expo.dev/go) for quick testing

### Installation

```bash
git clone <repository-url>
cd pausd
npm install
```

### Run it

```bash
npx expo start --clear
```

Then scan the QR code with **Expo Go**, or run a native build directly:

```bash
npm run android   # expo run:android
npm run ios       # expo run:ios
npm run web       # expo start --web
```

## 🧪 Testing

Unit tests live in `__tests__/pausd.test.ts` and cover pure logic only — no renderer, no device required.

```bash
npx jest
```

**21 passing tests** covering time-aware home screen messages, streak logic, breathing session duration formatting, and mood tracking.

> **Note:** Jest isn't yet listed in `package.json` devDependencies — install it first with `npm install --save-dev jest @types/jest ts-jest` (plus a minimal `jest.config.js`) before running the suite.

## 🗺️ Roadmap

- Connect real in-app purchase flow for the Pro unlock
- Enforce the Pre-Event Mode paywall gate
- Nervous System Forecast — predictive insights from mood patterns
- Google Health Connect integration (sleep, HRV, steps correlation)

## License

Distributed under the **MIT License**. See [`LICENSE`](./LICENSE) for details.

---

<div align="center">

Built with care for anyone who needs sixty seconds to breathe.

</div>

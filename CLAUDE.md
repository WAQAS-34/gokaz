# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Start dev server (choose platform)
npx expo start
npx expo start --ios
npx expo start --android
npx expo start --web

# Install dependencies
npm install

# Prebuild native projects (needed after adding native modules)
npx expo prebuild
```

There is no test suite or lint script configured.

## Environment Variables

Copy `.env` and populate the following before running:

```
EXPO_PUBLIC_FIREBASE_API_KEY
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN
EXPO_PUBLIC_FIREBASE_PROJECT_ID
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
EXPO_PUBLIC_FIREBASE_APP_ID
EXPO_PUBLIC_MAPBOX_TOKEN
```

All env vars use the `EXPO_PUBLIC_` prefix so they are inlined at build time by Expo.

## Architecture

**Gokaz** is an Expo (React Native + Web) ride-hailing app for Guadeloupe with three user roles: `client`, `driver`, and `admin`.

### Navigation

`RootNavigator` (`src/navigation/RootNavigator.tsx`) is a hand-rolled string-based router — no React Navigation stack is used. Each screen receives `onNavigate(screenName)` as a prop and calls it to move between screens. Auth state drives the initial redirect: unauthenticated → `login`, driver → `driver`, admin → `admin`, client → `home`.

### State

Global state lives in a single Zustand store (`src/store/useAppStore.ts`) holding `user`, `driver`, `currentRide`, and `isLoading`. The `useAuth` hook (`src/hooks/useAuth.ts`) bootstraps Firebase's `onAuthStateChanged` listener and hydrates the store — it must be called once at the top of the navigation tree.

### Backend: Firebase

- **Auth**: email/password via Firebase Auth, with `AsyncStorage` persistence on native and `browserLocalPersistence` on web.
- **Firestore collections**: `users` (all roles), `drivers` (parallel doc created on driver registration with `approvalStatus: 'pending'`).
- **Storage**: used for driver document uploads (`DriverDocuments`).
- All Firebase access is wrapped in `src/services/firebase/`.

### Maps

`MapView` (`src/components/MapView/`) uses platform extensions: `MapView.native.tsx` renders `@rnmapbox/maps` on iOS/Android; `MapView.tsx` is the web fallback (react-map-gl). The `index.ts` always re-exports the native variant — Metro resolves `.native.tsx` automatically. Mapbox Search Box API (suggestions + retrieve two-step) and Directions API (driving-traffic profile) are called directly from `src/services/mapbox.ts`. The default camera center is set to Guadeloupe (`[-61.5509, 16.1765]`).

### Ride Flow (client)

`RideScreen` (`src/screens/client/RideScreen/`) manages a three-step state machine internally: `booking → searching → driverFound`. Each step is its own component under `steps/`. Driver matching is currently mocked with a timer.

### Pricing

Fares are calculated from constants in `src/constants/business.ts`: base fare `6 €`, `1.80 €/km`, minimum `7.50 €`, platform fee `20 %`. Pricing logic lives in `src/utils/pricing.ts`.

### Theming

`src/constants/theme.ts` exports `C` (colors), `F` (Poppins font variants), `SPACING`, and `RADIUS`. Use these everywhere — no inline color literals. Primary brand color is `#6C1DC7` (purple). Font loading is handled by `useFonts` (`src/hooks/useFonts.ts`) using `@expo-google-fonts/poppins`.

### Path Aliases

`@/` maps to `src/` (configured in `babel.config.js` via `babel-plugin-module-resolver` and in `tsconfig.json`). Always use `@/` imports instead of relative paths.

# Gokaz

Ride-hailing mobile app for Guadeloupe, built with Expo (React Native + Web) and Firebase. The app covers the full ride lifecycle — from booking to payment — across three user roles.

## Roles

### Client
Books rides by searching for a pickup and destination address. Sees estimated fare and ETA before confirming. Tracks the driver on a live map once a ride is accepted, and rates the driver after completion.

### Driver
Registers through an onboarding flow (vehicle info + document upload). Their account starts as **pending** until an admin approves it. Once approved, they can go online, see nearby ride requests, accept them, and navigate through the ride steps (en route to pickup → in progress → completed). Earnings and ratings are tracked per session.

### Admin
Accesses a dashboard to monitor platform stats (active clients, drivers, pending approvals, rides completed today, daily revenue) and approves or rejects driver registrations.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Mobile / Web | Expo 54 (React Native 0.81 + react-native-web) |
| Language | TypeScript |
| State | Zustand |
| Backend | Firebase (Auth, Firestore, Storage, Cloud Functions) |
| Maps | Mapbox — `@rnmapbox/maps` on native, `react-map-gl` on web |
| Fonts | Poppins via `@expo-google-fonts/poppins` |

---

## Prerequisites

- Node.js 18+
- Expo CLI (`npm install -g expo-cli` or use `npx expo`)
- Firebase CLI (`npm install -g firebase-tools`)
- A Firebase project with **Auth**, **Firestore**, and **Storage** enabled
- A Mapbox account with a public token (for the app) and a secret token (for Cloud Functions)

---

## Environment Setup

### 1. App environment — `.env`

Create a `.env` file at the project root:

```env
EXPO_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project_id.firebasestorage.app
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
EXPO_PUBLIC_FIREBASE_APP_ID=your_firebase_app_id

# Mapbox public token (used directly on web, proxied via Functions on native)
EXPO_PUBLIC_MAPBOX_TOKEN=pk.your_mapbox_public_token

# Set to true to route Firebase Function calls to the local emulator
EXPO_PUBLIC_LOCAL=true

# Your machine's local IP address (not localhost — the device/simulator needs to reach it)
EXPO_PUBLIC_EMULATOR_HOST=192.168.x.x
```

All `EXPO_PUBLIC_` variables are inlined at build time by Expo and are safe for non-secret values only.

### 2. Functions secrets — `functions/.secret.local`

Cloud Functions use a **secret** Mapbox token (server-side only, never exposed to the client). Create `functions/.secret.local`:

```env
MAPBOX_TOKEN=sk.your_mapbox_secret_token
```

This file is read by the Firebase emulator at runtime and is never deployed — keep it out of version control (it is already in `.gitignore`).

---

## Installation

```bash
# Install app dependencies
npm install

# Install Functions dependencies
cd functions && npm install && cd ..
```

---

## Running Locally

### Start the Firebase Functions emulator

The app proxies all Mapbox API calls (search, directions, reverse geocode) through Cloud Functions to keep the secret token off the client. You need the emulator running for these features to work locally.

```bash
# From the project root
firebase emulators:start --only functions
```

The Functions emulator starts on port **5001** (configured in `firebase.json`). Make sure `EXPO_PUBLIC_LOCAL=true` and `EXPO_PUBLIC_EMULATOR_HOST` point to your machine's LAN IP in `.env` so the app (running on a physical device or simulator) can reach it.

### Start the Expo dev server

```bash
# Interactive menu (scan QR with Expo Go, doesn't work with mapbox)
npx expo start

# Instead target a specific platform directly
npx expo run:ios
npx expo run:android
```

---

## Firestore Composite Indexes

The admin stats panel queries completed rides by date, which requires a composite index on the `rides` collection (`status ASC`, `createdAt ASC`). If the index is missing, ride and earnings stats will show `0` while user and driver counts remain correct.

To create it: open the app as admin, check the console/Metro logs for a Firebase error message — it includes a direct link to create the index in the Firebase console with one click.

---

## Project Structure

```
gokaz/
├── src/
│   ├── screens/
│   │   ├── admin/          # Admin dashboard
│   │   ├── client/         # Client home, ride booking, rating
│   │   ├── driver/         # Driver dashboard, onboarding, ride steps
│   │   └── auth/           # Login, register
│   ├── navigation/         # RootNavigator (string-based, no React Navigation)
│   ├── services/
│   │   ├── firebase/       # Auth, Firestore queries, admin & ride services
│   │   └── mapbox.ts       # Mapbox Function call wrappers
│   ├── store/              # Zustand global store (user, driver, currentRide)
│   ├── hooks/              # useAuth, useFonts
│   ├── constants/          # theme.ts (C, F, SPACING, RADIUS), business.ts
│   ├── utils/              # pricing, distance helpers
│   └── types/              # Shared TypeScript types
├── functions/
│   └── src/
│       ├── index.ts        # Re-exports all Cloud Functions
│       └── mapbox.ts       # Mapbox proxy functions (search, retrieve, route, reverse geocode)
└── firebase.json           # Emulator config (Functions on port 5001)
```

---

## Pricing

Fares are calculated client-side from constants in `src/constants/business.ts`:

| Parameter | Value |
|---|---|
| Base fare | 6.00 € |
| Per kilometre | 1.80 € |
| Minimum fare | 7.50 € |
| Platform fee | 20 % |
| Standard multiplier | ×1.0 |
| Comfort multiplier | ×1.5 |
| XL multiplier | ×2.1 |

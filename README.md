# TVP Ground

Mobile app for booking football and cricket slots at the Thiruvegappura Panchayat Ground, Palakkad.

Built with Expo (SDK 58), Expo Router, and React Native.

## Screens

- **Welcome / Landing** (`src/app/index.tsx`) — hero, today's ground availability, facility highlights, and contact details.

## Get started

```bash
npm install
npx expo start
```

Open the app on Android, iOS, or the web from the Expo CLI. Requires Node.js 22.13+.

## Project structure

```text
src/
  app/                 Expo Router screens and root layout
  components/
    ui/                Shared primitives (icons, status pills)
    welcome-landing/   Welcome / Landing screen sections
  constants/theme.ts   Design tokens (colors, typography, spacing, layout)
  hooks/               Shared hooks
assets/
  images/              App icons, splash assets, and the hero photo
```

## Scripts

- `npm run start` — start the Expo dev server
- `npm run android` — open on Android
- `npm run ios` — open on iOS
- `npm run web` — open in the browser
- `npm run lint` — run Expo lint

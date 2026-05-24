# Precious Metals Tracker

A sleek, dark-themed React Native application built with **Expo** and **Expo Router** that tracks real-time spot prices for precious metals (Gold, Silver, Platinum, and Palladium) in INR.

## 🌟 Features

- **Live Spot Prices**: Tracks real-time prices for Gold (XAU), Silver (XAG), Platinum (XPT), and Palladium (XPD).
- **Purity Breakdown**: Automatically calculates and displays price per gram for 24K, 22K, and 18K purities.
- **Detailed Market Data**: View today's trading session details (Day High, Day Low, Open) and previous session changes (Previous Close, Change %, Value Change).
- **Resilient Data Fetching**: Includes pull-to-refresh, periodic background updates, and graceful error handling that preserves cached data if offline.
- **Offline / Mock Mode**: Includes a built-in mock data mode for development, allowing UI testing without exhausting API rate limits.
- **Modern Navigation**: Utilizes file-based routing via Expo Router for seamless screen transitions.

## 🛠️ Tech Stack

- **Framework**: [React Native](https://reactnative.dev/) & [Expo](https://expo.dev/)
- **Navigation**: [Expo Router](https://docs.expo.dev/router/introduction/) (File-based routing)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Data API**: [Metals.dev API](https://metals.dev/)

## 📂 Project Structure

```text
src/
├── app/                  # Expo Router file-based screens
│   ├── _layout.tsx       # Root layout and global native stack configuration
│   ├── index.tsx         # Home screen displaying all metal cards
│   └── metal/
│       └── [key].tsx     # Dynamic detail screen for individual metals
├── component/            # Reusable UI components
│   └── metalCard.tsx     # Card component displaying a metal's summary
└── services/             # Core logic and external integrations
    └── metalApi.ts       # API fetchers, data transformers, and mock data logic
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or newer recommended)
- npm, yarn, or pnpm
- Expo Go app installed on your physical iOS/Android device (or an emulator setup)

### Installation

1. Clone the repository and navigate into the project directory:
   ```bash
   cd simplifyLearn
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the Expo development server:
   ```bash
   npx expo start
   ```

4. Open the app:
   - Scan the QR code in the terminal using your phone's camera (iOS) or Expo Go app (Android).
   - Press `i` to open in iOS Simulator.
   - Press `a` to open in Android Emulator.

## ⚙️ Configuration & API

The app fetches data from the `metals.dev` API. Configuration is located in `src/services/metalApi.ts`.

- **Development Mocking**: Set `const USE_MOCK = true;` in `metalApi.ts` to use simulated data. This is highly recommended during UI development to prevent hitting API rate limits.
- **API Key**: If you plan to deploy this or use the live API heavily, replace the `API_KEY` constant in `metalApi.ts` with your own key from Metals.dev.

## 📜 License

This project is licensed under the MIT License.
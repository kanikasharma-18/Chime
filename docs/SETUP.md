# Chime Setup Guide

This guide covers setting up, running, and troubleshooting the **Chime** React Native Expo application.

---

## 1. Prerequisites

- **Node.js**: Active LTS or newer (verified in this workspace with Node `v25.8.1`).
- **npm**: Included with Node.js (verified with npm `11.11.0`).
- **Git**: For cloning the repository.
- **iOS Simulator (macOS only)**: Xcode installed with an iOS Simulator runtime configured.
- **Android Emulator (optional)**: Android Studio with an Android Virtual Device (AVD).
- **Physical Device (optional)**: Expo Go installed on iOS or Android (subject to Expo SDK 58 compatibility).

---

## 2. Repository & Dependency Setup

1. **Clone the repository**

   ```bash
   git clone https://github.com/kanikasharma-18/Chime.git
   cd Chime
   ```

2. **Install npm dependencies**

   ```bash
   npm install
   ```

3. **Verify Expo SDK dependency alignment (optional)**

   ```bash
   npx expo install --check
   ```

---

## 3. Project Scripts (`package.json`)

| Command | Underlying Script | Purpose |
| --- | --- | --- |
| `npm start` | `expo start` | Start Metro bundler and Expo Dev Tools CLI |
| `npm run ios` | `expo start --ios` | Start Metro and launch the app in the iOS Simulator |
| `npm run android` | `expo start --android` | Start Metro and launch the app on an Android emulator/device |

You can also produce a static iOS bundle export to verify bundling without launching a simulator:

```bash
npx expo export --platform ios
```

---

## 4. Running on iOS Simulator vs. Physical Device

### iOS Simulator (macOS)

1. Ensure Xcode and an iOS Simulator are installed.
2. Run:

   ```bash
   npm run ios
   ```

3. **Simulator notes**:
   - Photo Library selection works with built-in simulator photos (or images dragged onto the simulator).
   - Hardware camera is **not available** in the iOS Simulator; selecting **Take Photo** displays the handled `"Camera unavailable"` alert.

### Physical Device with Expo Go

1. Install **Expo Go** on your iOS or Android device (compatible with Expo SDK `~58.1.0`).
2. Ensure your computer and phone are on the same Wi-Fi network (or use `--tunnel` if your local network blocks peer connections).
3. Run:

   ```bash
   npm start
   ```

4. Scan the QR code shown in the terminal using the iOS Camera app or Expo Go (Android) to test camera capture, photo library permissions, and `AppState` background/foreground transitions on hardware.

---

## 5. Configuration Notes

- **App Entry Point**: `package.json` sets `"main": "index.js"`, which calls `registerRootComponent(App)`.
- **Permissions (`app.json`)**:
  - `expo-image-picker` is configured with custom `photosPermission` and `cameraPermission` messages and `"microphonePermission": false`.
  - If you build a standalone/development native binary (`npx expo prebuild` or EAS Build), these strings are injected into `Info.plist` / Android manifest automatically.
- **No Environment Variables**: No `.env` file, backend server, or API keys are needed; `DiscoverPeopleScreen` queries the public `https://jsonplaceholder.typicode.com/users` endpoint directly.

---

## 6. Troubleshooting

### Metro cache or stale bundle issues
Clear the Metro cache and restart Expo:

```bash
npx expo start --clear
```

### Dependency version warnings
Check and align package versions with the installed Expo SDK:

```bash
npx expo install --check
```

### Permission denied permanently during testing
If you denied Camera or Photo Library access and disabled re-prompting, Chime displays an **Open Settings** button via `Linking.openSettings()`. Enable the permission in the device/simulator Settings app and return to Chime.

### Discover People shows "Could not load people"
- Verify the simulator or device has internet access to `https://jsonplaceholder.typicode.com/users`.
- If a prior fetch succeeded, cached contacts remain visible from `@chime/discover-people-cache` with an inline **Retry** button.

### Resetting local persisted data (`AsyncStorage`)
To restore the initial 12 sample chats from `data/chats.json`, reset the default profile, and clear the Discover People cache:
- On iOS Simulator: uninstall the Expo Go / Chime app or use **Device -> Erase All Content and Settings...**.
- On Android Emulator: clear app storage for Expo Go / Chime in Android Settings.

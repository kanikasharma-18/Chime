# Chime Testing & Validation

This document outlines the testing strategy, automated/static validation performed on the repository, and the full functional test suite and manual checklist for **Chime**.

> **Status Transparency**: Static, dependency, syntax, and bundle-export checks were executed directly against the repository. Interactive runtime behavior on an iOS Simulator or physical device was **not** executed in this environment; all runtime test cases below are marked `Not Tested (Runtime)` until verified on a simulator or device.

---

## 1. Test Strategy

Testing is organized into three layers:

1. **Code Inspection**: Verification of navigation routes, state transitions, `AsyncStorage` recovery logic, `AppState` listeners, error handlers, permission flows, accessibility props, and `theme.js` styling consistency.
2. **Static & Build Validation**:
   - Expo SDK dependency compatibility (`npx expo install --check`)
   - Production iOS Metro/Babel bundling (`npx expo export --platform ios`)
   - JS/JSX syntax parsing (`@babel/parser`) and JSON validation (`data/chats.json`, `package.json`, `app.json`)
   - Git whitespace/diff hygiene (`git diff --check`)
3. **Manual Runtime Testing (Simulator / Physical Device)**: End-to-end verification of touch interactions, keyboard avoidance, `AsyncStorage` persistence across restarts, live API requests, and hardware camera/photo library integration.

---

## 2. Test Environment

| Item | Details |
| --- | --- |
| **Workspace OS** | macOS |
| **Node.js / npm** | Node `v25.8.1`, npm `11.11.0` |
| **Expo / React Native** | `expo ~58.1.0`, `react-native 0.88.1`, `react 19.3.0` |
| **Target Platforms** | iOS Simulator / Physical iOS or Android device via Expo Go |

---

## 3. Automated & Static Validation Results

| Check ID | Command / Method | Expected Result | Actual Result | Status |
| --- | --- | --- | --- | --- |
| `VAL-01` | `npx expo install --check` | Installed packages match Expo SDK `~58.1.0` | Output: `Dependencies are up to date` | **Passed** |
| `VAL-02` | `npx expo export --platform ios` | Metro compiles all modules and assets without bundling errors | Bundled `index.js` (873 modules) and exported to `dist` | **Passed** |
| `VAL-03` | `@babel/parser` across all 13 `.js` files + `node --check` on `theme.js`, `index.js` | Zero syntax or JSX parse errors | All 13 `.js` files parsed cleanly | **Passed** |
| `VAL-04` | `JSON.parse` on `data/chats.json`, `package.json`, `app.json` | Valid JSON structure | All 3 files parsed cleanly | **Passed** |
| `VAL-05` | `git diff --check` | No trailing whitespace or conflict markers | Exited with code 0 | **Passed** |

---

## 4. Functional Test Cases (Runtime Verification Suite)

These test cases correspond directly to the implemented features in `App.js`, `screens/`, and `components/`. Execute them on an iOS Simulator and/or physical device.

### A. Navigation & Lifecycle

| Test ID | Area | Steps | Expected Result | Status |
| --- | --- | --- | --- | --- |
| `TC-NAV-01` | Tab navigation | Switch between **Chats** and **Profile** tabs | Both tabs render with matching `YOUR MESSAGES` / `YOUR ACCOUNT` header hierarchy and active/inactive tab tint colors (`#2563EB` / `#667085`). | Not Tested (Runtime) |
| `TC-NAV-02` | Stack navigation | Tap a chat row on **Chats** -> tap Back -> tap **Discover** -> tap Back | Navigates smoothly between `ChatList`, `Chat`, and `DiscoverPeople`; `Chat` displays custom `ConversationHeader`. | Not Tested (Runtime) |
| `TC-NAV-03` | `AppState` resume | Open **Discover People**, background the app for > 5 minutes (or simulate stale cache), then return to foreground | `appResumeCount` increments in `App.js` and `DiscoverPeopleScreen` triggers a refresh when cache age exceeds `5 * 60 * 1000` ms. | Not Tested (Runtime) |

### B. Chats, Messaging, Reactions & Delivery Lifecycle

| Test ID | Area | Steps | Expected Result | Status |
| --- | --- | --- | --- | --- |
| `TC-MSG-01` | Sample chat list | Launch app fresh | 12 seeded conversations from `data/chats.json` appear, including unread badges and `"Project Group"` with sender names inside bubbles. | Not Tested (Runtime) |
| `TC-MSG-02` | Send text message | Open a chat, type `"Hello!"`, tap send (`➤`) | Message appears immediately as `Sending...`, transitions to `Sent` after ~600ms; `ChatsScreen` updates `lastMessage` and `time`. | Not Tested (Runtime) |
| `TC-MSG-03` | Simulated failure & retry | Type `fail` and tap send; once status shows `Failed`, tap **Retry** | First attempt transitions `Sending...` -> `Failed` with `Retry` link (`hitSlop={8}`). Tapping `Retry` transitions `Sending...` -> `Sent`. | Not Tested (Runtime) |
| `TC-MSG-04` | Message reactions | Tap `＋` below a message, pick `❤️`, reopen picker and tap `❤️` again | Selected emoji displays on the reaction button with primary border; tapping the same emoji removes the reaction. | Not Tested (Runtime) |
| `TC-MSG-05` | Empty new chat | Open a brand-new conversation from Discover People | Displays `"No messages yet"` and `"Say hello to <Name>."` centered above the composer. | Not Tested (Runtime) |

### C. Local Persistence & Restart Recovery

| Test ID | Area | Steps | Expected Result | Status |
| --- | --- | --- | --- | --- |
| `TC-PERS-01` | Chat persistence | Send messages and add reactions, force-close the app, and reopen | All sent messages, reactions, and newly started chats reload from `@chime/chats`. | Not Tested (Runtime) |
| `TC-PERS-02` | Interrupted send recovery | Force-close app immediately while a message is in `Sending...` state, then reopen | On reload, `loadChats()` converts any `'sending'` message to `'failed'` so the user can tap **Retry**. | Not Tested (Runtime) |
| `TC-PERS-03` | Profile persistence | Edit name, username, and bio; save; restart app | Updated values reload from `@chime/profile`. | Not Tested (Runtime) |

### D. Search, Discover People, API & Caching

| Test ID | Area | Steps | Expected Result | Status |
| --- | --- | --- | --- | --- |
| `TC-SRCH-01` | Chats search | Type `"biology"` or `"Aarav"` in **Search conversations**; tap a result while keyboard is open | Filters by chat name and message text; tapping result opens chat on first tap (`keyboardShouldPersistTaps="handled"`). Tap `×` to clear. | Not Tested (Runtime) |
| `TC-DISC-01` | API load & cache | Open **Discover People** online, go back, reopen within 5 minutes | Initial visit fetches 10 users from `jsonplaceholder.typicode.com/users` and shows `Last synced at ...`; revisit within 5 minutes uses cached data without re-fetching. | Not Tested (Runtime) |
| `TC-DISC-02` | Pull-to-refresh | Pull down on Discover People list | `RefreshControl` triggers `refreshPeople()`, updates list and `lastSyncedAt`. | Not Tested (Runtime) |
| `TC-DISC-03` | Offline error states | Disable network: (a) with empty cache, (b) with existing cache | (a) Full-screen `"Could not load people..."` with **Try again** button; (b) cached list stays visible with `"Refresh failed. Showing saved data."` and inline **Retry**. | Not Tested (Runtime) |
| `TC-DISC-04` | Search & start chat | Search `@Bret` or email in Discover People and tap **Chat** | Filters by name, `@username`, or email; tapping **Chat** creates or opens the matching conversation and persists it. | Not Tested (Runtime) |

### E. Profile Editing

| Test ID | Area | Steps | Expected Result | Status |
| --- | --- | --- | --- | --- |
| `TC-PROF-01` | Validation | Open **Edit profile**, clear name or username, tap **Save** | Displays `Alert` (`"Missing details"`, `"Please enter a name and username."`) and keeps modal open. | Not Tested (Runtime) |
| `TC-PROF-02` | Save & strip `@` | Enter `@newuser` in username, update bio, tap **Save** | Saves `newuser` without leading `@`, updates profile card immediately, and closes modal. | Not Tested (Runtime) |

### F. Device Hardware, Permissions & Media

| Test ID | Area | Steps | Expected Result | Status |
| --- | --- | --- | --- | --- |
| `TC-MED-01` | Gallery permission & pick | Tap `＋` -> **Photo Library** -> grant permission -> select an image | Thumbnail preview (`96x76`), filename, `"Not sent yet"`, and **Cancel** appear above composer. | Not Tested (Runtime) |
| `TC-MED-02` | Permission denial flow | Deny Photo Library or Camera permission | Shows **Permission needed** alert with **Try again** (when `canAskAgain` is true) or **Open Settings** (`Linking.openSettings()`). | Not Tested (Runtime) |
| `TC-MED-03` | Camera capture / simulator fallback | Tap `＋` -> **Take Photo** on physical device vs. iOS Simulator | Physical device opens camera and attaches photo preview; iOS Simulator shows `"Camera unavailable"` alert gracefully without crashing. | Not Tested (Runtime) |
| `TC-MED-04` | Send media & caption | With image preview visible, optionally type caption and tap send (`➤`) | Image renders inside `MessageBubble` with preserved aspect ratio; `ChatsScreen` displays `"Photo"` as `lastMessage`. | Not Tested (Runtime) |
| `TC-MED-05` | Invalid/broken image URI | Render a message with an unreachable/deleted local `uri` | `MessageBubble` `onError` displays `"Photo unavailable"` in readable `colors.secondaryText` on `colors.background`. | Not Tested (Runtime) |

### G. UI Responsiveness & Accessibility

| Test ID | Area | Steps | Expected Result | Status |
| --- | --- | --- | --- | --- |
| `TC-UI-01` | Safe areas & modal sheet | Inspect **Chats**, **Profile**, and **Edit profile** modal on notched iPhone | `Chats` and `Profile` respect top safe area without double bottom spacing above tab bar; Edit Profile bottom sheet touches bottom edge with safe-area padding inside `modalCard`. | Not Tested (Runtime) |
| `TC-UI-02` | Keyboard behavior | Open keyboard in `ChatScreen` and `ProfileScreen` modal | Composer and modal form stay visible above keyboard (`KeyboardAvoidingView`); interactive/drag dismissal works on scroll. | Not Tested (Runtime) |
| `TC-A11Y-01` | Accessibility labels | Inspect screen reader labels (VoiceOver / TalkBack) | Buttons (`AppButton`, `ChatItem`, `SearchBar` clear, `MessageBubble` reactions/retry, `ChatScreen` attachment/send/remove) expose `accessibilityRole` and descriptive `accessibilityLabel`s. | Code Inspected / Not Tested (Runtime) |

---

## 5. Known Testing Limitations

- No automated unit or UI test runner (e.g., Jest / React Native Testing Library / Detox) is configured in `package.json`.
- Hardware camera capture cannot be executed on the iOS Simulator and requires a physical iPhone or Android device.
- Temporary file URIs returned by `expo-image-picker` may become invalid if the app container cache is purged by the OS.

---

## 6. Manual Testing Checklist

- [ ] Launch app on iOS Simulator (`npm run ios`) and verify all 12 sample chats load cleanly.
- [ ] Switch between **Chats** and **Profile** tabs and confirm consistent headers and spacing.
- [ ] Search conversations, tap a match while keyboard is open, and clear search with `×`.
- [ ] Send a normal message, send `fail` and verify **Retry**, and toggle emoji reactions.
- [ ] Pick a photo from Photo Library, verify pre-send preview and **Cancel**, then send a photo with and without text.
- [ ] Test **Take Photo** on a physical device (and verify graceful fallback alert on iOS Simulator).
- [ ] Open **Discover People**, test search, pull-to-refresh, offline error/cache fallback, and starting a new chat.
- [ ] Background and resume the app on **Discover People** to verify `AppState` lifecycle handling.
- [ ] Edit and save Profile fields, then force-quit and relaunch to confirm `AsyncStorage` persistence for chats, profile, and Discover cache.

# Chime — Mobile Messaging Application: Project Report

---

## 1. Title

**Chime: A Cross-Platform Mobile Messaging Application Built with React Native and Expo**

---

## 2. Abstract

Chime is a cross-platform mobile messaging application built with React Native and Expo as a Mobile Application Development coursework project. The application implements a clean, component-driven messaging interface featuring conversation browsing, real-time-style message lifecycles, interactive emoji reactions, local data persistence via `AsyncStorage`, remote user discovery backed by a public REST API with timed caching, foreground app-lifecycle synchronization via `AppState`, profile management, and camera/gallery image messaging through `expo-image-picker`. This report documents the problem statement, architectural design, implementation details, validation results, limitations, and future enhancements based strictly on the finalized repository implementation.

---

## 3. Introduction

Modern mobile messaging applications combine several foundational mobile engineering patterns: responsive list rendering, hierarchical navigation, persistent offline storage, optimistic UI updates with failure recovery, remote API synchronization, and safe interaction with device hardware and permissions. Chime provides a focused, beginner-friendly yet complete mobile implementation of these patterns using React Native (`0.88.1`) and Expo (`~58.1.0`) without relying on unnecessary external frameworks or custom backend infrastructure.

---

## 4. Problem Statement

Building a reliable mobile messaging experience requires more than rendering static text bubbles. Key challenges addressed in Chime include:

- Structuring intuitive navigation across top-level tabs and nested conversation/discovery flows while respecting device safe areas and software keyboards.
- Keeping user conversations, reactions, profile edits, and discovered contacts persisted across app restarts.
- Providing immediate optimistic feedback during message sending, handling transient failures gracefully via retry mechanisms, and recovering interrupted sends on restart.
- Integrating remote user discovery without redundant network calls through timed local caching and app-lifecycle awareness.
- Requesting and handling device hardware permissions (camera and photo library) safely, including permanent denial recovery and pre-send media previews.

---

## 5. Project Objectives

1. Implement a cohesive, native-feeling messaging UI backed by a centralized design system (`theme.js`) and reusable components.
2. Build nested bottom-tab and native-stack navigation using React Navigation.
3. Persist conversations, user profile data, and remote contact caches locally with `AsyncStorage`.
4. Model a complete message delivery lifecycle (`sending`, `sent`, `failed`, and `Retry`) alongside interactive message reactions.
5. Integrate a remote REST API for discovering contacts with loading, error, offline-cache fallback, pull-to-refresh, and `AppState` resume checks.
6. Support selecting or capturing images with explicit permission handling, attachment previews, and aspect-ratio-preserving image bubbles.

---

## 6. Scope

### Included in Scope
- Two-tab root interface (**Chats** and **Profile**) with nested stack screens (**Chat** and **Discover People**).
- 12 seeded sample conversations (`data/chats.json`) covering both direct chats and a multi-sender group chat.
- Text messaging, emoji reactions, simulated delivery failures, retry handling, and local message persistence.
- Remote contact fetching from JSONPlaceholder, 5-minute caching, search/filtering, and creating new chat threads.
- Local profile viewing and editing via a modal bottom sheet.
- Camera and photo library selection, pre-send media preview, and image messages.

### Intentionally Out of Scope
- Push or local notifications and deep linking.
- Live backend server, WebSocket transport, authentication, or cloud media hosting.

---

## 7. Requirements

### Functional Requirements
- **FR1**: Users can view a list of conversations showing avatars, names, timestamps, unread counts, and last-message previews (including `"Photo"` for image messages).
- **FR2**: Users can search conversations by contact name or message body and open matching chats.
- **FR3**: Users can send text messages, see `Sending...` / `Sent` / `Failed` statuses, retry failed messages, and toggle emoji reactions.
- **FR4**: Users can attach images from the Photo Library or Camera, preview or cancel them prior to sending, and view sent images inline.
- **FR5**: Users can browse, search, and refresh people fetched from a remote API, view sync timestamps, and start new or existing chats.
- **FR6**: Users can view and edit their profile (`name`, `username`, `bio`) with input validation and local persistence.

### Non-Functional Requirements
- **NFR1 (Persistence & Recovery)**: Conversations, profile edits, and Discover cache survive app restarts; interrupted `'sending'` messages recover as `'failed'`.
- **NFR2 (Usability & Accessibility)**: Interactive controls meet touch-target guidelines (`minHeight: 44` or `hitSlop`), respect safe-area insets, handle keyboard overlap, and define accessibility roles/labels.
- **NFR3 (Fault Tolerance)**: Network errors, malformed `AsyncStorage` payloads, denied permissions, and invalid image URIs are handled without crashes.

---

## 8. Technology Stack

| Layer | Technology / Package | Version |
| --- | --- | --- |
| Core Runtime | React / React Native / Expo | `19.3.0` / `0.88.1` / `~58.1.0` |
| Navigation | `@react-navigation/native`, `bottom-tabs`, `native-stack` | `^7.5.2`, `^7.22.0`, `^7.21.1` |
| Native Screen Primitives | `react-native-screens`, `react-native-safe-area-context` | `~4.30.1`, `~5.11.1` |
| Local Persistence | `@react-native-async-storage/async-storage` | `2.2.0` |
| Device Media | `expo-image-picker` | `~58.0.10` |
| Remote Demo API | JSONPlaceholder (`/users`) | REST / JSON |

---

## 9. System Architecture

Chime follows a modular component-based architecture centered on `App.js`:

- **Root Shell (`App`)**: Wraps the app in `SafeAreaProvider` and `NavigationContainer`, monitors `AppState` transitions to increment `appResumeCount`, and hosts `Tab.Navigator` (`Chats` and `Profile`).
- **Chat Domain (`ChatsStackNavigator`)**: Owns the `chats` array, handles `AsyncStorage` hydration and persistence (`@chime/chats`), executes `handleSendMessage`, `handleReactionChange`, and `handleStartChat`, and routes between `ChatList`, `Chat`, and `DiscoverPeople`.
- **Feature-Scoped State**: `DiscoverPeopleScreen` manages its remote API fetch/cache lifecycle (`@chime/discover-people-cache`), while `ProfileScreen` manages user identity state (`@chime/profile`).

For detailed architecture and Mermaid diagrams, refer to [ARCHITECTURE.md](ARCHITECTURE.md).

---

## 10. Application Design

Visual consistency is enforced via `theme.js`, which defines a cohesive light palette (`#2563EB` primary accent, `#F4F6FA` canvas background, `#FFFFFF` cards, `#172033` primary text, `#667085` secondary text, `#E4E8EF` dividers, `#16834A` online/success green, and a 5-color `avatarPalette`), a 4px-based spacing scale, 5 typographic sizes (`12` to `26`), and standardized border radii (`12` for controls, `18` for cards and bubbles).

Reusable components (`AppButton`, `Avatar`, `ChatItem`, `ChatList`, `MessageBubble`, `SearchBar`) encapsulate UI patterns and pressed-state micro-interactions so screens remain concise and consistent.

---

## 11. Implementation Details

- **Messaging & Retry (`App.js`, `ChatScreen.js`, `MessageBubble.js`)**: Outgoing messages receive a unique ID (`${now.getTime()}-${nextMessageId.current++}`), start with `deliveryStatus: 'sending'` and `sendAttempts: 1`, and resolve after 600ms. Messages whose trimmed text is `'fail'` fail on attempt 1 so the `Retry` workflow can be demonstrated deterministically.
- **Reactions (`MessageBubble.js`)**: Each message exposes a `＋` reaction toggle opening a 5-emoji bar (`❤️`, `😂`, `👍`, `😮`, `😢`). Selecting an already-active emoji clears the reaction (`null`).
- **Search (`ChatsScreen.js`, `DiscoverPeopleScreen.js`, `SearchBar.js`)**: Filtering runs synchronously on normalized lowercase queries with `keyboardShouldPersistTaps="handled"` on result lists.
- **Profile Editing (`ProfileScreen.js`)**: Uses a slide-up translucent `Modal` containing a `KeyboardAvoidingView` + `ScrollView` bottom sheet padded with `useSafeAreaInsets().bottom`, stripping leading `@` characters from usernames and validating non-empty `name` and `username`.

---

## 12. Data Management and Persistence

Three distinct `AsyncStorage` namespaces isolate persisted domains:

1. **`@chime/chats`**: Serializes all conversations. On startup, `loadChats()` validates the array, transitions interrupted `'sending'` messages to `'failed'`, and merges any missing sample conversations from `data/chats.json`.
2. **`@chime/discover-people-cache`**: Stores `{ users, lastSyncedAt }` for offline fallback and 5-minute cache freshness checks (`CACHE_FRESHNESS_MS = 300000`).
3. **`@chime/profile`**: Stores `{ name, username, bio }` with validation and fallback to `DEFAULT_PROFILE`.

---

## 13. API Integration

`DiscoverPeopleScreen.js` fetches users from `https://jsonplaceholder.typicode.com/users` using the built-in `fetch` API. `normalizePeople()` validates the response array and maps each item to `{ id, name, username, email, city }` with safe fallback strings. Requests are deduplicated via `isFetchingRef` and automatically triggered on focus or foreground resume (`appResumeCount`) only when the cache is absent or older than 5 minutes.

---

## 14. Media and Device Integration

Camera and photo library access is powered by `expo-image-picker` and configured in `app.json`. `ChatScreen.js` prompts the user via an `Alert` to pick **Photo Library** or **Take Photo**, requests the corresponding runtime permission, and handles denials with either **Try again** (`canAskAgain: true`) or **Open Settings** (`Linking.openSettings()`). Selected assets populate a pre-send preview strip above the composer and render inside `MessageBubble` with aspect-ratio clamping and error-state fallbacks (`Preview unavailable` / `Photo unavailable`).

---

## 15. Testing and Validation

Static and build validation performed on the finalized repository verified:

- Expo dependency alignment (`npx expo install --check`: `Dependencies are up to date`).
- Full iOS production bundling (`npx expo export --platform ios`: 873 modules bundled cleanly to `dist/`).
- Syntax and JSON parsing across all 13 `.js` source files and 3 JSON files.
- Git diff hygiene (`git diff --check` exited cleanly).

Interactive runtime tests (simulator/device UI flows, hardware camera, live network requests, and `AsyncStorage` restarts) are documented with test IDs (`TC-NAV-*`, `TC-MSG-*`, `TC-PERS-*`, `TC-SRCH-*`, `TC-DISC-*`, `TC-PROF-*`, `TC-MED-*`, `TC-UI-*`, `TC-A11Y-*`) and marked `Not Tested (Runtime)` in [TESTING.md](TESTING.md).

---

## 16. Results

The resulting application delivers a cohesive, well-structured mobile messaging prototype covering navigation, shared theming, local persistence, remote API caching, `AppState` awareness, media attachments, and error recovery in a clean Expo codebase. All static and iOS bundle export checks pass without warnings or errors.

---

## 17. Limitations

- Messaging delivery and failure states are simulated locally via `setTimeout` rather than connected to a real-time server.
- Media attachments store temporary local file URIs rather than cloud-hosted URLs.
- Push notifications, local notifications, and deep linking are not implemented.
- Camera capture cannot run on the iOS Simulator and requires physical hardware.
- Unread counts on sample chats are static until conversation read-state tracking is added.

---

## 18. Future Scope

- Integrate a real-time backend (Firebase Firestore or WebSockets) and cloud media storage.
- Add push notifications and deep linking to specific conversation routes.
- Implement automatic read-receipt / unread-count clearing, typing indicators, and dark-mode palette support.
- Add automated Jest / React Native Testing Library unit and integration test suites.

---

## 19. Conclusion

Chime successfully demonstrates core cross-platform mobile development principles using React Native and Expo. By pairing a clean component hierarchy and design system with resilient local persistence, timed API caching, lifecycle awareness, and permission-safe media handling, the project fulfills its academic mobile application development goals while maintaining a straightforward, extensible codebase.

---

## 20. References

1. Expo Documentation — ImagePicker & App Configuration: https://docs.expo.dev/versions/latest/sdk/imagepicker/
2. React Navigation Documentation — Tab & Native Stack Navigators: https://reactnavigation.org/docs/getting-started
3. React Native AsyncStorage Documentation: https://react-native-async-storage.github.io/async-storage/
4. React Native `AppState` API Reference: https://reactnative.dev/docs/appstate
5. JSONPlaceholder Free Fake REST API: https://jsonplaceholder.typicode.com/

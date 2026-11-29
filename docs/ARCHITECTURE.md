# Chime Architecture

This document describes the technical architecture of **Chime** as implemented in the repository (`App.js`, `screens/`, `components/`, `data/`, and `theme.js`).

---

## 1. Application Overview

Chime is a single-codebase React Native application managed with Expo (`index.js` registers `App` via `registerRootComponent`). State is intentionally kept lightweight using React hooks (`useState`, `useEffect`, `useRef`, `useCallback`, `useLayoutEffect`) without external global state libraries, backed by `@react-native-async-storage/async-storage` for persistence.

---

## 2. Navigation Hierarchy

Navigation is configured in `App.js` using `@react-navigation/bottom-tabs` at the root and `@react-navigation/native-stack` nested inside the `Chats` tab:

- `SafeAreaProvider` wraps `NavigationContainer`.
- `Tab.Navigator` (`backBehavior="history"`, `headerShown: false`) defines two tabs:
  - `Chats`: renders `ChatsStackNavigator`, passing `appResumeCount`.
  - `Profile`: renders `ProfileScreen`.
- `ChatsStackNavigator` (`Stack.Navigator`) defines three stack screens:
  - `ChatList` (`headerShown: false`): renders `ChatsScreen`.
  - `Chat` (`title: 'Conversation'`, dynamically replaced by `ConversationHeader`): renders `ChatScreen`.
  - `DiscoverPeople` (`title: 'Discover People'`): renders `DiscoverPeopleScreen`.

Custom tab icons (`ChatTabIcon` and `ProfileTabIcon`) are built with React Native `View` geometry in `App.js` without requiring an icon font dependency.

```mermaid
flowchart TD
    Root["SafeAreaProvider / NavigationContainer"] --> TabNav["Tab.Navigator (backBehavior: history)"]
    TabNav --> ChatsTab["Tab: Chats (ChatsStackNavigator)"]
    TabNav --> ProfileTab["Tab: Profile (ProfileScreen)"]
    ChatsTab --> ChatList["Stack: ChatList (ChatsScreen)"]
    ChatsTab --> Chat["Stack: Chat (ChatScreen)"]
    ChatsTab --> Discover["Stack: DiscoverPeople (DiscoverPeopleScreen)"]
    ChatList -- "Select conversation" --> Chat
    ChatList -- "Tap Discover" --> Discover
    Discover -- "Tap Chat (navigation.push)" --> Chat
```

---

## 3. Screen Responsibilities

| Screen | File | Responsibilities |
| --- | --- | --- |
| **Chats** | `screens/ChatsScreen.js` | Displays `YOUR MESSAGES` / `Chats` header, `Discover` navigation button, `SearchBar`, and filtered `ChatList`. Filters chats by `chat.name` or any `message.text`. |
| **Chat** | `screens/ChatScreen.js` | Renders custom `ConversationHeader` (avatar + online/offline dot), scrollable `MessageBubble` list (or empty conversation prompt), media attachment preview bar, `expo-image-picker` camera/gallery modal alerts, and `KeyboardAvoidingView` message composer. |
| **Discover People** | `screens/DiscoverPeopleScreen.js` | Loads and caches users from `jsonplaceholder.typicode.com/users`, syncs on focus/app resume if stale (> 5 minutes), supports pull-to-refresh and search (`name`, `@username`, `email`), handles loading/error/retry states, and triggers `onStartChat`. |
| **Profile** | `screens/ProfileScreen.js` | Loads and displays locally persisted user profile (`name`, `username`, `bio`) and static demo phone number (`+1 (555) 013-2048`), with a bottom-sheet `Modal` to edit and save profile fields. |

---

## 4. Reusable Components

| Component | File | Purpose |
| --- | --- | --- |
| `AppButton` | `components/AppButton.js` | Primary (`colors.primary` fill) and secondary (`colors.card` + `colors.divider` border) button with `minHeight: 44`, disabled state, and press scale/opacity feedback. |
| `Avatar` | `components/Avatar.js` | Circular avatar rendering either `imageSource` or up to 2 uppercase initials tinted deterministically from `colors.avatarPalette`. |
| `ChatItem` | `components/ChatItem.js` | Pressable card showing `Avatar`, contact/group `name`, `time`, last message or `"Photo"` fallback, and `unreadCount` badge (`99+` cap). |
| `ChatList` | `components/ChatList.js` | `FlatList` of `ChatItem` rows with `keyboardShouldPersistTaps="handled"`, `keyboardDismissMode="on-drag"`, and `EmptyChatsState` for empty/no-search-match cases. |
| `MessageBubble` | `components/MessageBubble.js` | Renders incoming/outgoing bubbles, optional group `sender` label, aspect-ratio-constrained `Image` (`Photo unavailable` fallback), caption text, `timestamp`, outgoing delivery status + `Retry` button, and toggleable emoji reaction picker. |
| `SearchBar` | `components/SearchBar.js` | Search input with custom magnifying-glass `View` icon, primary focus border highlight, and `×` clear button. |

---

## 5. Theme and Design System

All visual tokens live in `theme.js`:

- **Colors (`colors`)**: `primary` (`#2563EB`), `primarySoft` (`#EFF6FF`), `background` (`#F4F6FA`), `card` (`#FFFFFF`), `surfaceMuted` (`#F8FAFC`), `text` (`#172033`), `secondaryText` (`#667085`), `divider` (`#E4E8EF`), `success` (`#16834A`), `onPrimary` (`#FFFFFF`), `failure` (`#FECACA`), and 5 `avatarPalette` pairs.
- **Spacing (`spacing`)**: `xs: 4`, `sm: 8`, `md: 12`, `base: 16`, `lg: 20`, `xl: 24`, `xxl: 32`.
- **Typography (`fontSizes`, `fontWeights`)**: `caption: 12`, `bodySmall: 14`, `body: 16`, `sectionHeading: 20`, `screenHeading: 26`; weights `'400'`, `'500'`, `'600'`, `'700'`.
- **Radii (`radii`)**: `control: 12`, `card: 18`, `bubble: 18`.

---

## 6. State Management & Data Structures

### Chat State (`ChatsStackNavigator` in `App.js`)
`ChatsStackNavigator` owns `chats` (seeded from `data/chats.json`), `isLoading`, and `isStorageReady`.

Each chat object follows this shape:

```json
{
  "id": "1",
  "remoteUserId": "1",
  "name": "Aarav Mehta",
  "lastMessage": "See you in class tomorrow!",
  "time": "10:42 AM",
  "unreadCount": 2,
  "isOnline": true,
  "messages": [
    {
      "id": "1700000000000-0",
      "sender": "Maya",
      "text": "Hello",
      "media": {
        "uri": "file:///...",
        "assetId": null,
        "fileName": "photo.jpg",
        "fileSize": 12345,
        "mimeType": "image/jpeg",
        "width": 1200,
        "height": 900,
        "type": "image",
        "source": "gallery"
      },
      "isOwnMessage": true,
      "timestamp": "10:45 AM",
      "deliveryStatus": "sent",
      "sendAttempts": 1,
      "reaction": "👍"
    }
  ]
}
```

- `remoteUserId` is present on chats created from `DiscoverPeopleScreen` (`id: "person-${remoteUserId}"`). `isConversationForPerson` matches by `remoteUserId` first and falls back to case-insensitive `chat.name`.
- `sender` is optional and appears in group chats (e.g., `"Project Group"` in `data/chats.json`).
- `deliveryStatus` is `'sending'`, `'sent'`, or `'failed'` (existing seeded messages omit `deliveryStatus` and default to `'sent'` in `MessageBubble` when `isOwnMessage` is true).

### Message Sending & Retry Flow

```mermaid
sequenceDiagram
    participant User
    participant ChatScreen
    participant App as ChatsStackNavigator (App.js)
    participant Storage as AsyncStorage (@chime/chats)

    User->>ChatScreen: Tap Send (text and/or selectedMedia)
    ChatScreen->>App: onSendMessage(chatId, trimmedText, options)
    App->>App: Append message (deliveryStatus: "sending", sendAttempts: 1)
    App->>App: Update chat.lastMessage ("Photo" or text) & chat.time
    App-->>Storage: Save updated chats via useEffect
    Note over App: Simulated 600ms network delay (setTimeout)
    alt text === "fail" AND sendAttempts === 1
        App->>App: Set deliveryStatus = "failed"
        App-->>Storage: Persist failed status
        User->>ChatScreen: Tap Retry on failed bubble
        ChatScreen->>App: onSendMessage(chatId, text, { retryMessageId })
        App->>App: Set deliveryStatus = "sending", increment sendAttempts
        Note over App: After 600ms, sendAttempts > 1 -> "sent"
    else Normal delivery
        App->>App: Set deliveryStatus = "sent"
        App-->>Storage: Persist sent status
    end
```

---

## 7. Local Persistence (`AsyncStorage`)

Three `AsyncStorage` keys are used across the app:

| Key | Owner | Stored Data | Startup / Recovery Behavior |
| --- | --- | --- | --- |
| `@chime/chats` | `App.js` | Array of chat objects | Validates structure; marks any message left in `deliveryStatus === 'sending'` as `'failed'`; merges any missing sample chats from `data/chats.json`. |
| `@chime/discover-people-cache` | `DiscoverPeopleScreen.js` | `{ users, lastSyncedAt }` | Validates `users` array; populates list immediately before checking 5-minute freshness. |
| `@chime/profile` | `ProfileScreen.js` | `{ name, username, bio }` | Validates string fields; falls back to `DEFAULT_PROFILE` (`Alex Morgan`) on missing or invalid data. |

```mermaid
flowchart LR
    Boot["App Launch"] --> LoadChats["Read @chime/chats"]
    LoadChats -- "Found & valid" --> Recover["Convert sending -> failed & merge data/chats.json"]
    LoadChats -- "Empty / Error" --> Seed["Use data/chats.json"]
    Recover --> Ready["Set isStorageReady = true"]
    Seed --> Ready
    Ready -- "chats state changes" --> PersistChats["Write @chime/chats"]
```

---

## 8. API Integration & Discover Cache Synchronization

`DiscoverPeopleScreen.js` integrates with `https://jsonplaceholder.typicode.com/users`:

1. **Initial / Focus Sync (`useFocusEffect`)**: Calls `loadCachedPeople()` (guarded by `hasLoadedCacheRef` so cache is read from `AsyncStorage` once).
2. **Freshness Check**: `isCacheFresh(lastSyncedAt)` verifies `Date.now() - lastSyncedAt < 5 * 60 * 1000` (5 minutes).
3. **Conditional Refresh**: If the cache is missing or stale, `refreshPeople()` fetches from the API, normalizes `{ id, name, username, email, city }`, updates state and `cacheRef`, and writes `{ users, lastSyncedAt }` to `@chime/discover-people-cache`.
4. **Manual Refresh & Errors**: Pull-to-refresh (`RefreshControl`) calls `refreshPeople()` directly (guarded by `isFetchingRef`). If a request fails with an empty cache, a full-screen error with `Try again` renders; if cached data exists, a `"Refresh failed. Showing saved data."` row with an inline `Retry` button appears above the cached list.

---

## 9. Media Handling

Media selection and rendering are implemented in `screens/ChatScreen.js` and `components/MessageBubble.js` using `expo-image-picker`:

1. **Permission Configuration**: `app.json` declares `photosPermission`, `cameraPermission`, and `microphonePermission: false` for the `expo-image-picker` plugin.
2. **Source Selection**: Tapping `＋` opens an `Alert` offering **Photo Library** (`requestMediaLibraryPermissionsAsync` + `launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: false, quality: 1 })`) or **Take Photo** (`requestCameraPermissionsAsync` + `launchCameraAsync({ mediaTypes: ['images'], quality: 1 })`).
3. **Denied Permissions**: `showPermissionDeniedAlert` offers **Try again** when `permission.canAskAgain` is true, or **Open Settings** (`Linking.openSettings()`) when permanently denied.
4. **Pre-Send Preview**: Selected asset metadata is stored in `selectedMedia` and displayed above the composer with a `96x76` thumbnail (`Preview unavailable` fallback on error), filename, `"Not sent yet"` label, and **Cancel** button.
5. **Bubble Rendering**: `MessageBubble` constrains the image within `Math.min(windowWidth * 0.6, 240)` width and `220` height while preserving the asset's aspect ratio (`width / height`), with a `"Photo unavailable"` placeholder if the image fails to load.

---

## 10. App Lifecycle Handling (`AppState`)

In `App.js`:

- `AppState.addEventListener('change', ...)` tracks `currentAppState` in a ref.
- Whenever `nextAppState === 'active'` and `previousAppState !== 'active'`, `appResumeCount` increments.
- `appResumeCount` is passed to `ChatsStackNavigator` and forwarded to `DiscoverPeopleScreen`.
- Because `DiscoverPeopleScreen`'s `useFocusEffect` callback includes `appResumeCount` in its dependency array, returning the app to the foreground while `DiscoverPeopleScreen` is focused automatically re-runs `syncPeopleIfNeeded()` and refreshes the directory if the 5-minute cache has expired.

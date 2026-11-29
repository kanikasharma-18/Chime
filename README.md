# Chime — Mobile Messaging Application

Chime is a React Native and Expo mobile messaging application developed as an ongoing college Mobile Application Development project. It demonstrates core mobile engineering patterns including nested navigation, a shared design system, local data persistence, remote API caching, simulated real-time message delivery lifecycles, device media permissions, and app-lifecycle awareness.

---

## Features

- **Conversations List (`ChatsScreen`)**: Displays recent chats with deterministic color-coded avatars, message/media previews, timestamps, and unread count badges (`99+` cap).
- **Individual Chat Screen (`ChatScreen`)**: Custom conversation header with avatar and online/offline status indicator, auto-scrolling message list, empty state for new conversations, and a keyboard-aware composer.
- **Text Messaging & Delivery Lifecycle**: Sends trimmed text messages with immediate optimistic UI updates (`Sending...` to `Sent`), simulated failure handling (sending the exact text `fail` triggers a `Failed` state on the first attempt), and one-tap `Retry`.
- **Interactive Message Reactions**: Toggleable emoji reaction picker (`❤️`, `😂`, `👍`, `😮`, `😢`) attached to every message bubble.
- **Local Persistence (`AsyncStorage`)**: Persists conversation histories (`@chime/chats`), user profile details (`@chime/profile`), and cached remote users (`@chime/discover-people-cache`). Any message interrupted in `sending` state is restored as `failed` on app reload.
- **App Lifecycle Awareness (`AppState`)**: Tracks foreground resumes in `App.js` and notifies `DiscoverPeopleScreen` so stale cached contacts refresh when returning to the app.
- **Discover People & Remote API Integration**: Fetches users from `https://jsonplaceholder.typicode.com/users`, normalizes fields, caches responses for 5 minutes (`CACHE_FRESHNESS_MS`), supports pull-to-refresh, and handles loading, offline fallback, and retry states.
- **Search & Filtering**: Case-insensitive filtering on `ChatsScreen` (by contact name or message text) and `DiscoverPeopleScreen` (by name, `@username`, or email).
- **Starting New Conversations**: Tapping `Chat` on a discovered user opens an existing conversation (matched by `remoteUserId` or name) or creates and persists a new conversation thread.
- **Profile Viewing & Editing (`ProfileScreen`)**: Displays user identity, bio, and demo contact info with a bottom-sheet modal to edit and persist `name`, `username`, and `bio`.
- **Camera, Gallery & Media Messaging**: Uses `expo-image-picker` to request camera/photo library permissions (with `Try again` and `Open Settings` fallback alerts), displays a pre-send thumbnail preview with filename and `Cancel`, and renders aspect-ratio-constrained photo messages (with optional captions) in chat bubbles and `"Photo"` previews in the chat list.
- **Shared UI Design System (`theme.js`)**: Centralized color, spacing, typography, and border-radius tokens shared across custom reusable components (`AppButton`, `Avatar`, `ChatItem`, `ChatList`, `MessageBubble`, `SearchBar`).

> Note: Remote push notifications, deep linking, and a live messaging backend are intentionally not implemented in this project.

---

## Screenshots

No screenshot image files are currently committed in the repository. A [screenshots/](screenshots/README.md) directory has been created to hold captures from the iOS Simulator or a physical device.

Once you capture screenshots, save them in `screenshots/` using the following relative paths and uncomment the Markdown image block below so they render on GitHub:

| Screen / Flow | Relative Path |
| --- | --- |
| Chats List | `screenshots/chats-screen.png` |
| Conversation & Reactions | `screenshots/chat-screen.png` |
| Media Preview & Image Message | `screenshots/media-preview.png` |
| Discover People | `screenshots/discover-people.png` |
| Profile & Edit Modal | `screenshots/profile-screen.png` |

```markdown
![Chats Screen](screenshots/chats-screen.png)
![Chat Screen](screenshots/chat-screen.png)
![Media Preview](screenshots/media-preview.png)
![Discover People](screenshots/discover-people.png)
![Profile Screen](screenshots/profile-screen.png)
```

---

## Technology Stack

- **Framework**: React Native (`0.88.1`), React (`19.3.0`), Expo (`~58.1.0`)
- **Navigation**: `@react-navigation/native` (`^7.5.2`), `@react-navigation/bottom-tabs` (`^7.22.0`), `@react-navigation/native-stack` (`^7.21.1`), `react-native-screens` (`~4.30.1`), `react-native-safe-area-context` (`~5.11.1`)
- **Local Storage**: `@react-native-async-storage/async-storage` (`2.2.0`)
- **Device Media & Permissions**: `expo-image-picker` (`~58.0.10`)
- **Remote Demo API**: JSONPlaceholder Users API (`https://jsonplaceholder.typicode.com/users`)

---

## Architecture

Chime uses a bottom tab navigator (`Chats` and `Profile`) with a native stack navigator nested inside the `Chats` tab (`ChatList`, `Chat`, and `DiscoverPeople`). Conversation state is managed in `ChatsStackNavigator` in `App.js` and synchronized with `AsyncStorage`, while `ProfileScreen` and `DiscoverPeopleScreen` manage their own persisted local state and cache.

For full architectural details and Mermaid diagrams (navigation hierarchy, message lifecycle, and data/persistence flow), see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

---

## Installation and Setup

### Prerequisites

- Node.js (LTS or newer; validated locally with Node `v25.8.1` and npm `11.11.0`)
- npm
- Xcode and iOS Simulator (macOS, for running on iOS Simulator)
- Expo Go app (optional, for running on a physical device where supported)

### Steps

1. **Clone the repository**

   ```bash
   git clone https://github.com/kanikasharma-18/Chime.git
   cd Chime
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Start the Expo development server**

   ```bash
   npm start
   ```

4. **Run on iOS Simulator or Android**

   ```bash
   npm run ios
   ```

   Or for Android:

   ```bash
   npm run android
   ```

5. **Configuration notes**
   - Camera and photo library permission prompts are configured in `app.json` under the `expo-image-picker` plugin (`microphonePermission` is set to `false`).
   - No `.env` file or API key is required.

For detailed environment setup and troubleshooting, see [docs/SETUP.md](docs/SETUP.md).

---

## Usage

1. **Browse & Search Chats**: On the **Chats** tab, scroll through conversations or type in **Search conversations** to filter by contact name or message text.
2. **Send Text & React**: Open any conversation, type a message, and tap send (`➤`). Tap `＋` below any bubble to add, switch, or remove an emoji reaction.
3. **Test Delivery Failure & Retry**: Send the text `fail` (case-insensitive) to simulate a failed delivery on the first attempt, then tap **Retry** beneath the bubble to resend it.
4. **Attach Photos**: Tap `＋` next to the message input, choose **Photo Library** or **Take Photo** (on a physical device), inspect the attachment preview, optionally add a caption, and tap send.
5. **Discover People**: Tap **Discover** on the Chats screen to view contacts loaded from JSONPlaceholder (with 5-minute caching and pull-to-refresh), filter them, and tap **Chat** to jump into a thread.
6. **Edit Profile**: Switch to the **Profile** tab and tap **Edit profile** to update and persist your name, username, and bio locally.

---

## Project Structure

```text
Chime/
├── App.js                        # Root navigation, AppState listener, chat state & persistence
├── app.json                      # Expo configuration & expo-image-picker permission strings
├── index.js                      # Expo root component registration
├── package.json                  # Dependencies and npm scripts
├── theme.js                      # Shared colors, spacing, typography, and border radii
├── components/
│   ├── AppButton.js              # Primary and secondary reusable button
│   ├── Avatar.js                 # Circular image or deterministic color-coded initials avatar
│   ├── ChatItem.js               # Conversation row with preview, timestamp, and unread badge
│   ├── ChatList.js               # FlatList wrapper with empty/search-empty states
│   ├── MessageBubble.js          # Text/media bubble, sender label, delivery status, retry, reactions
│   └── SearchBar.js              # Reusable search input with focus border and clear button
├── data/
│   └── chats.json                # 12 seeded sample conversations (11 direct, 1 group chat)
├── docs/
│   ├── ARCHITECTURE.md           # System architecture, state, and Mermaid flow diagrams
│   ├── PROJECT_REPORT.md         # Academic project report
│   ├── SETUP.md                  # Environment setup and troubleshooting guide
│   └── TESTING.md                # Test strategy, test cases, and validation status
├── screenshots/
│   └── README.md                 # Guide for capturing and storing app screenshots
└── screens/
    ├── ChatScreen.js             # Conversation view, composer, media picker, and preview bar
    ├── ChatsScreen.js            # Chats tab home screen with header, Discover button, and search
    ├── DiscoverPeopleScreen.js   # Remote people directory, AsyncStorage cache, and search
    └── ProfileScreen.js          # Profile view and bottom-sheet Edit Profile modal
```

---

## Data and Privacy

- **Seed Data**: Initial conversations come from `data/chats.json` (12 sample chats stored locally in the app bundle).
- **Local Persistence**: Chats (`@chime/chats`), profile details (`@chime/profile`), and cached directory entries (`@chime/discover-people-cache`) are stored only on the device via `AsyncStorage`.
- **Remote API**: `DiscoverPeopleScreen` makes read-only `GET` requests to the public `jsonplaceholder.typicode.com/users` endpoint. No user messages, profile edits, or images are uploaded to any server.
- **Demo Contact Info**: The phone number displayed on `ProfileScreen` (`+1 (555) 013-2048`) is static demo data.

---

## Testing

For test strategy, test cases, manual testing checklists, and a distinction between verified static checks and untested runtime behavior, see [docs/TESTING.md](docs/TESTING.md).

---

## Limitations

- **Simulated Messaging Backend**: Outgoing messages use a local 600ms `setTimeout` simulation (`'fail'` triggers a simulated failure on the first attempt); there is no real-time WebSocket/cloud server or incoming live replies.
- **Temporary Local Media URIs**: Selected or captured images reference local device URIs returned by `expo-image-picker`. If the OS clears temporary cache files or the URI becomes invalid across builds/reinstalls, the bubble displays `"Photo unavailable"`.
- **No Notifications or Deep Linking**: Push notifications, local notifications, and deep links are not implemented.
- **Simulator Camera Limitation**: The iOS Simulator does not provide a hardware camera; `Take Photo` triggers the fallback alert on simulators and must be tested on a physical device.
- **Static Unread Counts**: Sample unread counts from `data/chats.json` are displayed on the Chats list and are not automatically cleared upon opening a conversation.

---

## Future Scope

- Connect messaging to a real-time backend (e.g., WebSockets or Firebase Firestore) with multi-device synchronization.
- Upload image attachments to cloud object storage so media URIs remain durable across devices and restarts.
- Add push/local notifications and deep linking to open specific chats directly.
- Mark conversations as read when opened and support message deletion or editing.
- Add automated unit and component tests (e.g., Jest and React Native Testing Library) and dark mode theme support matching `userInterfaceStyle: "automatic"` in `app.json`.

---

## License

No license file is currently included in this repository.

---

## Credits

- **Author**: Kanika Sharma (College Mobile Application Development Project)
- **Sample Directory Data**: [JSONPlaceholder](https://jsonplaceholder.typicode.com/)

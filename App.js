import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import ChatScreen from './screens/ChatScreen';
import ChatsScreen from './screens/ChatsScreen';
import DiscoverPeopleScreen from './screens/DiscoverPeopleScreen';
import ProfileScreen from './screens/ProfileScreen';
import initialChats from './data/chats.json';
import { colors, fontSizes, fontWeights, spacing } from './theme';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const CHAT_STORAGE_KEY = '@chime/chats';

function isConversationForPerson(chat, person) {
  const remoteUserId = String(person.id);

  if (chat.remoteUserId !== undefined && chat.remoteUserId !== null) {
    return String(chat.remoteUserId) === remoteUserId;
  }

  return (
    typeof chat.name === 'string' &&
    chat.name.trim().toLowerCase() === person.name.trim().toLowerCase()
  );
}

const stackScreenOptions = {
  headerStyle: { backgroundColor: colors.background },
  headerTintColor: colors.text,
  headerTitleStyle: {
    fontSize: fontSizes.sectionHeading,
    fontWeight: fontWeights.semibold,
  },
  headerShadowVisible: false,
  contentStyle: { backgroundColor: colors.background },
};

function ChatsStackNavigator({ appResumeCount }) {
  const [chats, setChats] = useState(initialChats);
  const [isLoading, setIsLoading] = useState(true);
  const [isStorageReady, setIsStorageReady] = useState(false);
  const nextMessageId = useRef(0);

  useEffect(() => {
    let isMounted = true;

    async function loadChats() {
      try {
        const savedChats = await AsyncStorage.getItem(CHAT_STORAGE_KEY);

        if (savedChats !== null) {
          const parsedChats = JSON.parse(savedChats);

          if (
            !Array.isArray(parsedChats) ||
            parsedChats.some((chat) => !chat || !Array.isArray(chat.messages))
          ) {
            throw new Error('Saved chat data has an invalid format.');
          }

          const restoredChats = parsedChats.map((chat) => ({
            ...chat,
            messages: chat.messages.map((message) =>
              message.deliveryStatus === 'sending'
                ? { ...message, deliveryStatus: 'failed' }
                : message
            ),
          }));
          const savedChatIds = new Set(restoredChats.map((chat) => chat.id));
          const missingInitialChats = initialChats.filter(
            (chat) => !savedChatIds.has(chat.id)
          );
          const chatsWithInitialSamples = [
            ...restoredChats,
            ...missingInitialChats,
          ];

          if (isMounted) {
            setChats(chatsWithInitialSamples);
          }
        }

        if (isMounted) {
          setIsStorageReady(true);
        }
      } catch (error) {
        console.error('Unable to load chats from local storage:', error);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadChats();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!isStorageReady) {
      return;
    }

    AsyncStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(chats)).catch(
      (error) => {
        console.error('Unable to save chats to local storage:', error);
      }
    );
  }, [chats, isStorageReady]);

  function handleSendMessage(chatId, text, options = {}) {
    const trimmedText = typeof text === 'string' ? text.trim() : '';
    const media = options.media;
    const hasMedia =
      media && typeof media.uri === 'string' && media.uri.trim().length > 0;
    const retryMessageId = options.retryMessageId;

    if (!trimmedText && !hasMedia && !retryMessageId) {
      return;
    }

    const now = new Date();
    const timestamp = now.toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
    });
    const messageId =
      retryMessageId || `${now.getTime()}-${nextMessageId.current++}`;

    setChats((currentChats) =>
      currentChats.map((chat) => {
        if (chat.id !== chatId) {
          return chat;
        }

        if (retryMessageId) {
          return {
            ...chat,
            messages: chat.messages.map((message) =>
              message.id === retryMessageId
                ? {
                    ...message,
                    deliveryStatus: 'sending',
                    sendAttempts: (message.sendAttempts || 1) + 1,
                  }
                : message
            ),
          };
        }

        const newMessage = {
          id: messageId,
          text: trimmedText,
          ...(hasMedia ? { media: { ...media } } : {}),
          isOwnMessage: true,
          timestamp,
          deliveryStatus: 'sending',
          sendAttempts: 1,
        };

        return {
          ...chat,
          lastMessage: hasMedia ? 'Photo' : trimmedText,
          time: timestamp,
          messages: [...chat.messages, newMessage],
        };
      })
    );

    setTimeout(() => {
      setChats((currentChats) =>
        currentChats.map((chat) => {
          if (chat.id !== chatId) {
            return chat;
          }

          return {
            ...chat,
            messages: chat.messages.map((message) => {
              if (
                message.id !== messageId ||
                message.deliveryStatus !== 'sending'
              ) {
                return message;
              }

              const shouldSimulateFailure =
                message.text.trim().toLowerCase() === 'fail' &&
                message.sendAttempts === 1;

              return {
                ...message,
                deliveryStatus: shouldSimulateFailure ? 'failed' : 'sent',
              };
            }),
          };
        })
      );
    }, 600);
  }

  function handleReactionChange(chatId, messageId, reaction) {
    setChats((currentChats) =>
      currentChats.map((chat) => {
        if (chat.id !== chatId) {
          return chat;
        }

        return {
          ...chat,
          messages: chat.messages.map((message) =>
            message.id === messageId ? { ...message, reaction } : message
          ),
        };
      })
    );
  }

  function handleStartChat(person, navigation) {
    const existingChat = chats.find((chat) =>
      isConversationForPerson(chat, person)
    );

    if (existingChat) {
      navigation.push('Chat', { chatId: existingChat.id });
      return;
    }

    const remoteUserId = String(person.id);
    const newChat = {
      id: `person-${remoteUserId}`,
      remoteUserId,
      name: person.name,
      lastMessage: '',
      time: '',
      unreadCount: 0,
      messages: [],
    };

    setChats((currentChats) => {
      if (currentChats.some((chat) => isConversationForPerson(chat, person))) {
        return currentChats;
      }

      return [newChat, ...currentChats];
    });

    navigation.push('Chat', { chatId: newChat.id });
  }

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator color={colors.primary} size="large" />
        <Text style={styles.loadingText}>Loading chats...</Text>
      </View>
    );
  }

  return (
    <Stack.Navigator screenOptions={stackScreenOptions}>
      <Stack.Screen
        name="ChatList"
        options={{ title: 'Chats' }}
      >
        {(screenProps) => <ChatsScreen {...screenProps} chats={chats} />}
      </Stack.Screen>
      <Stack.Screen
        name="Chat"
        options={{ title: 'Conversation' }}
      >
        {(screenProps) => (
          <ChatScreen
            {...screenProps}
            chats={chats}
            onReactionChange={handleReactionChange}
            onSendMessage={handleSendMessage}
          />
        )}
      </Stack.Screen>
      <Stack.Screen
        name="DiscoverPeople"
        options={{ title: 'Discover People' }}
      >
        {(screenProps) => (
          <DiscoverPeopleScreen
            {...screenProps}
            appResumeCount={appResumeCount}
            onStartChat={(person) =>
              handleStartChat(person, screenProps.navigation)
            }
          />
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
}

function ChatTabIcon({ color, size }) {
  return (
    <View style={[styles.icon, { width: size, height: size }]}>
      <View
        style={[
          styles.chatBubble,
          {
            borderColor: color,
            height: size * 0.6,
            width: size * 0.8,
          },
        ]}
      />
      <View
        style={[
          styles.chatTail,
          {
            backgroundColor: colors.card,
            borderColor: color,
            height: size * 0.22,
            width: size * 0.22,
          },
        ]}
      />
    </View>
  );
}

function ProfileTabIcon({ color, size }) {
  return (
    <View style={[styles.profileIcon, { width: size, height: size }]}>
      <View
        style={[
          styles.profileHead,
          {
            backgroundColor: color,
            borderRadius: size * 0.16,
            height: size * 0.32,
            width: size * 0.32,
          },
        ]}
      />
      <View
        style={{
          backgroundColor: color,
          borderTopLeftRadius: size * 0.3,
          borderTopRightRadius: size * 0.3,
          height: size * 0.34,
          width: size * 0.72,
        }}
      />
    </View>
  );
}

export default function App() {
  const currentAppState = useRef(AppState.currentState);
  const [appResumeCount, setAppResumeCount] = useState(0);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      const previousAppState = currentAppState.current;
      currentAppState.current = nextAppState;

      if (nextAppState === 'active' && previousAppState !== 'active') {
        setAppResumeCount((count) => count + 1);
      }
    });

    return () => subscription.remove();
  }, []);

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Tab.Navigator
          backBehavior="history"
          screenOptions={({ route }) => ({
            headerShown: false,
            tabBarActiveTintColor: colors.primary,
            tabBarInactiveTintColor: colors.secondaryText,
            tabBarLabelStyle: {
              fontSize: fontSizes.caption,
              fontWeight: fontWeights.medium,
            },
            tabBarStyle: {
              backgroundColor: colors.card,
              borderTopColor: colors.divider,
              borderTopWidth: StyleSheet.hairlineWidth,
              paddingTop: spacing.xs,
            },
            tabBarIcon: ({ color, size }) =>
              route.name === 'Chats' ? (
                <ChatTabIcon color={color} size={size} />
              ) : (
                <ProfileTabIcon color={color} size={size} />
              ),
          })}
        >
          <Tab.Screen name="Chats">
            {(screenProps) => (
              <ChatsStackNavigator
                {...screenProps}
                appResumeCount={appResumeCount}
              />
            )}
          </Tab.Screen>
          <Tab.Screen name="Profile" component={ProfileScreen} />
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    alignItems: 'center',
    backgroundColor: colors.background,
    flex: 1,
    justifyContent: 'center',
  },
  loadingText: {
    color: colors.secondaryText,
    fontSize: fontSizes.body,
    marginTop: spacing.sm,
  },
  icon: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatBubble: {
    borderRadius: 5,
    borderWidth: 2,
    position: 'absolute',
    top: '12%',
  },
  chatTail: {
    borderBottomWidth: 2,
    borderLeftWidth: 2,
    left: '16%',
    position: 'absolute',
    bottom: '12%',
    transform: [{ rotate: '-45deg' }],
  },
  profileIcon: {
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  profileHead: {
    marginBottom: 2,
  },
});

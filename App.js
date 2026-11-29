import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import ChatScreen from './screens/ChatScreen';
import ChatsScreen from './screens/ChatsScreen';
import ProfileScreen from './screens/ProfileScreen';
import initialChats from './data/chats.json';
import { colors, fontSizes, fontWeights, spacing } from './theme';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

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

function ChatsStackNavigator() {
  const [chats, setChats] = useState(initialChats);
  const nextMessageId = useRef(0);

  function handleSendMessage(chatId, text, retryMessageId) {
    const trimmedText = text.trim();

    if (!trimmedText) {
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
          isOwnMessage: true,
          timestamp,
          deliveryStatus: 'sending',
          sendAttempts: 1,
        };

        return {
          ...chat,
          lastMessage: trimmedText,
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
          <Tab.Screen name="Chats" component={ChatsStackNavigator} />
          <Tab.Screen name="Profile" component={ProfileScreen} />
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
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

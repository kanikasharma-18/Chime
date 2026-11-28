import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import ChatScreen from './screens/ChatScreen';
import ChatsScreen from './screens/ChatsScreen';
import ProfileScreen from './screens/ProfileScreen';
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
  return (
    <Stack.Navigator screenOptions={stackScreenOptions}>
      <Stack.Screen
        name="ChatList"
        component={ChatsScreen}
        options={{ title: 'Chats' }}
      />
      <Stack.Screen
        name="Chat"
        component={ChatScreen}
        options={{ title: 'Conversation' }}
      />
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

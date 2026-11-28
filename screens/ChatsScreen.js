import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ChatList from '../components/ChatList';
import initialChats from '../data/chats.json';
import { colors, fontSizes, fontWeights, radii, spacing } from '../theme';

export default function ChatsScreen({ navigation }) {
  const [chats] = useState(initialChats);

  return (
    <SafeAreaView edges={['left', 'right', 'bottom']} style={styles.container}>
      <View style={styles.heading}>
        <Text style={styles.headingText}>Recent chats</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.navigate('Profile')}
          style={styles.profileButton}
        >
          <Text style={styles.profileButtonText}>Profile</Text>
        </Pressable>
      </View>
      <ChatList
        chats={chats}
        onSelectChat={(chatId) => navigation.navigate('Chat', { chatId })}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    flex: 1,
  },
  heading: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.base,
    paddingTop: spacing.md,
  },
  headingText: {
    color: colors.text,
    fontSize: fontSizes.screenHeading,
    fontWeight: fontWeights.bold,
  },
  profileButton: {
    backgroundColor: colors.primary,
    borderRadius: radii.control,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  profileButtonText: {
    color: colors.card,
    fontSize: fontSizes.bodySmall,
    fontWeight: fontWeights.semibold,
  },
});

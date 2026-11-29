import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ChatList from '../components/ChatList';
import SearchBar from '../components/SearchBar';
import {
  colors,
  fontSizes,
  fontWeights,
  radii,
  spacing,
} from '../theme';

export default function ChatsScreen({ navigation, chats }) {
  const [searchQuery, setSearchQuery] = useState('');
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredChats = chats.filter((chat) => {
    if (!normalizedQuery) {
      return true;
    }

    const matchesName =
      typeof chat.name === 'string' &&
      chat.name.toLowerCase().includes(normalizedQuery);
    const matchesMessage = Array.isArray(chat.messages)
      ? chat.messages.some(
          (message) =>
            typeof message?.text === 'string' &&
            message.text.toLowerCase().includes(normalizedQuery)
        )
      : false;

    return matchesName || matchesMessage;
  });

  return (
    <SafeAreaView edges={['left', 'right', 'bottom']} style={styles.container}>
      <View style={styles.heading}>
        <Text style={styles.headingText}>Recent chats</Text>
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={() => navigation.navigate('DiscoverPeople')}
        style={styles.discoverButton}
      >
        <Text style={styles.discoverButtonText}>Discover People</Text>
      </Pressable>
      <SearchBar
        accessibilityLabel="Search conversations"
        onChangeText={setSearchQuery}
        placeholder="Search conversations"
        value={searchQuery}
      />
      <ChatList
        chats={filteredChats}
        onSelectChat={(chatId) => navigation.navigate('Chat', { chatId })}
        searchQuery={searchQuery}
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
    paddingBottom: spacing.sm,
    paddingHorizontal: spacing.base,
    paddingTop: spacing.md,
  },
  headingText: {
    color: colors.text,
    fontSize: fontSizes.sectionHeading,
    fontWeight: fontWeights.semibold,
  },
  discoverButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radii.control,
    marginBottom: spacing.md,
    marginHorizontal: spacing.base,
    paddingVertical: spacing.md,
  },
  discoverButtonText: {
    color: colors.card,
    fontSize: fontSizes.body,
    fontWeight: fontWeights.semibold,
  },
});

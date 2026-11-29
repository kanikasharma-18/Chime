import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../components/AppButton';
import ChatList from '../components/ChatList';
import SearchBar from '../components/SearchBar';
import {
  colors,
  fontSizes,
  fontWeights,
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
    <SafeAreaView
      edges={['top', 'left', 'right', 'bottom']}
      style={styles.container}
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>YOUR MESSAGES</Text>
          <Text style={styles.headingText}>Chats</Text>
        </View>
        <AppButton
          onPress={() => navigation.navigate('DiscoverPeople')}
          title="Discover"
          variant="secondary"
        />
      </View>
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
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.base,
    paddingBottom: spacing.md,
    paddingTop: spacing.lg,
  },
  eyebrow: {
    color: colors.primary,
    fontSize: fontSizes.caption,
    fontWeight: fontWeights.semibold,
    letterSpacing: 1.1,
  },
  headingText: {
    color: colors.text,
    fontSize: fontSizes.screenHeading,
    fontWeight: fontWeights.bold,
    marginTop: spacing.xs,
  },
});

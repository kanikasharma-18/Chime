import { FlatList, StyleSheet, Text, View } from 'react-native';
import ChatItem from './ChatItem';
import { colors, fontSizes, fontWeights, spacing } from '../theme';

function EmptyChatsState({ searchQuery }) {
  const isSearching = searchQuery.trim().length > 0;

  return (
    <View style={styles.emptyState}>
      <Text style={styles.emptyHeading}>
        {isSearching ? 'No matching conversations' : 'No conversations yet'}
      </Text>
      <Text style={styles.emptyMessage}>
        {isSearching
          ? 'Try another contact name or message.'
          : 'Your conversations will appear here.'}
      </Text>
    </View>
  );
}

export default function ChatList({ chats, onSelectChat, searchQuery = '' }) {
  return (
    <FlatList
      data={chats}
      keyboardDismissMode="on-drag"
      keyboardShouldPersistTaps="handled"
      keyExtractor={(chat) => chat.id}
      renderItem={({ item }) => (
        <ChatItem chat={item} onPress={() => onSelectChat(item.id)} />
      )}
      ListEmptyComponent={<EmptyChatsState searchQuery={searchQuery} />}
      contentContainerStyle={
        chats.length === 0 ? styles.emptyList : styles.content
      }
    />
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.base,
    paddingTop: spacing.xs,
  },
  emptyList: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.xxl,
  },
  emptyState: {
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  emptyHeading: {
    color: colors.text,
    fontSize: fontSizes.sectionHeading,
    fontWeight: fontWeights.semibold,
    textAlign: 'center',
  },
  emptyMessage: {
    color: colors.secondaryText,
    fontSize: fontSizes.bodySmall,
    lineHeight: 21,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
});

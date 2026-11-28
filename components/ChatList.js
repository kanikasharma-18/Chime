import { FlatList, StyleSheet, Text } from 'react-native';
import ChatItem from './ChatItem';
import { colors, fontSizes, spacing } from '../theme';

export default function ChatList({ chats, onSelectChat }) {
  return (
    <FlatList
      data={chats}
      keyExtractor={(chat) => chat.id}
      renderItem={({ item }) => (
        <ChatItem chat={item} onPress={() => onSelectChat(item.id)} />
      )}
      ListEmptyComponent={
        <Text style={styles.emptyMessage}>No chats yet.</Text>
      }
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
  },
  emptyList: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.base,
  },
  emptyMessage: {
    color: colors.secondaryText,
    fontSize: fontSizes.body,
    textAlign: 'center',
  },
});

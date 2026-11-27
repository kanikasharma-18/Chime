import { FlatList, StyleSheet, Text } from 'react-native';
import ChatItem from './ChatItem';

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
      contentContainerStyle={chats.length === 0 ? styles.emptyList : undefined}
    />
  );
}

const styles = StyleSheet.create({
  emptyList: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  emptyMessage: {
    color: '#666666',
    textAlign: 'center',
  },
});

import { StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import chats from '../data/chats.json';

export default function ChatScreen({ route }) {
  const chatId = route.params?.chatId;
  const selectedChat = chats.find((chat) => chat.id === chatId);

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.container}>
      {selectedChat ? (
        <Text style={styles.message}>
          Conversation screen for {selectedChat.name}.
        </Text>
      ) : (
        <Text style={styles.message}>Chat not found.</Text>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: '#ffffff',
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  message: {
    color: '#555555',
    fontSize: 16,
    textAlign: 'center',
  },
});

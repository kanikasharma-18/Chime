import { useLayoutEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Avatar from '../components/Avatar';
import MessageBubble from '../components/MessageBubble';
import chats from '../data/chats.json';
import { colors, fontSizes, fontWeights, spacing } from '../theme';

function ConversationHeader({ chat }) {
  return (
    <View style={styles.header}>
      <Avatar
        imageSource={chat.imageSource}
        name={chat.name}
        size={36}
      />
      <View style={styles.headerDetails}>
        <Text numberOfLines={1} style={styles.headerName}>
          {chat.name}
        </Text>
        {typeof chat.isOnline === 'boolean' ? (
          <Text
            style={chat.isOnline ? styles.onlineStatus : styles.offlineStatus}
          >
            {chat.isOnline ? 'Online' : 'Offline'}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

export default function ChatScreen({ navigation, route }) {
  const chatId = route.params?.chatId;
  const selectedChat = chats.find((chat) => chat.id === chatId);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: selectedChat
        ? () => <ConversationHeader chat={selectedChat} />
        : 'Conversation',
    });
  }, [navigation, selectedChat]);

  return (
    <SafeAreaView edges={['left', 'right', 'bottom']} style={styles.container}>
      {selectedChat ? (
        <ScrollView contentContainerStyle={styles.messageList}>
          {selectedChat.messages.map((message) => (
            <MessageBubble
              key={message.id}
              isOwnMessage={message.isOwnMessage}
              sender={message.sender}
              text={message.text}
              timestamp={message.timestamp}
            />
          ))}
        </ScrollView>
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyHeading}>Chat not found</Text>
        </View>
      )}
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
  },
  headerDetails: {
    flexShrink: 1,
    marginLeft: spacing.sm,
  },
  headerName: {
    color: colors.text,
    fontSize: fontSizes.body,
    fontWeight: fontWeights.semibold,
  },
  onlineStatus: {
    color: colors.success,
    fontSize: fontSizes.caption,
  },
  offlineStatus: {
    color: colors.secondaryText,
    fontSize: fontSizes.caption,
  },
  messageList: {
    flexGrow: 1,
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.base,
    paddingTop: spacing.md,
  },
  emptyState: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    padding: spacing.base,
  },
  emptyHeading: {
    color: colors.text,
    fontSize: fontSizes.sectionHeading,
    fontWeight: fontWeights.semibold,
  },
});

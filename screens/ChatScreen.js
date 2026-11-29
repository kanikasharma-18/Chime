import { useLayoutEffect } from 'react';
import { useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Avatar from '../components/Avatar';
import MessageBubble from '../components/MessageBubble';
import {
  colors,
  fontSizes,
  fontWeights,
  radii,
  spacing,
} from '../theme';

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

export default function ChatScreen({
  navigation,
  route,
  chats,
  onSendMessage,
  onReactionChange,
}) {
  const chatId = route.params?.chatId;
  const selectedChat = chats.find((chat) => chat.id === chatId);
  const [messageText, setMessageText] = useState('');
  const scrollViewRef = useRef(null);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: selectedChat
        ? () => <ConversationHeader chat={selectedChat} />
        : 'Conversation',
    });
  }, [navigation, selectedChat]);

  function handleSendMessage() {
    const trimmedText = messageText.trim();

    if (!trimmedText) {
      return;
    }

    onSendMessage(chatId, trimmedText);
    setMessageText('');
  }

  return (
    <SafeAreaView edges={['left', 'right']} style={styles.container}>
      {selectedChat ? (
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardAvoiding}
        >
          <ScrollView
            ref={scrollViewRef}
            contentContainerStyle={styles.messageList}
            keyboardShouldPersistTaps="handled"
            onContentSizeChange={() =>
              scrollViewRef.current?.scrollToEnd({ animated: true })
            }
          >
            {selectedChat.messages.map((message) => (
              <MessageBubble
                deliveryStatus={message.deliveryStatus}
                key={message.id}
                isOwnMessage={message.isOwnMessage}
                onRetry={
                  message.deliveryStatus === 'failed'
                    ? () =>
                        onSendMessage(
                          selectedChat.id,
                          message.text,
                          message.id
                        )
                    : undefined
                }
                onReactionChange={(reaction) =>
                  onReactionChange(selectedChat.id, message.id, reaction)
                }
                reaction={message.reaction}
                sender={message.sender}
                text={message.text}
                timestamp={message.timestamp}
              />
            ))}
          </ScrollView>
          <View style={styles.composer}>
            <View style={styles.inputContainer}>
              <TextInput
                accessibilityLabel="Type a message"
                onChangeText={setMessageText}
                onSubmitEditing={handleSendMessage}
                placeholder="Type a message..."
                placeholderTextColor={colors.secondaryText}
                returnKeyType="send"
                style={styles.input}
                submitBehavior="submit"
                value={messageText}
              />
            </View>
            <Pressable
              accessibilityLabel="Send message"
              accessibilityRole="button"
              accessibilityState={{ disabled: !messageText.trim() }}
              disabled={!messageText.trim()}
              onPress={handleSendMessage}
              style={[
                styles.sendButton,
                !messageText.trim() && styles.disabledSendButton,
              ]}
            >
              <Text style={styles.sendIcon}>➤</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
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
  keyboardAvoiding: {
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
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.base,
    paddingTop: spacing.md,
  },
  composer: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderTopColor: colors.divider,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
  },
  inputContainer: {
    backgroundColor: colors.background,
    borderRadius: radii.control,
    flex: 1,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: spacing.md,
  },
  input: {
    color: colors.text,
    fontSize: fontSizes.body,
    paddingVertical: spacing.sm,
  },
  sendButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radii.control,
    height: 44,
    justifyContent: 'center',
    marginLeft: spacing.sm,
    width: 44,
  },
  disabledSendButton: {
    opacity: 0.5,
  },
  sendIcon: {
    color: colors.card,
    fontSize: 20,
    fontWeight: fontWeights.bold,
    transform: [{ rotate: '-15deg' }],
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

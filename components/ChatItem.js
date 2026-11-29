import { Pressable, StyleSheet, Text, View } from 'react-native';
import Avatar from './Avatar';
import { colors, fontSizes, fontWeights, radii, spacing } from '../theme';

export default function ChatItem({ chat, onPress }) {
  const latestMessage = Array.isArray(chat.messages)
    ? chat.messages[chat.messages.length - 1]
    : null;
  const lastMessage =
    chat.lastMessage || (latestMessage?.media ? 'Photo' : 'No messages yet');

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${chat.name}, ${lastMessage}${
        chat.time ? `, ${chat.time}` : ''
      }${chat.unreadCount > 0 ? `, ${chat.unreadCount} unread messages` : ''}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.container,
        pressed && styles.pressedContainer,
      ]}
    >
      <Avatar
        imageSource={chat.imageSource}
        name={chat.name}
        size={48}
      />
      <View style={styles.details}>
        <View style={styles.topRow}>
          <Text numberOfLines={1} style={styles.name}>
            {chat.name}
          </Text>
          <Text numberOfLines={1} style={styles.time}>
            {chat.time}
          </Text>
        </View>
        <View style={styles.previewRow}>
          <Text
            numberOfLines={1}
            style={[
              styles.message,
              chat.unreadCount > 0 && styles.unreadMessage,
            ]}
          >
            {lastMessage}
          </Text>
          {chat.unreadCount > 0 ? (
            <View
              accessibilityLabel={`${chat.unreadCount} unread messages`}
              accessible
              style={styles.unreadBadge}
            >
              <Text style={styles.unreadCount}>
                {chat.unreadCount > 99 ? '99+' : chat.unreadCount}
              </Text>
            </View>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: colors.divider,
    borderRadius: radii.card,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
  },
  pressedContainer: {
    backgroundColor: colors.surfaceMuted,
    opacity: 0.9,
  },
  details: {
    flex: 1,
    marginLeft: spacing.md,
  },
  topRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  name: {
    color: colors.text,
    fontSize: fontSizes.body,
    fontWeight: fontWeights.semibold,
    flex: 1,
  },
  message: {
    color: colors.secondaryText,
    fontSize: fontSizes.bodySmall,
    flex: 1,
  },
  unreadMessage: {
    color: colors.text,
    fontWeight: fontWeights.medium,
  },
  previewRow: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  unreadBadge: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 10,
    justifyContent: 'center',
    marginLeft: spacing.sm,
    minHeight: 20,
    minWidth: 20,
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
  },
  unreadCount: {
    color: colors.onPrimary,
    fontSize: fontSizes.caption,
    fontWeight: fontWeights.semibold,
  },
  time: {
    color: colors.secondaryText,
    fontSize: fontSizes.caption,
    fontWeight: fontWeights.medium,
    marginLeft: spacing.sm,
  },
});

import { Pressable, StyleSheet, Text, View } from 'react-native';
import Avatar from './Avatar';
import { colors, fontSizes, fontWeights, radii, spacing } from '../theme';

export default function ChatItem({ chat, onPress }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${chat.name}, ${chat.lastMessage}, ${chat.time}`}
      onPress={onPress}
      style={styles.container}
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
        <Text numberOfLines={1} style={styles.message}>
          {chat.lastMessage}
        </Text>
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
  },
  time: {
    color: colors.secondaryText,
    fontSize: fontSizes.caption,
    fontWeight: fontWeights.medium,
    marginLeft: spacing.sm,
  },
});

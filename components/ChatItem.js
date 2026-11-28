import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fontSizes, fontWeights, radii, spacing } from '../theme';

export default function ChatItem({ chat, onPress }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${chat.name}, ${chat.lastMessage}, ${chat.time}`}
      onPress={onPress}
      style={styles.container}
    >
      <View style={styles.details}>
        <Text style={styles.name}>{chat.name}</Text>
        <Text numberOfLines={1} style={styles.message}>
          {chat.lastMessage}
        </Text>
      </View>
      <Text style={styles.time}>{chat.time}</Text>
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
    marginRight: spacing.md,
  },
  name: {
    color: colors.text,
    fontSize: fontSizes.body,
    fontWeight: fontWeights.semibold,
    marginBottom: spacing.xs,
  },
  message: {
    color: colors.secondaryText,
    fontSize: fontSizes.bodySmall,
  },
  time: {
    color: colors.secondaryText,
    fontSize: fontSizes.caption,
    fontWeight: fontWeights.medium,
  },
});

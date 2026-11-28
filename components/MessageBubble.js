import { StyleSheet, Text, View } from 'react-native';
import { colors, fontSizes, radii, spacing } from '../theme';

export default function MessageBubble({ text, isOwnMessage }) {
  return (
    <View
      style={[
        styles.container,
        isOwnMessage ? styles.ownMessage : styles.otherMessage,
      ]}
    >
      <Text style={[styles.text, isOwnMessage && styles.ownMessageText]}>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: radii.bubble,
    marginVertical: spacing.xs,
    maxWidth: '80%',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  ownMessage: {
    alignSelf: 'flex-end',
    backgroundColor: colors.primary,
  },
  otherMessage: {
    backgroundColor: colors.card,
    borderColor: colors.divider,
    borderWidth: StyleSheet.hairlineWidth,
    alignSelf: 'flex-start',
  },
  text: {
    color: colors.text,
    fontSize: fontSizes.bodySmall,
  },
  ownMessageText: {
    color: colors.card,
  },
});

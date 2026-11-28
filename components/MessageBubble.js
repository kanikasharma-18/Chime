import { StyleSheet, Text, View } from 'react-native';
import {
  colors,
  fontSizes,
  fontWeights,
  radii,
  spacing,
} from '../theme';

export default function MessageBubble({
  text,
  isOwnMessage,
  timestamp,
  sender,
}) {
  return (
    <View
      style={[
        styles.container,
        isOwnMessage ? styles.ownMessage : styles.otherMessage,
      ]}
    >
      {sender && !isOwnMessage ? (
        <Text style={styles.sender}>{sender}</Text>
      ) : null}
      <Text style={[styles.text, isOwnMessage && styles.ownMessageText]}>
        {text}
      </Text>
      {timestamp ? (
        <Text
          style={[
            styles.timestamp,
            isOwnMessage && styles.ownMessageTimestamp,
          ]}
        >
          {timestamp}
        </Text>
      ) : null}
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
    lineHeight: fontSizes.body * 1.4,
  },
  sender: {
    color: colors.primary,
    fontSize: fontSizes.caption,
    fontWeight: fontWeights.semibold,
    marginBottom: spacing.xs,
  },
  ownMessageText: {
    color: colors.card,
  },
  timestamp: {
    alignSelf: 'flex-end',
    color: colors.secondaryText,
    fontSize: fontSizes.caption,
    fontWeight: fontWeights.medium,
    marginTop: spacing.xs,
  },
  ownMessageTimestamp: {
    color: colors.card,
  },
});

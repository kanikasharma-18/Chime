import { useState } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import {
  colors,
  fontSizes,
  fontWeights,
  radii,
  spacing,
} from '../theme';

const availableReactions = ['❤️', '😂', '👍', '😮', '😢'];

export default function MessageBubble({
  text,
  isOwnMessage,
  timestamp,
  sender,
  media,
  reaction,
  deliveryStatus,
  onRetry,
  onReactionChange,
}) {
  const [isReactionPickerVisible, setIsReactionPickerVisible] = useState(false);
  const [hasImageError, setHasImageError] = useState(false);
  const { width: windowWidth } = useWindowDimensions();
  const outgoingStatus = isOwnMessage
    ? deliveryStatus || 'sent'
    : null;
  const imageUri =
    typeof media?.uri === 'string' && media.uri.trim() ? media.uri : null;
  const aspectRatio =
    typeof media?.width === 'number' &&
    Number.isFinite(media.width) &&
    media.width > 0 &&
    typeof media?.height === 'number' &&
    Number.isFinite(media.height) &&
    media.height > 0
      ? media.width / media.height
      : 1;
  const maxImageWidth = Math.min(windowWidth * 0.6, 240);
  const maxImageHeight = 220;
  const imageDimensions = {
    width: Math.min(maxImageWidth, maxImageHeight * aspectRatio),
    height: Math.min(maxImageHeight, maxImageWidth / aspectRatio),
  };

  function handleReactionPress(selectedReaction) {
    onReactionChange?.(
      selectedReaction === reaction ? null : selectedReaction
    );
    setIsReactionPickerVisible(false);
  }

  return (
    <View
      style={[
        styles.messageRow,
        isOwnMessage ? styles.ownMessageRow : styles.otherMessageRow,
      ]}
    >
      <View
        style={[
          styles.container,
          isOwnMessage ? styles.ownMessage : styles.otherMessage,
        ]}
      >
        {sender && !isOwnMessage ? (
          <Text style={styles.sender}>{sender}</Text>
        ) : null}
        {media ? (
          <>
            {imageUri && !hasImageError ? (
              <Image
                accessibilityLabel={media.fileName || 'Photo message'}
                onError={() => setHasImageError(true)}
                resizeMode="cover"
                source={{ uri: imageUri }}
                style={[styles.mediaImage, imageDimensions]}
              />
            ) : (
              <View style={[styles.mediaUnavailable, imageDimensions]}>
                <Text style={styles.mediaUnavailableText}>
                  Photo unavailable
                </Text>
              </View>
            )}
            {text ? (
              <Text
                style={[
                  styles.text,
                  isOwnMessage && styles.ownMessageText,
                  styles.mediaCaption,
                ]}
              >
                {text}
              </Text>
            ) : null}
          </>
        ) : (
          <Text style={[styles.text, isOwnMessage && styles.ownMessageText]}>
            {text}
          </Text>
        )}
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
        {outgoingStatus ? (
          <View style={styles.deliveryStatusRow}>
            <Text
              style={[
                styles.deliveryStatus,
                outgoingStatus === 'failed' && styles.failedDeliveryStatus,
              ]}
            >
              {outgoingStatus === 'sending'
                ? 'Sending...'
                : outgoingStatus === 'failed'
                  ? 'Failed'
                  : 'Sent'}
            </Text>
            {outgoingStatus === 'failed' && onRetry ? (
              <Pressable
                accessibilityLabel="Retry sending message"
                accessibilityRole="button"
                hitSlop={8}
                onPress={onRetry}
                style={({ pressed }) => [pressed && styles.pressedControl]}
              >
                <Text style={styles.retryText}>Retry</Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}
      </View>
      <View
        style={[
          styles.reactionArea,
          isOwnMessage && styles.ownReactionArea,
        ]}
      >
        <Pressable
          accessibilityHint="Choose a reaction. Choose the same reaction again to remove it."
          accessibilityLabel={reaction ? `Reaction ${reaction}` : 'Add reaction'}
          accessibilityRole="button"
          onPress={() =>
            setIsReactionPickerVisible(!isReactionPickerVisible)
          }
          style={({ pressed }) => [
            styles.reactionButton,
            reaction && styles.selectedReaction,
            pressed && styles.pressedReaction,
          ]}
        >
          <Text
            style={[
              styles.reactionText,
              !reaction && styles.addReactionSymbol,
            ]}
          >
            {reaction || '＋'}
          </Text>
        </Pressable>
        {isReactionPickerVisible ? (
          <View style={styles.reactionPicker}>
            {availableReactions.map((availableReaction) => (
              <Pressable
                accessibilityLabel={`React with ${availableReaction}`}
                accessibilityRole="button"
                key={availableReaction}
                onPress={() => handleReactionPress(availableReaction)}
                style={({ pressed }) => [
                  styles.reactionOption,
                  pressed && styles.pressedReaction,
                ]}
              >
                <Text style={styles.reactionText}>{availableReaction}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  messageRow: {
    alignItems: 'flex-start',
    marginVertical: spacing.sm,
  },
  ownMessageRow: {
    alignItems: 'flex-end',
  },
  otherMessageRow: {
    alignItems: 'flex-start',
  },
  container: {
    borderRadius: radii.bubble,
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
  mediaImage: {
    borderRadius: radii.control,
  },
  mediaUnavailable: {
    alignItems: 'center',
    backgroundColor: colors.background,
    borderColor: colors.divider,
    borderRadius: radii.control,
    borderWidth: StyleSheet.hairlineWidth,
    justifyContent: 'center',
    padding: spacing.sm,
  },
  mediaUnavailableText: {
    color: colors.secondaryText,
    fontSize: fontSizes.bodySmall,
    textAlign: 'center',
  },
  mediaCaption: {
    marginTop: spacing.sm,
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
    color: colors.onPrimary,
  },
  reactionArea: {
    alignItems: 'center',
    flexDirection: 'row',
    marginTop: spacing.xs,
  },
  ownReactionArea: {
    flexDirection: 'row-reverse',
  },
  reactionButton: {
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.divider,
    borderRadius: radii.control,
    borderWidth: StyleSheet.hairlineWidth,
    height: 28,
    justifyContent: 'center',
    width: 32,
  },
  selectedReaction: {
    borderColor: colors.primary,
  },
  pressedReaction: {
    opacity: 0.75,
    transform: [{ scale: 0.94 }],
  },
  pressedControl: {
    opacity: 0.72,
  },
  reactionPicker: {
    backgroundColor: colors.card,
    borderColor: colors.divider,
    borderRadius: radii.control,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    marginHorizontal: spacing.xs,
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
  },
  reactionOption: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 28,
    minWidth: 28,
  },
  reactionText: {
    fontSize: fontSizes.body,
  },
  addReactionSymbol: {
    color: colors.secondaryText,
  },
  timestamp: {
    alignSelf: 'flex-end',
    color: colors.secondaryText,
    fontSize: fontSizes.caption,
    fontWeight: fontWeights.medium,
    marginTop: spacing.xs,
  },
  ownMessageTimestamp: {
    color: colors.onPrimary,
  },
  deliveryStatusRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: spacing.xs,
  },
  deliveryStatus: {
    color: '#DBEAFE',
    fontSize: fontSizes.caption,
    fontWeight: fontWeights.medium,
  },
  failedDeliveryStatus: {
    color: colors.failure,
  },
  retryText: {
    color: colors.onPrimary,
    fontSize: fontSizes.caption,
    fontWeight: fontWeights.semibold,
    marginLeft: spacing.sm,
    textDecorationLine: 'underline',
  },
});

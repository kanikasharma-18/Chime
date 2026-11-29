import { useLayoutEffect, useRef, useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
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
        size={40}
      />
      <View style={styles.headerDetails}>
        <Text numberOfLines={1} style={styles.headerName}>
          {chat.name}
        </Text>
        {typeof chat.isOnline === 'boolean' ? (
          <View style={styles.statusRow}>
            <View
              style={[
                styles.statusDot,
                chat.isOnline ? styles.onlineStatusDot : styles.offlineStatusDot,
              ]}
            />
            <Text
              style={chat.isOnline ? styles.onlineStatus : styles.offlineStatus}
            >
              {chat.isOnline ? 'Online' : 'Offline'}
            </Text>
          </View>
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
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [hasPreviewError, setHasPreviewError] = useState(false);
  const scrollViewRef = useRef(null);
  const canSendMessage = Boolean(messageText.trim() || selectedMedia);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: selectedChat
        ? () => <ConversationHeader chat={selectedChat} />
        : 'Conversation',
    });
  }, [navigation, selectedChat]);

  function handleSendMessage() {
    const trimmedText = messageText.trim();

    if (!trimmedText && !selectedMedia) {
      return;
    }

    onSendMessage(
      chatId,
      trimmedText,
      selectedMedia ? { media: selectedMedia } : undefined
    );
    setMessageText('');
    setSelectedMedia(null);
    setHasPreviewError(false);
  }

  function removeSelectedMedia() {
    setSelectedMedia(null);
    setHasPreviewError(false);
  }

  function showPermissionDeniedAlert(permissionType, permission, retryAction) {
    const permissionName =
      permissionType === 'camera' ? 'camera' : 'photo library';
    const isRestricted = permission.status === 'restricted';
    const message = isRestricted
      ? `Access to the ${permissionName} is restricted on this device. Check the device's privacy settings.`
      : `Chime needs access to your ${permissionName} to attach an image.`;
    const buttons = [{ text: 'Cancel', style: 'cancel' }];

    if (permission.canAskAgain) {
      buttons.push({
        text: 'Try again',
        onPress: () => retryAction(),
      });
    } else {
      buttons.push({
        text: 'Open Settings',
        onPress: openDeviceSettings,
      });
    }

    Alert.alert('Permission needed', message, buttons);
  }

  async function openDeviceSettings() {
    try {
      await Linking.openSettings();
    } catch (error) {
      console.error('Unable to open device settings:', error);
      Alert.alert(
        'Settings unavailable',
        'Open your device settings and allow Chime to access this feature.'
      );
    }
  }

  function keepSelectedMedia(asset, source) {
    if (!asset || typeof asset.uri !== 'string' || !asset.uri) {
      throw new Error('The image picker returned an invalid image.');
    }

    setSelectedMedia({
      uri: asset.uri,
      assetId: asset.assetId ?? null,
      fileName: asset.fileName ?? null,
      fileSize: asset.fileSize ?? null,
      mimeType: asset.mimeType ?? null,
      width: asset.width ?? null,
      height: asset.height ?? null,
      type: asset.type ?? 'image',
      source,
    });
    setHasPreviewError(false);
  }

  async function chooseImageFromLibrary() {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        showPermissionDeniedAlert(
          'gallery',
          permission,
          chooseImageFromLibrary
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: false,
        quality: 1,
      });

      if (result.canceled) {
        return;
      }

      keepSelectedMedia(result.assets?.[0], 'gallery');
    } catch (error) {
      console.error('Unable to open the photo library:', error);
      Alert.alert(
        'Unable to open Photos',
        'The photo library could not be opened. Check your permissions and try again.'
      );
    }
  }

  async function takePhoto() {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();

      if (!permission.granted) {
        showPermissionDeniedAlert('camera', permission, takePhoto);
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        quality: 1,
      });

      if (result.canceled) {
        return;
      }

      keepSelectedMedia(result.assets?.[0], 'camera');
    } catch (error) {
      console.error('Unable to open the camera:', error);
      Alert.alert(
        'Camera unavailable',
        'The camera could not be opened. The iOS Simulator has no camera; use the photo library there or try on a physical iPhone.'
      );
    }
  }

  function showAttachmentOptions() {
    Alert.alert('Add an image', 'Choose where to get your image.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Photo Library', onPress: chooseImageFromLibrary },
      { text: 'Take Photo', onPress: takePhoto },
    ]);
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
            keyboardDismissMode={
              Platform.OS === 'ios' ? 'interactive' : 'on-drag'
            }
            keyboardShouldPersistTaps="handled"
            onContentSizeChange={() =>
              scrollViewRef.current?.scrollToEnd({ animated: true })
            }
          >
            {selectedChat.messages.length === 0 ? (
              <View style={styles.emptyConversation}>
                <Text style={styles.emptyConversationHeading}>
                  No messages yet
                </Text>
                <Text style={styles.emptyConversationHint}>
                  Say hello to {selectedChat.name}.
                </Text>
              </View>
            ) : (
              selectedChat.messages.map((message) => (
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
                            { retryMessageId: message.id }
                          )
                      : undefined
                  }
                  onReactionChange={(reaction) =>
                    onReactionChange(selectedChat.id, message.id, reaction)
                  }
                  media={message.media}
                  reaction={message.reaction}
                  sender={message.sender}
                  text={message.text}
                  timestamp={message.timestamp}
                />
              ))
            )}
          </ScrollView>
          <View style={styles.composerArea}>
            {selectedMedia ? (
              <View style={styles.attachmentPreview}>
                {selectedMedia.uri && !hasPreviewError ? (
                  <Image
                    accessibilityLabel="Selected image preview"
                    onError={() => setHasPreviewError(true)}
                    resizeMode="cover"
                    source={{ uri: selectedMedia.uri }}
                    style={styles.previewImage}
                  />
                ) : (
                  <View style={styles.previewUnavailable}>
                    <Text style={styles.previewUnavailableText}>
                      Preview unavailable
                    </Text>
                  </View>
                )}
                <View style={styles.previewDetails}>
                  <Text style={styles.previewTitle}>Selected image</Text>
                  <Text numberOfLines={1} style={styles.previewFileName}>
                    {selectedMedia.fileName || 'Photo'}
                  </Text>
                  <Text style={styles.previewNote}>Not sent yet</Text>
                </View>
                <Pressable
                  accessibilityLabel="Remove selected image"
                  accessibilityRole="button"
                  hitSlop={8}
                  onPress={removeSelectedMedia}
                  style={({ pressed }) => [
                    styles.removeAttachmentButton,
                    pressed && styles.pressedControl,
                  ]}
                >
                  <Text style={styles.removeAttachmentText}>Cancel</Text>
                </Pressable>
              </View>
            ) : null}
            <View style={styles.composer}>
              <Pressable
                accessibilityLabel="Add photo or take a picture"
                accessibilityRole="button"
                onPress={showAttachmentOptions}
                style={({ pressed }) => [
                  styles.attachmentButton,
                  pressed && styles.pressedButton,
                ]}
              >
                <Text style={styles.attachmentButtonText}>＋</Text>
              </Pressable>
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
                accessibilityState={{ disabled: !canSendMessage }}
                disabled={!canSendMessage}
                onPress={handleSendMessage}
                style={({ pressed }) => [
                  styles.sendButton,
                  !canSendMessage && styles.disabledSendButton,
                  pressed && canSendMessage && styles.pressedButton,
                ]}
              >
                <Text style={styles.sendIcon}>➤</Text>
              </Pressable>
            </View>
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
  statusRow: {
    alignItems: 'center',
    flexDirection: 'row',
    marginTop: 2,
  },
  statusDot: {
    borderRadius: 4,
    height: 7,
    marginRight: spacing.xs,
    width: 7,
  },
  onlineStatusDot: {
    backgroundColor: colors.success,
  },
  offlineStatusDot: {
    backgroundColor: colors.secondaryText,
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
  emptyConversation: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  emptyConversationHeading: {
    color: colors.text,
    fontSize: fontSizes.sectionHeading,
    fontWeight: fontWeights.semibold,
    textAlign: 'center',
  },
  emptyConversationHint: {
    color: colors.secondaryText,
    fontSize: fontSizes.bodySmall,
    lineHeight: 21,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  composerArea: {
    backgroundColor: colors.card,
    borderTopColor: colors.divider,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  attachmentPreview: {
    alignItems: 'center',
    borderBottomColor: colors.divider,
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
  },
  previewImage: {
    backgroundColor: colors.background,
    borderRadius: radii.control,
    height: 76,
    width: 96,
  },
  previewUnavailable: {
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: radii.control,
    height: 76,
    justifyContent: 'center',
    padding: spacing.xs,
    width: 96,
  },
  previewUnavailableText: {
    color: colors.secondaryText,
    fontSize: fontSizes.caption,
    textAlign: 'center',
  },
  previewDetails: {
    flex: 1,
    marginHorizontal: spacing.md,
  },
  previewTitle: {
    color: colors.text,
    fontSize: fontSizes.bodySmall,
    fontWeight: fontWeights.semibold,
  },
  previewFileName: {
    color: colors.secondaryText,
    fontSize: fontSizes.caption,
    marginTop: spacing.xs,
  },
  previewNote: {
    color: colors.secondaryText,
    fontSize: fontSizes.caption,
    marginTop: spacing.xs,
  },
  removeAttachmentButton: {
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xs,
  },
  removeAttachmentText: {
    color: colors.primary,
    fontSize: fontSizes.caption,
    fontWeight: fontWeights.semibold,
  },
  pressedControl: {
    opacity: 0.7,
  },
  pressedButton: {
    opacity: 0.82,
    transform: [{ scale: 0.96 }],
  },
  composer: {
    alignItems: 'center',
    flexDirection: 'row',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
  },
  attachmentButton: {
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: radii.control,
    height: 44,
    justifyContent: 'center',
    marginRight: spacing.sm,
    width: 44,
  },
  attachmentButtonText: {
    color: colors.primary,
    fontSize: 26,
    fontWeight: fontWeights.medium,
    lineHeight: 30,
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
    color: colors.onPrimary,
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

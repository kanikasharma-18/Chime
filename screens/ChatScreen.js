import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import chats from '../data/chats.json';
import { colors, fontSizes, fontWeights, radii, spacing } from '../theme';

export default function ChatScreen({ route }) {
  const chatId = route.params?.chatId;
  const selectedChat = chats.find((chat) => chat.id === chatId);

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.container}>
      {selectedChat ? (
        <View style={styles.card}>
          <Text style={styles.heading}>{selectedChat.name}</Text>
          <Text style={styles.message}>
            Conversation screen will be added in a later phase.
          </Text>
        </View>
      ) : (
        <View style={styles.card}>
          <Text style={styles.heading}>Chat not found</Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    flex: 1,
    justifyContent: 'center',
    padding: spacing.base,
  },
  card: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: colors.divider,
    borderRadius: radii.card,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.xl,
    width: '100%',
  },
  heading: {
    color: colors.text,
    fontSize: fontSizes.screenHeading,
    fontWeight: fontWeights.bold,
    textAlign: 'center',
  },
  message: {
    color: colors.secondaryText,
    fontSize: fontSizes.body,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
});

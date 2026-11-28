import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ChatList from '../components/ChatList';
import initialChats from '../data/chats.json';
import {
  colors,
  fontSizes,
  fontWeights,
  radii,
  spacing,
} from '../theme';

export default function ChatsScreen({ navigation }) {
  const [chats] = useState(initialChats);

  return (
    <SafeAreaView edges={['left', 'right', 'bottom']} style={styles.container}>
      <View style={styles.heading}>
        <Text style={styles.headingText}>Recent chats</Text>
      </View>
      <View
        accessibilityLabel="Search conversations"
        accessible
        style={styles.searchBar}
      >
        <View style={styles.searchIcon}>
          <View style={styles.searchLens} />
          <View style={styles.searchHandle} />
        </View>
        <Text style={styles.searchPlaceholder}>Search conversations</Text>
      </View>
      <ChatList
        chats={chats}
        onSelectChat={(chatId) => navigation.navigate('Chat', { chatId })}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    flex: 1,
  },
  heading: {
    paddingBottom: spacing.sm,
    paddingHorizontal: spacing.base,
    paddingTop: spacing.md,
  },
  headingText: {
    color: colors.text,
    fontSize: fontSizes.sectionHeading,
    fontWeight: fontWeights.semibold,
  },
  searchBar: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: colors.divider,
    borderRadius: radii.control,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    marginBottom: spacing.md,
    marginHorizontal: spacing.base,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  searchIcon: {
    height: 20,
    marginRight: spacing.sm,
    position: 'relative',
    width: 20,
  },
  searchLens: {
    borderColor: colors.secondaryText,
    borderRadius: 7,
    borderWidth: 2,
    height: 13,
    left: 1,
    position: 'absolute',
    top: 1,
    width: 13,
  },
  searchHandle: {
    backgroundColor: colors.secondaryText,
    bottom: 1,
    height: 2,
    position: 'absolute',
    right: 0,
    transform: [{ rotate: '45deg' }],
    width: 8,
  },
  searchPlaceholder: {
    color: colors.secondaryText,
    fontSize: fontSizes.bodySmall,
  },
});

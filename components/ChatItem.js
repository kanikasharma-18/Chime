import { Pressable, StyleSheet, Text, View } from 'react-native';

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
    borderBottomColor: '#e5e5e5',
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  details: {
    flex: 1,
    marginRight: 12,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  message: {
    color: '#666666',
    fontSize: 14,
  },
  time: {
    color: '#666666',
    fontSize: 12,
  },
});

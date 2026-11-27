import { StyleSheet, Text, View } from 'react-native';

export default function MessageBubble({ text, isOwnMessage }) {
  return (
    <View
      style={[
        styles.container,
        isOwnMessage ? styles.ownMessage : styles.otherMessage,
      ]}
    >
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    marginVertical: 4,
    maxWidth: '80%',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  ownMessage: {
    alignSelf: 'flex-end',
    backgroundColor: '#dcecff',
  },
  otherMessage: {
    alignSelf: 'flex-start',
    backgroundColor: '#eeeeee',
  },
  text: {
    fontSize: 15,
  },
});

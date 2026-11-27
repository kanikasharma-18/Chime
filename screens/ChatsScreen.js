import { useState } from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ChatList from '../components/ChatList';
import initialChats from '../data/chats.json';

export default function ChatsScreen({ navigation }) {
  const [chats] = useState(initialChats);

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.container}>
      <View style={styles.heading}>
        <Text style={styles.headingText}>Recent chats</Text>
        <Button
          title="Profile"
          onPress={() => navigation.navigate('Profile')}
        />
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
    backgroundColor: '#ffffff',
    flex: 1,
  },
  heading: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  headingText: {
    fontSize: 18,
    fontWeight: '600',
  },
});

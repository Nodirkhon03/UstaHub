import { StyleSheet, Text, View } from 'react-native';

import { theme } from '../styles/theme';
import type { ChatMessage } from '../types';
import { formatDateTime } from '../utils/format';

export function MessageBubble({ message, own }: { message: ChatMessage; own?: boolean }) {
  return (
    <View style={[styles.bubble, own ? styles.own : styles.other]}>
      {!own ? <Text style={styles.sender}>{message.sender?.name ?? 'UstaHub'}</Text> : null}
      <Text style={[styles.text, own && styles.ownText]}>{message.message}</Text>
      {message.imageUrl ? <Text style={[styles.imageTag, own && styles.ownText]}>{message.imageUrl}</Text> : null}
      <Text style={[styles.time, own && styles.ownText]}>{formatDateTime(message.createdAt)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: {
    maxWidth: '82%',
    padding: 14,
    borderRadius: 20,
  },
  own: {
    alignSelf: 'flex-end',
    backgroundColor: theme.colors.accent,
    borderBottomRightRadius: 8,
  },
  other: {
    alignSelf: 'flex-start',
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderBottomLeftRadius: 8,
    ...theme.shadow.card,
  },
  text: {
    color: theme.colors.dark,
  },
  ownText: {
    color: '#fff',
  },
  sender: {
    fontWeight: '700',
    color: theme.colors.blue,
    marginBottom: 4,
  },
  imageTag: {
    marginTop: 6,
    fontSize: 12,
  },
  time: {
    marginTop: 6,
    fontSize: 11,
    color: theme.colors.muted,
  },
});

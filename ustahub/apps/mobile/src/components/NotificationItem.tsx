import { StyleSheet, Text, View } from 'react-native';

import { theme } from '../styles/theme';
import type { Notification } from '../types';
import { formatRelativeDate } from '../utils/format';

export function NotificationItem({ notification }: { notification: Notification }) {
  return (
    <View style={[styles.card, !notification.isRead && styles.unreadCard]}>
      <View style={styles.header}>
        <Text style={styles.type}>{notification.type.replaceAll('_', ' ')}</Text>
        {!notification.isRead ? <View style={styles.dot} /> : <Text style={styles.readLabel}>Seen</Text>}
      </View>
      <Text style={styles.message}>{notification.message}</Text>
      <Text style={styles.date}>{formatRelativeDate(notification.createdAt)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 8,
    padding: theme.spacing.md,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadow.card,
  },
  unreadCard: {
    borderColor: '#ffd4ca',
    backgroundColor: '#fffaf8',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  type: {
    color: theme.colors.dark,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: theme.colors.accent,
  },
  message: {
    color: theme.colors.muted,
  },
  date: {
    fontSize: 12,
    color: theme.colors.muted,
  },
  readLabel: {
    color: theme.colors.muted,
    fontSize: 12,
    fontWeight: '700',
  },
});

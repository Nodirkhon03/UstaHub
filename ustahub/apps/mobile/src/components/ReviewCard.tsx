import { StyleSheet, Text, View } from 'react-native';

import { theme } from '../styles/theme';
import type { Review } from '../types';
import { formatRelativeDate } from '../utils/format';

export function ReviewCard({ review }: { review: Review }) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View>
          <Text style={styles.name}>{review.customer?.name ?? 'Customer'}</Text>
          <Text style={styles.date}>{formatRelativeDate(review.createdAt)}</Text>
        </View>
        <Text style={styles.rating}>{review.rating}.0</Text>
      </View>
      {review.comment ? <Text style={styles.comment}>{review.comment}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 10,
    padding: theme.spacing.md,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadow.card,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
  },
  name: {
    fontWeight: '800',
    color: theme.colors.dark,
  },
  date: {
    color: theme.colors.muted,
    fontSize: 12,
  },
  rating: {
    color: theme.colors.accent,
    fontWeight: '800',
    fontSize: 18,
  },
  comment: {
    color: theme.colors.text,
    lineHeight: 20,
  },
});

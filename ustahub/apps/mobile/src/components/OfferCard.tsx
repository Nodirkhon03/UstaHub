import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { theme } from '../styles/theme';
import type { Offer } from '../types';
import { formatCurrency, formatRelativeDate } from '../utils/format';

function OfferCardComponent({ offer }: { offer: Offer }) {
  return (
    <View style={styles.card}>
      <View style={styles.badges}>
        <Text style={styles.badge}>{offer.status}</Text>
        <Text style={styles.badgeSecondary}>Fast reply</Text>
      </View>
      {offer.job?.title ? <Text style={styles.jobTitle}>{offer.job.title}</Text> : null}
      <View style={styles.row}>
        <Text style={styles.name}>{offer.provider?.name ?? 'Provider'}</Text>
        <Text style={styles.price}>{formatCurrency(offer.price)}</Text>
      </View>
      {offer.job?.district ? <Text style={styles.jobMeta}>{offer.job.district}</Text> : null}
      <Text style={styles.message}>{offer.message}</Text>
      <Text style={styles.date}>{formatRelativeDate(offer.createdAt)}</Text>
    </View>
  );
}

export const OfferCard = memo(OfferCardComponent);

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
  badges: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  badge: {
    backgroundColor: theme.colors.accentSoft,
    color: theme.colors.accent,
    borderRadius: 999,
    overflow: 'hidden',
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'capitalize',
  },
  badgeSecondary: {
    backgroundColor: theme.colors.surface,
    color: theme.colors.blue,
    borderRadius: 999,
    overflow: 'hidden',
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 12,
    fontWeight: '700',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  jobTitle: {
    color: theme.colors.dark,
    fontWeight: '800',
    fontSize: 16,
  },
  name: {
    fontWeight: '700',
    color: theme.colors.dark,
  },
  jobMeta: {
    color: theme.colors.blue,
    fontSize: 12,
  },
  price: {
    color: theme.colors.accent,
    fontWeight: '700',
  },
  message: {
    color: theme.colors.muted,
  },
  date: {
    color: theme.colors.muted,
    fontSize: 12,
  },
});

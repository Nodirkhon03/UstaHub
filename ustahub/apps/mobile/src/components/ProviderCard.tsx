import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { useLocale } from '../hooks/useLocale';
import { theme } from '../styles/theme';
import type { ProviderRecommendation } from '../types';

import { Avatar } from './Avatar';
import { Button } from './Button';

export function ProviderCard({ provider, onPress }: { provider: ProviderRecommendation; onPress?: () => void }) {
  const { t } = useLocale();

  const openCall = async () => {
    if (!provider.phone) {
      return;
    }

    await Linking.openURL(`tel:${provider.phone.replace(/\s+/g, '')}`);
  };

  const openTelegram = async () => {
    if (!provider.phone) {
      return;
    }

    const message = encodeURIComponent(`Salom ${provider.name}, UstaHub orqali bog'lanmoqchiman.`);
    await Linking.openURL(`https://t.me/share/url?url=&text=${message}`);
  };

  return (
    <Pressable disabled={!onPress} onPress={onPress} style={styles.card}>
      <Avatar name={provider.name} />
      <View style={styles.content}>
        <View style={styles.headerRow}>
          <Text style={styles.name}>{provider.name}</Text>
          <Text style={styles.matchBadge}>{provider.matchScore}% match</Text>
        </View>
        <Text style={styles.meta}>{provider.district ?? 'Nearby in Uzbekistan'}</Text>
        <Text style={styles.explanation}>{provider.matchExplanation}</Text>
        <View style={styles.pillRow}>
          {provider.isVerified ? <Text style={styles.pill}>{t('verified')}</Text> : null}
          {provider.isVerified ? <Text style={styles.pill}>{t('backgroundChecked')}</Text> : null}
          {provider.rating >= 4.7 ? <Text style={styles.pill}>{t('topRated')}</Text> : null}
          <Text style={styles.pill}>⭐ {provider.rating ? provider.rating.toFixed(1) : 'New'}</Text>
          <Text style={styles.pill}>{provider.completedJobs} completed</Text>
          <Text style={styles.pill}>{provider.responseTimeLabel}</Text>
        </View>
        {provider.categories.length ? (
          <View style={styles.categoryRow}>
            {provider.categories.slice(0, 3).map((category) => (
              <Text key={category.id} style={styles.categoryPill}>
                {category.name}
              </Text>
            ))}
          </View>
        ) : null}
        <View style={styles.actionRow}>
          <Button disabled={!provider.phone} label={t('callProvider')} onPress={() => void openCall()} />
          <Button disabled={!provider.phone} label={t('telegram')} onPress={() => void openTelegram()} variant="secondary" />
        </View>
        {onPress ? <Button label="View Provider Match" onPress={onPress} variant="ghost" /> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: 12,
    padding: theme.spacing.md,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadow.card,
  },
  content: {
    gap: 4,
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    alignItems: 'flex-start',
  },
  name: {
    fontWeight: '800',
    color: theme.colors.dark,
    flex: 1,
    fontSize: 18,
  },
  matchBadge: {
    color: theme.colors.accent,
    backgroundColor: theme.colors.accentSoft,
    borderRadius: 999,
    overflow: 'hidden',
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 12,
    fontWeight: '800',
  },
  meta: {
    color: theme.colors.muted,
  },
  explanation: {
    color: theme.colors.text,
    lineHeight: 22,
    fontWeight: '600',
    fontSize: 15,
  },
  pillRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
    marginTop: 4,
  },
  categoryRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
    marginTop: 4,
  },
  pill: {
    backgroundColor: theme.colors.surface,
    color: theme.colors.blue,
    borderRadius: 999,
    overflow: 'hidden',
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 12,
    fontWeight: '700',
  },
  categoryPill: {
    backgroundColor: theme.colors.subtle,
    color: theme.colors.blue,
    borderRadius: 999,
    overflow: 'hidden',
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 12,
    fontWeight: '700',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
});

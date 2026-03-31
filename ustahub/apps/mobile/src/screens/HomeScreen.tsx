import { StyleSheet, Text, View } from 'react-native';

import { Button } from '../components/Button';
import { CategoryCard } from '../components/CategoryCard';
import { ProviderCard } from '../components/ProviderCard';
import { ScreenLayout } from '../components/ScreenLayout';
import { useLocale } from '../hooks/useLocale';
import { theme } from '../styles/theme';

const categories = [
  { id: '1', name: 'Plumbing', icon: '🔧' },
  { id: '2', name: 'Electrical', icon: '⚡' },
  { id: '3', name: 'Cleaning', icon: '🧼' },
  { id: '4', name: 'Moving', icon: '📦' },
];

const trustedProviders = [
  {
    id: 'provider-1',
    name: 'Aziz Plumbing',
    district: 'Yunusobod',
    rating: 4.9,
    profilePhoto: null,
    phone: '+998 90 123 45 67',
    matchScore: 96,
    matchExplanation: 'Recommended because Aziz Plumbing specializes in Plumbing and is near Yunusobod.',
    isVerified: true,
    reviewCount: 42,
    completedJobs: 118,
    responseTimeLabel: 'Usually replies in under 1 hour',
    categories: [{ id: '1', name: 'Plumbing', icon: '🔧' }],
  },
  {
    id: 'provider-2',
    name: 'Sardor Electric',
    district: 'Chilonzor',
    rating: 4.8,
    profilePhoto: null,
    phone: '+998 93 555 11 22',
    matchScore: 91,
    matchExplanation: 'Recommended because Sardor Electric has strong ratings and completes similar jobs fast.',
    isVerified: true,
    reviewCount: 29,
    completedJobs: 86,
    responseTimeLabel: 'Usually replies within a few hours',
    categories: [{ id: '2', name: 'Electrical', icon: '⚡' }],
  },
];

export function HomeScreen({
  openDashboard,
  openJobs,
  openPostJob,
}: {
  openDashboard: () => void;
  openJobs: () => void;
  openPostJob: () => void;
}) {
  const { t } = useLocale();

  return (
    <ScreenLayout subtitle={t('homeSubtitle')} title={t('homeTitle')}>
      <View style={styles.heroCard}>
        <Text style={styles.heroTitle}>Ustani tez va ishonchli toping</Text>
        <Text style={styles.heroCopy}>
          Telefon yoki Telegram orqali tez bog‘laning, takliflarni solishtiring va birinchi marta ishlatsangiz ham osongina boshlang.
        </Text>
        <View style={styles.actionRow}>
          <Button label={t('postJob')} onPress={openPostJob} />
          <Button label="My Dashboard" onPress={openDashboard} variant="secondary" />
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Popular categories</Text>
        <Button label="Browse Jobs" onPress={openJobs} variant="ghost" />
      </View>

      <View style={styles.categoriesRow}>
        {categories.map((category) => (
          <CategoryCard category={category} key={category.id} />
        ))}
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>{t('simpleInstructions')}</Text>
        <Text style={styles.infoItem}>{t('simpleInstructionsBody').replace(/'/g, '\u2019')}</Text>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Trusted local ustas</Text>
      </View>
      <View style={styles.providers}>
        {trustedProviders.map((provider) => (
          <ProviderCard key={provider.id} provider={provider} />
        ))}
      </View>

      <View style={styles.confidenceCard}>
        <Text style={styles.confidenceTitle}>{t('hireWithConfidence')}</Text>
        <Text style={styles.confidenceCopy}>Every great match should feel safe, simple, and trustworthy before you send the first message.</Text>
        <View style={styles.confidenceBlocks}>
          <View style={styles.confidenceBlock}>
            <Text style={styles.confidenceBadge}>✔ {t('verified')}</Text>
            <Text style={styles.confidenceHint}>Trusted marketplace identity</Text>
          </View>
          <View style={styles.confidenceBlock}>
            <Text style={styles.confidenceBadge}>✔ {t('backgroundChecked')}</Text>
            <Text style={styles.confidenceHint}>Safer hiring experience</Text>
          </View>
          <View style={styles.confidenceBlock}>
            <Text style={styles.confidenceBadge}>✔ {t('topRated')}</Text>
            <Text style={styles.confidenceHint}>Strong review history</Text>
          </View>
        </View>
      </View>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.xl,
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    ...theme.shadow.card,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: theme.colors.dark,
    lineHeight: 34,
  },
  heroCopy: {
    color: theme.colors.muted,
    lineHeight: 23,
    fontSize: 15,
  },
  actionRow: {
    gap: theme.spacing.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: theme.colors.dark,
  },
  categoriesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  infoCard: {
    backgroundColor: '#f7f1ef',
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    gap: 8,
    borderWidth: 1,
    borderColor: '#f0ddd7',
  },
  infoTitle: {
    color: theme.colors.dark,
    fontSize: 19,
    fontWeight: '800',
  },
  infoItem: {
    color: theme.colors.blue,
    lineHeight: 22,
    fontSize: 15,
  },
  providers: {
    gap: 12,
  },
  confidenceCard: {
    gap: theme.spacing.md,
    backgroundColor: theme.colors.dark,
    borderRadius: theme.radius.xl,
    padding: theme.spacing.lg,
  },
  confidenceTitle: {
    color: theme.colors.card,
    fontSize: 22,
    fontWeight: '800',
  },
  confidenceCopy: {
    color: '#c9d4e4',
    lineHeight: 21,
  },
  confidenceBlocks: {
    gap: theme.spacing.sm,
  },
  confidenceBlock: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: theme.radius.lg,
    padding: theme.spacing.md,
    gap: 4,
  },
  confidenceBadge: {
    color: '#fff',
    fontWeight: '800',
  },
  confidenceHint: {
    color: '#c9d4e4',
  },
});

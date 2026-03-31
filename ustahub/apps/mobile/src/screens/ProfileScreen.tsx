import { useQuery } from '@tanstack/react-query';
import { StyleSheet, Text, View } from 'react-native';

import { Avatar } from '../components/Avatar';
import { Button } from '../components/Button';
import { ScreenLayout } from '../components/ScreenLayout';
import { useAuth } from '../hooks/useAuth';
import { useLocale } from '../hooks/useLocale';
import { fetchProviderDashboard } from '../services/provider';
import { theme } from '../styles/theme';

export function ProfileScreen() {
  const { logout, switchRoleMode, uiRoleMode, user } = useAuth();
  const { locale, localeOptions, setLocale, t } = useLocale();
  const canSwitch = user?.role === 'PROVIDER' || user?.role === 'ADMIN';
  const canLoadProviderProfile = user?.role === 'PROVIDER';
  const providerDashboardQuery = useQuery({
    queryKey: ['provider-dashboard'],
    queryFn: fetchProviderDashboard,
    enabled: canLoadProviderProfile,
  });
  const providerProfile = providerDashboardQuery.data?.profile;

  return (
    <ScreenLayout subtitle={t('profileSubtitle')} title={t('profileTitle')}>
      <View style={styles.card}>
        <Avatar name={user?.name ?? 'U'} />
        <Text style={styles.name}>{user?.name}</Text>
        <Text style={styles.meta}>{user?.phone}</Text>
        <Text style={styles.bio}>{user?.bio ?? 'Add a short bio so customers and providers understand your profile faster.'}</Text>
        <View style={styles.infoRow}>
          <InfoPill label="District" value={user?.district ?? 'Not set'} />
          <InfoPill label="Rating" value={providerProfile ? providerProfile.rating.toFixed(1) : user?.rating ? String(user.rating) : 'N/A'} />
        </View>
        {providerProfile ? (
          <View style={styles.providerSummary}>
            <Text style={styles.providerBadge}>{providerProfile.isVerified ? 'Verified Provider' : 'Building Trust'}</Text>
            <Text style={styles.providerMeta}>
              {providerProfile.completedJobs} completed jobs • {providerProfile.reviewCount} reviews
            </Text>
            <Text style={styles.providerMeta}>{providerProfile.responseTimeLabel}</Text>
          </View>
        ) : null}
      </View>

      {canSwitch ? (
        <View style={styles.switcher}>
          <Button label={t('customerMode')} onPress={() => void switchRoleMode('customer')} variant={uiRoleMode === 'customer' ? 'primary' : 'secondary'} />
          <Button label={t('providerMode')} onPress={() => void switchRoleMode('provider')} variant={uiRoleMode === 'provider' ? 'primary' : 'secondary'} />
        </View>
      ) : null}

      <View style={styles.localeCard}>
        <Text style={styles.localeTitle}>{t('language')}</Text>
        <View style={styles.localeRow}>
          {localeOptions.map((option) => (
            <Button
              key={option.value}
              label={option.label}
              onPress={() => void setLocale(option.value)}
              variant={locale === option.value ? 'primary' : 'secondary'}
            />
          ))}
        </View>
      </View>

      <Button label={t('logout')} onPress={() => void logout()} variant="secondary" />
    </ScreenLayout>
  );
}

function InfoPill({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.pill}>
      <Text style={styles.pillLabel}>{label}</Text>
      <Text style={styles.pillValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 8,
    padding: theme.spacing.lg,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
    ...theme.shadow.card,
  },
  name: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.dark,
  },
  meta: {
    color: theme.colors.blue,
  },
  bio: {
    color: theme.colors.muted,
    textAlign: 'center',
    lineHeight: 20,
  },
  infoRow: {
    flexDirection: 'row',
    gap: 10,
  },
  pill: {
    backgroundColor: theme.colors.surface,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignItems: 'center',
    gap: 2,
  },
  pillLabel: {
    fontSize: 11,
    textTransform: 'uppercase',
    color: theme.colors.blue,
    fontWeight: '700',
  },
  pillValue: {
    color: theme.colors.dark,
    fontWeight: '700',
  },
  switcher: {
    gap: 12,
  },
  providerSummary: {
    alignItems: 'center',
    gap: 4,
    paddingTop: 8,
  },
  providerBadge: {
    color: theme.colors.accent,
    backgroundColor: theme.colors.accentSoft,
    borderRadius: 999,
    overflow: 'hidden',
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontWeight: '800',
  },
  providerMeta: {
    color: theme.colors.blue,
    textAlign: 'center',
  },
  localeCard: {
    gap: 10,
  },
  localeTitle: {
    color: theme.colors.dark,
    fontWeight: '800',
    fontSize: 18,
  },
  localeRow: {
    gap: 10,
  },
});

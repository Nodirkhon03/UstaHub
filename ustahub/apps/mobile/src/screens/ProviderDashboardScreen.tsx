import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { Button } from '../components/Button';
import { CreateOfferForm } from '../components/CreateOfferForm';
import { JobCard } from '../components/JobCard';
import { ScreenLayout } from '../components/ScreenLayout';
import { SkeletonBlock } from '../components/SkeletonBlock';
import { StateCard } from '../components/StateCard';
import { createOffer } from '../services/jobs';
import { fetchProviderDashboard } from '../services/provider';
import { theme } from '../styles/theme';
import { formatCurrency } from '../utils/format';

export function ProviderDashboardScreen({ openJob }: { openJob: (jobId: string) => void }) {
  const queryClient = useQueryClient();
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const dashboardQuery = useQuery({
    queryKey: ['provider-dashboard'],
    queryFn: fetchProviderDashboard,
  });

  const createOfferMutation = useMutation({
    mutationFn: createOffer,
    onSuccess: async () => {
      setSelectedJobId(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['provider-dashboard'] }),
        queryClient.invalidateQueries({ queryKey: ['jobs'] }),
        queryClient.invalidateQueries({ queryKey: ['job-offers'] }),
      ]);
      Alert.alert('Offer sent', 'Your offer is now visible to the customer.');
    },
    onError: (error) => {
      Alert.alert('Could not send offer', error instanceof Error ? error.message : 'Please try again.');
    },
  });

  const data = dashboardQuery.data;
  const topCategories = useMemo(() => data?.profile.categories.slice(0, 3) ?? [], [data?.profile.categories]);

  return (
    <ScreenLayout subtitle="See matching jobs fast, send clear offers, and keep your provider profile trusted." title="Provider Dashboard">
      {dashboardQuery.isLoading ? (
        <>
          <SkeletonBlock height={160} />
          <SkeletonBlock height={220} />
        </>
      ) : null}

      {dashboardQuery.isError ? (
        <StateCard
          title="Could not load your dashboard"
          description="Please try again in a moment."
          actionLabel="Retry"
          onAction={() => dashboardQuery.refetch()}
        />
      ) : null}

      {data ? (
        <>
          <View style={styles.heroCard}>
            <View style={styles.heroRow}>
              <View style={styles.heroCopy}>
                <Text style={styles.heroTitle}>{data.profile.displayName}</Text>
                <Text style={styles.heroSubtitle}>Clean offers, fast replies, and local jobs that fit your skills.</Text>
              </View>
              {data.profile.isVerified ? <Text style={styles.verifiedBadge}>Verified</Text> : null}
            </View>

            <View style={styles.trustRow}>
              <TrustPill label="Rating" value={data.averageRating.toFixed(1)} />
              <TrustPill label="Completed" value={String(data.profile.completedJobs)} />
              <TrustPill label="Response" value={data.profile.responseTimeLabel} highlight />
            </View>

            {topCategories.length ? (
              <View style={styles.categoryRow}>
                {topCategories.map((category) => (
                  <Text key={category.id} style={styles.categoryPill}>
                    {category.name}
                  </Text>
                ))}
              </View>
            ) : null}
          </View>

          <View style={styles.statsGrid}>
            <StatCard label="New job requests" value={String(data.newJobRequests)} />
            <StatCard label="Offers sent" value={String(data.offersSent)} />
            <StatCard label="Jobs won" value={String(data.jobsWon)} />
            <StatCard label="Average rating" value={data.averageRating.toFixed(1)} />
          </View>

          <View style={styles.earningsCard}>
            <View>
              <Text style={styles.earningsLabel}>Earnings</Text>
              <Text style={styles.earningsValue}>{formatCurrency(data.earnings)}</Text>
            </View>
            <Text style={styles.earningsHint}>From completed jobs only</Text>
          </View>

          <View style={styles.sectionHeader}>
            <View style={styles.sectionCopy}>
              <Text style={styles.sectionTitle}>Available Jobs</Text>
              <Text style={styles.sectionText}>The strongest local matches for your district, categories, and experience.</Text>
            </View>
          </View>

          {!data.availableJobs.length ? (
            <StateCard title="No matching jobs yet" description="New local requests will show up here as soon as they match your profile." />
          ) : null}

          {data.availableJobs.map((job) => {
            const showForm = selectedJobId === job.id;

            return (
              <View key={job.id} style={styles.jobStack}>
                <JobCard
                  job={job}
                  onPress={() => openJob(job.id)}
                  footerSlot={
                    <View style={styles.jobActions}>
                      <Button label="View Job" onPress={() => openJob(job.id)} variant="secondary" />
                      <Button
                        label={showForm ? 'Close Offer' : 'Send Offer'}
                        onPress={() => setSelectedJobId(showForm ? null : job.id)}
                      />
                    </View>
                  }
                />
                {showForm ? (
                  <CreateOfferForm
                    disabled={createOfferMutation.isPending}
                    jobId={job.id}
                    onSubmit={async (payload) => {
                      await createOfferMutation.mutateAsync(payload);
                    }}
                  />
                ) : null}
              </View>
            );
          })}
        </>
      ) : null}
    </ScreenLayout>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function TrustPill({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <View style={[styles.trustPill, highlight && styles.trustPillHighlight]}>
      <Text style={styles.trustLabel}>{label}</Text>
      <Text style={[styles.trustValue, highlight && styles.trustValueHighlight]} numberOfLines={2}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    gap: theme.spacing.md,
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.xl,
    padding: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadow.card,
  },
  heroRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: theme.spacing.md,
    alignItems: 'flex-start',
  },
  heroCopy: {
    gap: 6,
    flex: 1,
  },
  heroTitle: {
    color: theme.colors.dark,
    fontSize: 24,
    fontWeight: '800',
  },
  heroSubtitle: {
    color: theme.colors.muted,
    lineHeight: 20,
  },
  verifiedBadge: {
    backgroundColor: theme.colors.accentSoft,
    color: theme.colors.accent,
    borderRadius: 999,
    overflow: 'hidden',
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontWeight: '800',
  },
  trustRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  trustPill: {
    flex: 1,
    borderRadius: theme.radius.md,
    padding: theme.spacing.sm,
    backgroundColor: theme.colors.subtle,
    gap: 4,
  },
  trustPillHighlight: {
    backgroundColor: theme.colors.dark,
  },
  trustLabel: {
    color: theme.colors.blue,
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  trustValue: {
    color: theme.colors.dark,
    fontWeight: '800',
  },
  trustValueHighlight: {
    color: theme.colors.card,
  },
  categoryRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  categoryPill: {
    backgroundColor: theme.colors.surface,
    color: theme.colors.blue,
    borderRadius: 999,
    overflow: 'hidden',
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontWeight: '700',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  statCard: {
    width: '48%',
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    gap: 6,
    ...theme.shadow.card,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '800',
    color: theme.colors.dark,
  },
  statLabel: {
    color: theme.colors.muted,
    lineHeight: 18,
  },
  earningsCard: {
    backgroundColor: theme.colors.dark,
    borderRadius: theme.radius.xl,
    padding: theme.spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  earningsLabel: {
    color: '#c9d4e4',
    fontWeight: '700',
  },
  earningsValue: {
    color: theme.colors.card,
    fontSize: 28,
    fontWeight: '800',
  },
  earningsHint: {
    color: '#ffd1c6',
    fontWeight: '700',
  },
  sectionHeader: {
    gap: 6,
  },
  sectionCopy: {
    gap: 4,
  },
  sectionTitle: {
    color: theme.colors.dark,
    fontSize: 20,
    fontWeight: '800',
  },
  sectionText: {
    color: theme.colors.muted,
    lineHeight: 20,
  },
  jobStack: {
    gap: theme.spacing.sm,
  },
  jobActions: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
});

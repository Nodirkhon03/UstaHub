import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { JobCard } from '../components/JobCard';
import { OfferCard } from '../components/OfferCard';
import { ScreenLayout } from '../components/ScreenLayout';
import { SkeletonBlock } from '../components/SkeletonBlock';
import { StateCard } from '../components/StateCard';
import { fetchProviderDashboard } from '../services/provider';
import { theme } from '../styles/theme';
import { formatCurrency } from '../utils/format';

type SectionKey = 'offers' | 'active' | 'completed' | 'earnings';

export function MyWorkScreen({ openJob }: { openJob: (jobId: string) => void }) {
  const [section, setSection] = useState<SectionKey>('offers');
  const dashboardQuery = useQuery({
    queryKey: ['provider-dashboard'],
    queryFn: fetchProviderDashboard,
  });

  const itemsCount = useMemo(() => {
    if (!dashboardQuery.data) {
      return 0;
    }

    if (section === 'offers') {
      return dashboardQuery.data.myOffers.length;
    }

    if (section === 'active') {
      return dashboardQuery.data.activeJobList.length;
    }

    if (section === 'completed') {
      return dashboardQuery.data.completedJobList.length;
    }

    return dashboardQuery.data.completedJobList.length;
  }, [dashboardQuery.data, section]);

  return (
    <ScreenLayout subtitle="Track the offers you sent, the jobs you won, and the money you have earned." title="My Work">
      <View style={styles.switcher}>
        <Segment label="My Offers" onPress={() => setSection('offers')} selected={section === 'offers'} />
        <Segment label="Active Jobs" onPress={() => setSection('active')} selected={section === 'active'} />
        <Segment label="Completed" onPress={() => setSection('completed')} selected={section === 'completed'} />
        <Segment label="Earnings" onPress={() => setSection('earnings')} selected={section === 'earnings'} />
      </View>

      <View style={styles.summaryCard}>
        <Text style={styles.summaryLabel}>Current view</Text>
        <Text style={styles.summaryValue}>{itemsCount}</Text>
        <Text style={styles.summaryCopy}>
          {section === 'offers' ? 'Recent offers you have sent to customers.' : null}
          {section === 'active' ? 'Accepted jobs that are still in progress.' : null}
          {section === 'completed' ? 'Finished work that already counts toward your rating.' : null}
          {section === 'earnings' ? 'Money from completed jobs only.' : null}
        </Text>
      </View>

      {dashboardQuery.isLoading ? (
        <>
          <SkeletonBlock height={120} />
          <SkeletonBlock height={140} />
        </>
      ) : null}

      {dashboardQuery.isError ? (
        <StateCard title="Could not load your work" description="Please try again in a moment." actionLabel="Retry" onAction={() => dashboardQuery.refetch()} />
      ) : null}

      {dashboardQuery.data && section === 'offers' ? (
        dashboardQuery.data.myOffers.length ? (
          dashboardQuery.data.myOffers.map((offer) => (
            <View key={offer.id} style={styles.offerStack}>
              <OfferCard offer={offer} />
              {offer.job?.id ? <Pressable onPress={() => openJob(offer.job!.id)} style={styles.linkButton}><Text style={styles.linkText}>Open Job</Text></Pressable> : null}
            </View>
          ))
        ) : (
          <StateCard title="No offers yet" description="Send your first offer from the available jobs feed." />
        )
      ) : null}

      {dashboardQuery.data && section === 'active' ? (
        dashboardQuery.data.activeJobList.length ? (
          dashboardQuery.data.activeJobList.map((job) => <JobCard job={job} key={job.id} onPress={() => openJob(job.id)} />)
        ) : (
          <StateCard title="No active jobs" description="Accepted jobs will move here as soon as a customer chooses your offer." />
        )
      ) : null}

      {dashboardQuery.data && section === 'completed' ? (
        dashboardQuery.data.completedJobList.length ? (
          dashboardQuery.data.completedJobList.map((job) => <JobCard job={job} key={job.id} onPress={() => openJob(job.id)} />)
        ) : (
          <StateCard title="No completed jobs yet" description="Completed work will appear here and improve your provider trust." />
        )
      ) : null}

      {dashboardQuery.data && section === 'earnings' ? (
        <View style={styles.earningsCard}>
          <Text style={styles.earningsTitle}>Total earnings</Text>
          <Text style={styles.earningsValue}>{formatCurrency(dashboardQuery.data.earnings)}</Text>
          <View style={styles.earningsStats}>
            <MiniStat label="Jobs won" value={String(dashboardQuery.data.jobsWon)} />
            <MiniStat label="Completed" value={String(dashboardQuery.data.completedJobs)} />
            <MiniStat label="Rating" value={dashboardQuery.data.averageRating.toFixed(1)} />
          </View>
        </View>
      ) : null}
    </ScreenLayout>
  );
}

function Segment({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.segment, selected && styles.segmentSelected]}>
      <Text style={[styles.segmentText, selected && styles.segmentTextSelected]}>{label}</Text>
    </Pressable>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.miniStat}>
      <Text style={styles.miniValue}>{value}</Text>
      <Text style={styles.miniLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  switcher: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  segment: {
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  segmentSelected: {
    backgroundColor: theme.colors.dark,
    borderColor: theme.colors.dark,
  },
  segmentText: {
    color: theme.colors.blue,
    fontWeight: '700',
    fontSize: 12,
  },
  segmentTextSelected: {
    color: theme.colors.card,
  },
  summaryCard: {
    gap: 6,
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.xl,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.lg,
    ...theme.shadow.card,
  },
  summaryLabel: {
    color: theme.colors.blue,
    fontWeight: '700',
    textTransform: 'uppercase',
    fontSize: 12,
  },
  summaryValue: {
    color: theme.colors.dark,
    fontSize: 30,
    fontWeight: '800',
  },
  summaryCopy: {
    color: theme.colors.muted,
    lineHeight: 20,
  },
  offerStack: {
    gap: 8,
  },
  linkButton: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: theme.colors.subtle,
  },
  linkText: {
    color: theme.colors.blue,
    fontWeight: '700',
  },
  earningsCard: {
    gap: theme.spacing.md,
    backgroundColor: theme.colors.dark,
    borderRadius: theme.radius.xl,
    padding: theme.spacing.lg,
  },
  earningsTitle: {
    color: '#c9d4e4',
    fontWeight: '700',
  },
  earningsValue: {
    color: theme.colors.card,
    fontSize: 32,
    fontWeight: '800',
  },
  earningsStats: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  miniStat: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: theme.radius.md,
    padding: theme.spacing.sm,
    gap: 4,
  },
  miniValue: {
    color: theme.colors.card,
    fontWeight: '800',
    fontSize: 18,
  },
  miniLabel: {
    color: '#c9d4e4',
    fontSize: 12,
  },
});

import { useQuery } from '@tanstack/react-query';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '../components/Button';
import { ScreenLayout } from '../components/ScreenLayout';
import { SkeletonBlock } from '../components/SkeletonBlock';
import { StateCard } from '../components/StateCard';
import { fetchMyJobs } from '../services/jobs';
import { theme } from '../styles/theme';

export function CustomerDashboardScreen({
  goToJobs,
  goToPostJob,
}: {
  goToJobs: () => void;
  goToPostJob: () => void;
}) {
  const jobsQuery = useQuery({
    queryKey: ['customer-dashboard-jobs'],
    queryFn: () => fetchMyJobs({ page: 1, pageSize: 50 }),
  });
  const jobs = jobsQuery.data?.items ?? [];
  const activeJobs = jobs.filter((job) => ['OPEN', 'OFFER_ACCEPTED', 'IN_PROGRESS'].includes(job.status)).length;
  const completedJobs = jobs.filter((job) => job.status === 'COMPLETED').length;

  return (
    <ScreenLayout subtitle="Track your jobs, move quickly into posting, and keep an eye on active work." title="Customer Dashboard">
      <View style={styles.row}>
        <Stat label="Jobs posted" value={String(jobs.length)} />
        <Stat label="Active jobs" value={String(activeJobs)} />
        <Stat label="Completed jobs" value={String(completedJobs)} />
      </View>
      {jobsQuery.isLoading ? <SkeletonBlock height={90} /> : null}
      {jobsQuery.isError ? <StateCard title="Dashboard unavailable" description="We could not load your customer job summary." actionLabel="Retry" onAction={() => jobsQuery.refetch()} /> : null}
      <Button label="Post Job" onPress={goToPostJob} />
      <Button label="View Jobs" onPress={goToJobs} variant="secondary" />
    </ScreenLayout>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  stat: {
    flex: 1,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  value: {
    fontSize: 24,
    fontWeight: '800',
    color: theme.colors.accent,
  },
  label: {
    color: theme.colors.muted,
  },
});

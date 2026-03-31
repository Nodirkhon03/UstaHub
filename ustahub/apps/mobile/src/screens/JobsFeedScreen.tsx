import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { FlatList, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '../components/Button';
import { InputField } from '../components/InputField';
import { JobCard } from '../components/JobCard';
import { SkeletonBlock } from '../components/SkeletonBlock';
import { StateCard } from '../components/StateCard';
import { useLocale } from '../hooks/useLocale';
import { fetchCategories } from '../services/categories';
import { fetchJobs } from '../services/jobs';
import { theme } from '../styles/theme';
import type { JobStatus } from '../types';

const statusOptions: Array<JobStatus | ''> = ['', 'OPEN', 'OFFER_ACCEPTED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'];
const sortOptions = ['newest', 'highestBudget', 'closest'] as const;
const dateOptions = ['anyDate', 'today', 'thisWeek'] as const;
const tashkentDistricts = ['Yunusabad', 'Chilonzor', 'Mirzo Ulugbek', 'Yakkasaray', 'Sergeli'] as const;

export function JobsFeedScreen({ openJob }: { openJob: (jobId: string) => void }) {
  const { t } = useLocale();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [district, setDistrict] = useState('');
  const [budgetMin, setBudgetMin] = useState('');
  const [budgetMax, setBudgetMax] = useState('');
  const [status, setStatus] = useState<JobStatus | ''>('');
  const [sortBy, setSortBy] = useState<(typeof sortOptions)[number]>('newest');
  const [dateRange, setDateRange] = useState<(typeof dateOptions)[number]>('anyDate');

  const filters = useMemo(
    () => ({ search, category, district, budgetMin, budgetMax, status, pageSize: 10 }),
    [budgetMax, budgetMin, category, district, search, status],
  );

  const categoriesQuery = useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories,
  });

  const jobsQuery = useInfiniteQuery({
    initialPageParam: 1,
    queryKey: ['jobs', filters],
    queryFn: ({ pageParam }) => fetchJobs({ ...filters, page: pageParam }),
    getNextPageParam: (lastPage) =>
      lastPage.pagination.page < lastPage.pagination.totalPages ? lastPage.pagination.page + 1 : undefined,
    retry: 1,
  });

  const jobs = useMemo(() => {
    const baseJobs = jobsQuery.data?.pages.flatMap((page) => page.items) ?? [];
    const now = Date.now();

    const filteredByDate = baseJobs.filter((job) => {
      if (dateRange === 'anyDate') {
        return true;
      }

      const createdAt = new Date(job.createdAt).getTime();

      if (dateRange === 'today') {
        return now - createdAt <= 1000 * 60 * 60 * 24;
      }

      return now - createdAt <= 1000 * 60 * 60 * 24 * 7;
    });

    return filteredByDate.sort((left, right) => {
      if (sortBy === 'highestBudget') {
        return right.budget - left.budget;
      }

      if (sortBy === 'closest') {
        const searchDistrict = district.trim().toLowerCase();
        const leftScore = searchDistrict && left.district.toLowerCase().includes(searchDistrict) ? 1 : 0;
        const rightScore = searchDistrict && right.district.toLowerCase().includes(searchDistrict) ? 1 : 0;

        if (rightScore !== leftScore) {
          return rightScore - leftScore;
        }
      }

      return new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime();
    });
  }, [dateRange, district, jobsQuery.data?.pages, sortBy]);

  return (
    <View style={styles.screen}>
      <FlatList
        contentContainerStyle={styles.content}
        data={jobs}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          jobsQuery.isLoading ? null : (
            <StateCard
              title={t('noJobsFound')}
              description={t('noJobsDescription')}
              actionLabel="Retry"
              onAction={() => jobsQuery.refetch()}
            />
          )
        }
        ListFooterComponent={
          jobsQuery.isFetchingNextPage ? (
            <SkeletonBlock height={96} />
          ) : jobs.length ? (
            <Text style={styles.footerText}>Showing {jobs.length} jobs</Text>
          ) : null
        }
        ListHeaderComponent={
          <View style={styles.headerStack}>
            <View style={styles.heroCard}>
              <Text style={styles.title}>{t('jobsTitle')}</Text>
              <Text style={styles.subtitle}>{t('jobsSubtitle')}</Text>
              <View style={styles.metricsRow}>
                <View style={styles.metricCard}>
                  <Text style={styles.metricValue}>{jobsQuery.data?.pages[0]?.pagination.total ?? 0}</Text>
                  <Text style={styles.metricLabel}>{t('openResults')}</Text>
                </View>
                <View style={styles.metricCard}>
                  <Text style={styles.metricValue}>{categoriesQuery.data?.length ?? 0}</Text>
                  <Text style={styles.metricLabel}>{t('categories')}</Text>
                </View>
              </View>
            </View>

            <View style={styles.filtersCard}>
              <View style={styles.filtersHeader}>
                <Text style={styles.filtersTitle}>{t('smartFilters')}</Text>
                <Button
                  label={t('clear')}
                  onPress={() => {
                    setSearch('');
                    setCategory('');
                    setDistrict('');
                    setBudgetMin('');
                    setBudgetMax('');
                    setStatus('');
                    setSortBy('newest');
                    setDateRange('anyDate');
                  }}
                  variant="ghost"
                />
              </View>
              <InputField label={t('search')} onChangeText={setSearch} placeholder="Santexnika, bo'yoq, konditsioner..." value={search} />
              <View style={styles.row}>
                <InputField label={t('district')} onChangeText={setDistrict} placeholder="Yunusabad" value={district} />
                <View style={styles.selectCard}>
                  <Text style={styles.selectLabel}>{t('sort')}</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.inlineChips}>
                    {sortOptions.map((option) => (
                      <Text key={option} onPress={() => setSortBy(option)} style={[styles.miniChip, sortBy === option && styles.activeMiniChip]}>
                        {t(option)}
                      </Text>
                    ))}
                  </ScrollView>
                </View>
              </View>
              <View style={styles.row}>
                <InputField keyboardType="numeric" label={t('budgetMin')} onChangeText={setBudgetMin} placeholder="50" value={budgetMin} />
                <InputField keyboardType="numeric" label={t('budgetMax')} onChangeText={setBudgetMax} placeholder="500" value={budgetMax} />
              </View>
              <View style={styles.selectCard}>
                <Text style={styles.selectLabel}>{t('date')}</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.inlineChips}>
                  {dateOptions.map((option) => (
                    <Text key={option} onPress={() => setDateRange(option)} style={[styles.miniChip, dateRange === option && styles.activeMiniChip]}>
                      {t(option)}
                    </Text>
                  ))}
                </ScrollView>
              </View>
              <View style={styles.selectCard}>
                <Text style={styles.selectLabel}>{t('tashkentDistricts')}</Text>
                <Text style={styles.helperText}>{t('districtSearchHelp')}</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.inlineChips}>
                  {tashkentDistricts.map((item) => (
                    <Text key={item} onPress={() => setDistrict(item)} style={[styles.miniChip, district === item && styles.activeMiniChip]}>
                      {item}
                    </Text>
                  ))}
                </ScrollView>
              </View>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              {statusOptions.map((option) => {
                const active = status === option;
                return (
                  <Text key={option || 'all'} onPress={() => setStatus(option)} style={[styles.chip, active && styles.activeChip]}>
                    {option || t('allStatuses')}
                  </Text>
                );
              })}
            </ScrollView>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              <Text onPress={() => setCategory('')} style={[styles.chip, !category && styles.activeChip]}>
                {t('allCategories')}
              </Text>
              {categoriesQuery.data?.map((item) => (
                <Text key={item.id} onPress={() => setCategory(item.id)} style={[styles.chip, category === item.id && styles.activeChip]}>
                  {item.name}
                </Text>
              ))}
            </ScrollView>

            {jobsQuery.isError ? (
              <StateCard title="Could not load jobs" description="Please check your connection and try again." actionLabel="Retry" onAction={() => jobsQuery.refetch()} />
            ) : null}
            {jobsQuery.isLoading ? <SkeletonBlock height={120} /> : null}
          </View>
        }
        onEndReached={() => {
          if (jobsQuery.hasNextPage && !jobsQuery.isFetchingNextPage) {
            void jobsQuery.fetchNextPage();
          }
        }}
        onEndReachedThreshold={0.4}
        refreshControl={<RefreshControl refreshing={jobsQuery.isRefetching} onRefresh={() => void jobsQuery.refetch()} tintColor={theme.colors.accent} />}
        renderItem={({ item }) => <JobCard job={item} onPress={() => openJob(item.id)} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    padding: theme.spacing.md,
    gap: theme.spacing.md,
  },
  headerStack: {
    gap: theme.spacing.md,
  },
  heroCard: {
    gap: theme.spacing.md,
    padding: theme.spacing.lg,
    borderRadius: theme.radius.xl,
    backgroundColor: theme.colors.card,
    ...theme.shadow.card,
  },
  title: {
    fontSize: 31,
    fontWeight: '800',
    color: theme.colors.dark,
  },
  subtitle: {
    color: theme.colors.muted,
    lineHeight: 22,
    fontSize: 15,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  metricCard: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.md,
    gap: 4,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: '800',
    color: theme.colors.accent,
  },
  metricLabel: {
    color: theme.colors.blue,
    fontSize: 14,
  },
  filtersCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.xl,
    padding: theme.spacing.md,
    gap: theme.spacing.md,
    ...theme.shadow.card,
  },
  filtersHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  filtersTitle: {
    color: theme.colors.dark,
    fontSize: 20,
    fontWeight: '800',
  },
  row: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  selectCard: {
    flex: 1,
    gap: 8,
  },
  selectLabel: {
    color: theme.colors.dark,
    fontWeight: '700',
    fontSize: 15,
  },
  helperText: {
    color: theme.colors.muted,
    lineHeight: 19,
    fontSize: 13,
  },
  inlineChips: {
    gap: 8,
    paddingRight: 8,
  },
  chips: {
    gap: 10,
    paddingRight: 12,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 999,
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    color: theme.colors.dark,
    overflow: 'hidden',
    fontSize: 14,
  },
  activeChip: {
    backgroundColor: theme.colors.accent,
    borderColor: theme.colors.accent,
    color: '#fff',
  },
  miniChip: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: theme.colors.subtle,
    color: theme.colors.blue,
    overflow: 'hidden',
    fontSize: 13,
    fontWeight: '700',
  },
  activeMiniChip: {
    backgroundColor: theme.colors.dark,
    color: theme.colors.card,
  },
  footerText: {
    textAlign: 'center',
    color: theme.colors.muted,
    paddingVertical: 12,
  },
});

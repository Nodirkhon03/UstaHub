import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { RefreshControl, ScrollView, StyleSheet, Text } from 'react-native';

import { Button } from '../components/Button';
import { NotificationItem } from '../components/NotificationItem';
import { ScreenLayout } from '../components/ScreenLayout';
import { SkeletonBlock } from '../components/SkeletonBlock';
import { StateCard } from '../components/StateCard';
import { fetchNotifications, markNotificationsRead } from '../services/notifications';
import { theme } from '../styles/theme';

export function NotificationsScreen() {
  const queryClient = useQueryClient();
  const notificationsQuery = useQuery({
    queryKey: ['notifications'],
    queryFn: fetchNotifications,
  });
  const markReadMutation = useMutation({
    mutationFn: () => markNotificationsRead(),
    onSuccess: async (data) => {
      queryClient.setQueryData(['notifications'], data);
    },
  });
  const unreadCount = notificationsQuery.data?.filter((item) => !item.isRead).length ?? 0;

  return (
    <ScreenLayout
      subtitle="Offers, messages, reviews, and job updates show up here in newest-first order."
      title="Notifications"
      headerRight={<Text style={styles.unreadBadge}>{unreadCount} unread</Text>}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={notificationsQuery.isRefetching} onRefresh={() => void notificationsQuery.refetch()} tintColor={theme.colors.accent} />}
      >
        <Button
          disabled={!unreadCount || markReadMutation.isPending}
          label="Mark all as read"
          loading={markReadMutation.isPending}
          onPress={() => markReadMutation.mutate()}
          variant="secondary"
        />
        {notificationsQuery.isLoading ? <SkeletonBlock height={90} /> : null}
        {notificationsQuery.isError ? (
          <StateCard title="Could not load notifications" description="Please try again in a moment." actionLabel="Retry" onAction={() => notificationsQuery.refetch()} />
        ) : null}
        {!notificationsQuery.isLoading && !notificationsQuery.data?.length ? (
          <StateCard title="You're all caught up" description="New marketplace activity will appear here." />
        ) : null}
        {notificationsQuery.data?.map((notification) => (
          <NotificationItem key={notification.id} notification={notification} />
        ))}
      </ScrollView>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: theme.spacing.md,
  },
  unreadBadge: {
    backgroundColor: '#1c2740',
    color: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    overflow: 'hidden',
    fontWeight: '700',
    fontSize: 12,
  },
});

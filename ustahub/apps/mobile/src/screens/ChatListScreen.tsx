import { useQuery } from '@tanstack/react-query';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';

import { SkeletonBlock } from '../components/SkeletonBlock';
import { StateCard } from '../components/StateCard';
import { fetchChats } from '../services/chats';
import { theme } from '../styles/theme';
import { formatDateTime } from '../utils/format';

export function ChatListScreen({ openChat }: { openChat: (jobId: string) => void }) {
  const chatsQuery = useQuery({
    queryKey: ['chats'],
    queryFn: fetchChats,
    retry: 1,
  });

  return (
    <View style={styles.screen}>
      <FlatList
        contentContainerStyle={styles.content}
        data={chatsQuery.data ?? []}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          chatsQuery.isLoading ? null : (
            <StateCard title="No chats yet" description="Chats appear after an offer is accepted and a conversation starts." actionLabel="Retry" onAction={() => chatsQuery.refetch()} />
          )
        }
        ListHeaderComponent={
          <View style={styles.headerCard}>
            <Text style={styles.title}>Chats</Text>
            <Text style={styles.subtitle}>Stay close to every accepted job with one conversation thread per request.</Text>
            {chatsQuery.isLoading ? <SkeletonBlock height={96} /> : null}
            {chatsQuery.isError ? (
              <StateCard title="Could not load chats" description="Please try again in a moment." actionLabel="Retry" onAction={() => chatsQuery.refetch()} />
            ) : null}
          </View>
        }
        refreshControl={<RefreshControl refreshing={chatsQuery.isRefetching} onRefresh={() => void chatsQuery.refetch()} tintColor={theme.colors.accent} />}
        renderItem={({ item }) => (
          <Pressable onPress={() => openChat(item.jobId)} style={styles.card}>
            <View style={styles.row}>
              <Text style={styles.chatTitle}>{item.jobTitle}</Text>
              <Text style={styles.updatedAt}>{formatDateTime(item.updatedAt)}</Text>
            </View>
            <Text style={styles.latestMessage}>{item.latestMessage}</Text>
          </Pressable>
        )}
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
  header: {
    gap: 8,
  },
  headerCard: {
    gap: 8,
    padding: theme.spacing.lg,
    borderRadius: theme.radius.xl,
    backgroundColor: theme.colors.dark,
    ...theme.shadow.card,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: theme.colors.card,
  },
  subtitle: {
    color: '#c9d4e4',
    lineHeight: 20,
  },
  card: {
    gap: 8,
    padding: theme.spacing.md,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadow.card,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  chatTitle: {
    flex: 1,
    fontWeight: '700',
    color: theme.colors.dark,
  },
  updatedAt: {
    color: theme.colors.muted,
    fontSize: 12,
  },
  latestMessage: {
    color: theme.colors.muted,
  },
});

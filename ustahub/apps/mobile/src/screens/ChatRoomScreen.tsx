import { useQuery, useQueryClient } from '@tanstack/react-query';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useMemo, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, View } from 'react-native';

import { Button } from '../components/Button';
import { InputField } from '../components/InputField';
import { MessageBubble } from '../components/MessageBubble';
import { SkeletonBlock } from '../components/SkeletonBlock';
import { StateCard } from '../components/StateCard';
import { useAuth } from '../hooks/useAuth';
import { fetchChatMessages } from '../services/chats';
import { fetchJob, fetchOffers } from '../services/jobs';
import { sendSocketMessage, subscribeToMessages, subscribeToSocketErrors } from '../services/socket';
import { theme } from '../styles/theme';
import type { ChatMessage } from '../types';

export function ChatRoomScreen({ jobId }: { jobId: string }) {
  const queryClient = useQueryClient();
  const { uiRoleMode, user } = useAuth();
  const [message, setMessage] = useState('');
  const [imageUrl, setImageUrl] = useState<string | undefined>();

  const messagesQuery = useQuery({
    queryKey: ['chat', jobId],
    queryFn: () => fetchChatMessages(jobId),
    enabled: Boolean(jobId),
    retry: 1,
  });
  const jobQuery = useQuery({
    queryKey: ['job', jobId],
    queryFn: () => fetchJob(jobId),
    enabled: Boolean(jobId),
  });
  const offersQuery = useQuery({
    queryKey: ['job-offers', jobId],
    queryFn: () => fetchOffers(jobId),
    enabled: Boolean(jobId && user),
    retry: 1,
  });

  const canUseProviderMode = user?.role === 'PROVIDER' || user?.role === 'ADMIN';
  const providerMode = canUseProviderMode && uiRoleMode === 'provider';

  const receiverId = useMemo(() => {
    if (!user || !jobQuery.data) {
      return undefined;
    }

    if (providerMode) {
      return jobQuery.data.customer?.id;
    }

    return offersQuery.data?.find((offer) => offer.status === 'ACCEPTED')?.provider?.id;
  }, [jobQuery.data, offersQuery.data, providerMode, user]);

  useEffect(() => {
    const unsubscribeMessage = subscribeToMessages((incomingMessage) => {
      if (incomingMessage.jobId !== jobId) {
        return;
      }

      queryClient.setQueryData<ChatMessage[]>(['chat', jobId], (current = []) => {
        if (current.some((item) => item.id === incomingMessage.id)) {
          return current;
        }

        return [...current, incomingMessage];
      });
      void queryClient.invalidateQueries({ queryKey: ['chats'] });
    });

    const unsubscribeError = subscribeToSocketErrors((payload) => {
      Alert.alert('Chat error', payload.message);
    });

    return () => {
      unsubscribeMessage();
      unsubscribeError();
    };
  }, [jobId, queryClient]);

  return (
    <View style={styles.screen}>
      <FlatList
        contentContainerStyle={styles.content}
        data={messagesQuery.data ?? []}
        inverted={false}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          messagesQuery.isLoading ? null : (
            <StateCard
              title="No messages yet"
              description="Start the conversation with the other participant in this accepted job."
            />
          )
        }
        ListHeaderComponent={
          <View style={styles.headerCard}>
            <Text style={styles.title}>{jobQuery.data?.title ?? 'Chat Room'}</Text>
            <Text style={styles.subtitle}>Real-time messaging connected to this accepted job.</Text>
            {messagesQuery.isLoading ? <SkeletonBlock height={120} /> : null}
            {messagesQuery.isError ? (
              <StateCard title="Chat unavailable" description="We could not load chat history." actionLabel="Retry" onAction={() => messagesQuery.refetch()} />
            ) : null}
          </View>
        }
        renderItem={({ item }) => <MessageBubble message={item} own={item.senderId === user?.id} />}
      />

      <View style={styles.composer}>
        {imageUrl ? <Text style={styles.attachment}>{imageUrl}</Text> : null}
        <InputField label="Message" multiline onChangeText={setMessage} placeholder="Write a message" value={message} />
        <View style={styles.composerActions}>
          <Button
            label="Attach image"
            onPress={async () => {
              const result = await ImagePicker.launchImageLibraryAsync({ allowsMultipleSelection: false });
              if (!result.canceled) {
                setImageUrl(result.assets[0]?.uri);
              }
            }}
            variant="secondary"
          />
          <Button
            disabled={!receiverId || (!message.trim() && !imageUrl)}
            label="Send"
            loading={false}
            onPress={() => {
              if (!receiverId) {
                Alert.alert('Chat unavailable', 'The chat receiver could not be determined yet.');
                return;
              }

              sendSocketMessage({
                jobId,
                receiverId,
                message,
                imageUrl,
              });
              setMessage('');
              setImageUrl(undefined);
            }}
          />
        </View>
      </View>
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
    fontSize: 28,
    fontWeight: '800',
    color: theme.colors.card,
  },
  subtitle: {
    color: '#c9d4e4',
  },
  composer: {
    gap: theme.spacing.sm,
    padding: theme.spacing.md,
    borderTopWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.card,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: -4 },
    shadowRadius: 10,
  },
  composerActions: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  attachment: {
    color: theme.colors.blue,
    fontSize: 12,
  },
});

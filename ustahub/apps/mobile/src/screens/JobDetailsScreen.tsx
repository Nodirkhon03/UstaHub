import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Alert, Image, Linking, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '../components/Button';
import { CreateOfferForm } from '../components/CreateOfferForm';
import { InputField } from '../components/InputField';
import { OffersListComponent } from '../components/OffersListComponent';
import { ProviderCard } from '../components/ProviderCard';
import { ReviewCard } from '../components/ReviewCard';
import { SkeletonBlock } from '../components/SkeletonBlock';
import { StateCard } from '../components/StateCard';
import { useAuth } from '../hooks/useAuth';
import { useLocale } from '../hooks/useLocale';
import { acceptOffer, completeJob, createOffer, fetchJob, fetchOffers, fetchRecommendedProviders, notifyProviders } from '../services/jobs';
import { createReview } from '../services/reviews';
import { theme } from '../styles/theme';
import { formatCurrency, formatDateTime } from '../utils/format';

export function JobDetailsScreen({ jobId }: { jobId: string }) {
  const queryClient = useQueryClient();
  const { uiRoleMode, user } = useAuth();
  const { t } = useLocale();
  const [reviewRating, setReviewRating] = useState('5');
  const [reviewComment, setReviewComment] = useState('');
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
  const providerMode = user?.role === 'PROVIDER' && uiRoleMode === 'provider';
  const isJobOwner = jobQuery.data?.customer?.id === user?.id;
  const recommendedProvidersQuery = useQuery({
    queryKey: ['recommended-providers', jobId],
    queryFn: () => fetchRecommendedProviders(jobId),
    enabled: Boolean(jobId && isJobOwner),
    retry: 1,
  });
  const customerReview = jobQuery.data?.reviews?.find((review) => review.customerId === user?.id);

  const createOfferMutation = useMutation({
    mutationFn: createOffer,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['job-offers', jobId] });
      Alert.alert('Offer sent', 'Your offer has been submitted.');
    },
    onError: (error) => {
      Alert.alert('Could not send offer', error instanceof Error ? error.message : 'Please try again.');
    },
  });

  const acceptOfferMutation = useMutation({
    mutationFn: acceptOffer,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['job', jobId] }),
        queryClient.invalidateQueries({ queryKey: ['job-offers', jobId] }),
        queryClient.invalidateQueries({ queryKey: ['jobs'] }),
        queryClient.invalidateQueries({ queryKey: ['my-jobs'] }),
      ]);
      Alert.alert('Offer accepted', 'The selected provider has been notified and the job status was updated.');
    },
    onError: (error) => {
      Alert.alert('Could not accept offer', error instanceof Error ? error.message : 'Please try again.');
    },
  });

  const completeJobMutation = useMutation({
    mutationFn: completeJob,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['job', jobId] }),
        queryClient.invalidateQueries({ queryKey: ['jobs'] }),
        queryClient.invalidateQueries({ queryKey: ['my-jobs'] }),
        queryClient.invalidateQueries({ queryKey: ['provider-dashboard'] }),
        queryClient.invalidateQueries({ queryKey: ['notifications'] }),
      ]);
      Alert.alert('Job completed', 'The provider was notified and this job is ready for review.');
    },
    onError: (error) => {
      Alert.alert('Could not complete job', error instanceof Error ? error.message : 'Please try again.');
    },
  });

  const createReviewMutation = useMutation({
    mutationFn: createReview,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['job', jobId] }),
        queryClient.invalidateQueries({ queryKey: ['provider-dashboard'] }),
        queryClient.invalidateQueries({ queryKey: ['notifications'] }),
      ]);
      setReviewComment('');
      setReviewRating('5');
      Alert.alert('Review submitted', 'The provider rating was updated successfully.');
    },
    onError: (error) => {
      Alert.alert('Could not submit review', error instanceof Error ? error.message : 'Please try again.');
    },
  });
  const notifyProvidersMutation = useMutation({
    mutationFn: notifyProviders,
    onSuccess: async (result) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['recommended-providers', jobId] }),
        queryClient.invalidateQueries({ queryKey: ['notifications'] }),
      ]);
      Alert.alert('Providers notified', `${result.notifiedCount} matching providers were notified about this job.`);
    },
    onError: (error) => {
      Alert.alert('Could not notify providers', error instanceof Error ? error.message : 'Please try again.');
    },
  });

  const openCall = async () => {
    if (!acceptedProvider?.phone) {
      return;
    }

    await Linking.openURL(`tel:${acceptedProvider.phone.replace(/\s+/g, '')}`);
  };

  const openTelegram = async () => {
    if (!acceptedProvider?.phone) {
      return;
    }

    const message = encodeURIComponent(`Salom ${acceptedProvider.name}, UstaHub orqali yozayapman.`);
    await Linking.openURL(`https://t.me/share/url?url=&text=${message}`);
  };

  if (jobQuery.isLoading) {
    return (
      <View style={styles.screen}>
        <View style={styles.content}>
          <SkeletonBlock height={180} />
          <SkeletonBlock height={220} />
        </View>
      </View>
    );
  }

  if (jobQuery.isError || !jobQuery.data) {
    return (
      <View style={styles.screen}>
        <View style={styles.content}>
          <StateCard title="Job unavailable" description="This job could not be loaded right now." actionLabel="Retry" onAction={() => jobQuery.refetch()} />
        </View>
      </View>
    );
  }

  const acceptedOffer = offersQuery.data?.find((offer) => offer.status === 'ACCEPTED');
  const acceptedProvider = acceptedOffer?.provider;
  const canCompleteJob = isJobOwner && ['OFFER_ACCEPTED', 'IN_PROGRESS'].includes(jobQuery.data.status);
  const canReviewJob = isJobOwner && jobQuery.data.status === 'COMPLETED' && !customerReview && Boolean(acceptedOffer);

  return (
    <ScrollView contentContainerStyle={styles.content} style={styles.screen}>
      <View style={styles.heroCard}>
        <Text style={styles.title}>{jobQuery.data.title}</Text>
        <Text style={styles.price}>{formatCurrency(jobQuery.data.budget)}</Text>
        <Text style={styles.meta}>
          {jobQuery.data.category?.name ?? 'General'} • {jobQuery.data.district}
        </Text>
        <Text style={styles.description}>{jobQuery.data.description}</Text>
        <Text style={styles.meta}>{t('preferredDate')}: {formatDateTime(jobQuery.data.preferredDate ?? null)}</Text>
        <Text style={styles.meta}>{t('status')}: {jobQuery.data.status}</Text>
      </View>

      {jobQuery.data.photos.length ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.photos}>
          {jobQuery.data.photos.map((photo) => (
            <Image key={photo} source={{ uri: photo }} style={styles.photo} />
          ))}
        </ScrollView>
      ) : null}

      {offersQuery.isLoading ? <SkeletonBlock height={160} /> : null}
      {offersQuery.isError ? (
        <StateCard title="Offers unavailable" description="We could not load offers for this job." actionLabel="Retry" onAction={() => offersQuery.refetch()} />
      ) : null}

      {isJobOwner ? (
        <OffersListComponent
          canAccept={jobQuery.data.status === 'OPEN'}
          offers={offersQuery.data ?? []}
          onAccept={(offerId) => acceptOfferMutation.mutate(offerId)}
        />
      ) : null}

      {acceptedProvider ? (
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>{t('simpleInstructions')}</Text>
          <Text style={styles.sectionCopy}>{t('simpleInstructionsBody')}</Text>
          <View style={styles.contactRow}>
            <Button disabled={!acceptedProvider.phone} label={t('callProvider')} onPress={() => void openCall()} />
            <Button disabled={!acceptedProvider.phone} label={t('telegram')} onPress={() => void openTelegram()} variant="secondary" />
          </View>
        </View>
      ) : null}

      {isJobOwner ? (
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionHeaderCopy}>
              <Text style={styles.sectionTitle}>{t('recommendedProviders')}</Text>
              <Text style={styles.sectionCopy}>Best local ustas for this job based on category, district, budget, and past work.</Text>
            </View>
            <View style={styles.notifyButtonWrap}>
              <Button
                label={t('notifyProviders')}
                loading={notifyProvidersMutation.isPending}
                onPress={() => notifyProvidersMutation.mutate(jobId)}
              />
            </View>
          </View>
          {recommendedProvidersQuery.isLoading ? <SkeletonBlock height={120} /> : null}
          {recommendedProvidersQuery.isError ? (
            <StateCard
              title="Could not load provider matches"
              description="Please try again in a moment."
              actionLabel="Retry"
              onAction={() => recommendedProvidersQuery.refetch()}
            />
          ) : null}
          {!recommendedProvidersQuery.isLoading && !recommendedProvidersQuery.data?.length ? (
            <StateCard title="No provider matches yet" description="As more providers complete related work nearby, stronger matches will appear here." />
          ) : null}
          {recommendedProvidersQuery.data?.map((provider) => <ProviderCard key={provider.id} provider={provider} />)}
        </View>
      ) : null}

      {providerMode && !isJobOwner ? (
        <CreateOfferForm
          disabled={Boolean(acceptedOffer) || createOfferMutation.isPending}
          jobId={jobId}
          onSubmit={async (payload) => {
            await createOfferMutation.mutateAsync(payload);
          }}
        />
      ) : null}

      {providerMode && acceptedOffer?.provider?.id === user?.id ? (
        <StateCard title="Your offer was accepted" description="Open the chat tab to continue the conversation with the customer." />
      ) : null}

      {canCompleteJob ? (
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>{t('finishJob')}</Text>
          <Text style={styles.sectionCopy}>Once the work is done, mark the request as completed so the review step can begin.</Text>
          <Button
            label={t('markCompleted')}
            loading={completeJobMutation.isPending}
            onPress={() => completeJobMutation.mutate(jobId)}
          />
        </View>
      ) : null}

      {customerReview ? (
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Your review</Text>
          <Text style={styles.reviewRating}>Rating: {customerReview.rating}/5</Text>
          {customerReview.comment ? <Text style={styles.sectionCopy}>{customerReview.comment}</Text> : null}
          <Text style={styles.meta}>Submitted {formatDateTime(customerReview.createdAt)}</Text>
        </View>
      ) : null}

      {canReviewJob ? (
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>{t('reviewProvider')}</Text>
          <InputField
            keyboardType="numeric"
            label="Rating (1-5)"
            onChangeText={setReviewRating}
            placeholder="5"
            value={reviewRating}
          />
          <InputField
            label="Comment"
            multiline
            onChangeText={setReviewComment}
            placeholder="Share what went well."
            value={reviewComment}
          />
          <Button
            label={t('submitReview')}
            loading={createReviewMutation.isPending}
            onPress={() => {
              const rating = Number(reviewRating);

              if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
                Alert.alert('Invalid rating', 'Please enter a whole number from 1 to 5.');
                return;
              }

              createReviewMutation.mutate({
                jobId,
                rating,
                comment: reviewComment.trim() || undefined,
              });
            }}
          />
        </View>
      ) : null}

      {jobQuery.data.reviews?.length ? (
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Reviews</Text>
          {jobQuery.data.reviews.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </View>
      ) : null}
    </ScrollView>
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
  heroCard: {
    gap: 10,
    padding: theme.spacing.lg,
    borderRadius: theme.radius.xl,
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadow.card,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: theme.colors.dark,
  },
  price: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.accent,
  },
  meta: {
    color: theme.colors.blue,
  },
  description: {
    color: theme.colors.text,
    lineHeight: 22,
  },
  photos: {
    gap: 12,
  },
  photo: {
    width: 220,
    height: 160,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.skeleton,
  },
  sectionCard: {
    gap: theme.spacing.sm,
    padding: theme.spacing.lg,
    borderRadius: theme.radius.xl,
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadow.card,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: theme.colors.dark,
  },
  sectionHeaderRow: {
    gap: theme.spacing.sm,
  },
  sectionHeaderCopy: {
    gap: 4,
  },
  notifyButtonWrap: {
    alignItems: 'flex-start',
  },
  sectionCopy: {
    color: theme.colors.muted,
    lineHeight: 20,
  },
  contactRow: {
    flexDirection: 'row',
    gap: 10,
  },
  reviewRating: {
    color: theme.colors.accent,
    fontWeight: '800',
    fontSize: 16,
  },
});

import type { ReactNode } from 'react';
import { memo } from 'react';
import { Image, StyleSheet, Text, View, Pressable } from 'react-native';

import { theme } from '../styles/theme';
import type { Job } from '../types';
import { formatCompactDate, formatCurrency, formatRelativeDate } from '../utils/format';

import { AvatarStack } from './AvatarStack';

function JobCardComponent({ job, onPress, footerSlot }: { job: Job; onPress?: () => void; footerSlot?: ReactNode }) {
  const urgent = Boolean(job.preferredDate && new Date(job.preferredDate).getTime() - Date.now() < 1000 * 60 * 60 * 24 * 2);
  const isNew = Date.now() - new Date(job.createdAt).getTime() < 1000 * 60 * 60 * 24;
  const highBudget = job.budget >= 300;

  return (
    <Pressable onPress={onPress} style={styles.card}>
      <View style={styles.badgeRow}>
        <Text style={styles.categoryBadge}>{job.category?.name ?? 'General'}</Text>
        <Text style={styles.statusBadge}>{job.status.replace('_', ' ')}</Text>
      </View>
      <View style={styles.urgencyRow}>
        {isNew ? <Text style={[styles.urgencyBadge, styles.newBadge]}>New job</Text> : null}
        {highBudget ? <Text style={[styles.urgencyBadge, styles.highBudgetBadge]}>High budget</Text> : null}
        {urgent ? <Text style={[styles.urgencyBadge, styles.urgentBadge]}>Urgent</Text> : null}
      </View>
      <View style={styles.row}>
        <Text style={styles.title}>{job.title}</Text>
        <Text style={styles.budget}>{formatCurrency(job.budget)}</Text>
      </View>
      <Text style={styles.meta}>{job.district}</Text>
      {job.photos.length ? (
        <View style={styles.photosRow}>
          {job.photos.slice(0, 3).map((photo, index) => (
            <Image key={`${photo}-${index}`} source={{ uri: photo }} style={[styles.photo, index > 0 && styles.photoOverlap]} />
          ))}
          {job.photos.length > 3 ? <Text style={styles.photoCount}>+{job.photos.length - 3}</Text> : null}
        </View>
      ) : null}
      <Text style={styles.description} numberOfLines={2}>
        {job.description}
      </Text>
      <View style={styles.infoRow}>
        {typeof job.offersCount === 'number' ? <Text style={styles.infoPill}>{job.offersCount} offers</Text> : null}
        {job.photos.length ? <Text style={styles.infoPill}>{job.photos.length} photos</Text> : null}
        {typeof job.matchScore === 'number' ? <Text style={styles.infoPillAccent}>{job.matchScore}% match</Text> : null}
        {job.preferredDate ? <Text style={styles.infoPill}>Due {formatCompactDate(job.preferredDate)}</Text> : null}
      </View>
      {job.matchExplanation ? (
        <Text numberOfLines={2} style={styles.explanation}>
          {job.matchExplanation}
        </Text>
      ) : null}
      <View style={styles.trustSection}>
        <AvatarStack labels={[job.category?.name ?? 'U', job.district, job.title]} summary="Local ustas nearby" />
        <Text style={styles.reviewSummary}>Hire with confidence: verified pros, quick replies, trusted reviews.</Text>
      </View>
      <Text style={styles.footer}>Posted {formatRelativeDate(job.createdAt)}</Text>
      {footerSlot ? <View style={styles.footerSlot}>{footerSlot}</View> : null}
    </Pressable>
  );
}

export const JobCard = memo(JobCardComponent);

const styles = StyleSheet.create({
  card: {
    gap: 10,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.card,
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadow.card,
  },
  badgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
  },
  urgencyRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  categoryBadge: {
    color: theme.colors.accent,
    backgroundColor: theme.colors.accentSoft,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    overflow: 'hidden',
    fontSize: 12,
    fontWeight: '700',
  },
  statusBadge: {
    color: theme.colors.blue,
    backgroundColor: theme.colors.subtle,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    overflow: 'hidden',
    fontSize: 12,
    fontWeight: '700',
  },
  urgencyBadge: {
    borderRadius: 999,
    overflow: 'hidden',
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 12,
    fontWeight: '800',
  },
  newBadge: {
    backgroundColor: '#e6f4ed',
    color: theme.colors.success,
  },
  highBudgetBadge: {
    backgroundColor: theme.colors.accentSoft,
    color: theme.colors.accent,
  },
  urgentBadge: {
    backgroundColor: '#ffe7e6',
    color: theme.colors.danger,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  title: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.dark,
  },
  budget: {
    color: theme.colors.accent,
    fontWeight: '700',
  },
  meta: {
    color: theme.colors.blue,
  },
  photosRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  photo: {
    width: 62,
    height: 62,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.skeleton,
    borderWidth: 2,
    borderColor: theme.colors.card,
  },
  photoOverlap: {
    marginLeft: -10,
  },
  photoCount: {
    marginLeft: 8,
    color: theme.colors.blue,
    fontWeight: '700',
  },
  description: {
    color: theme.colors.muted,
    lineHeight: 20,
  },
  infoRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  infoPill: {
    color: theme.colors.blue,
    backgroundColor: theme.colors.subtle,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    overflow: 'hidden',
    fontSize: 12,
    fontWeight: '700',
  },
  infoPillAccent: {
    color: theme.colors.accent,
    backgroundColor: theme.colors.accentSoft,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    overflow: 'hidden',
    fontSize: 12,
    fontWeight: '800',
  },
  explanation: {
    color: theme.colors.text,
    lineHeight: 20,
    fontWeight: '600',
  },
  trustSection: {
    gap: 8,
    backgroundColor: theme.colors.subtle,
    borderRadius: theme.radius.md,
    padding: theme.spacing.sm,
  },
  reviewSummary: {
    color: theme.colors.muted,
    lineHeight: 18,
    fontSize: 12,
  },
  footer: {
    color: theme.colors.muted,
    fontSize: 12,
  },
  footerSlot: {
    marginTop: 2,
  },
});

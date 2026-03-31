import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as ImagePicker from 'expo-image-picker';
import { useMemo, useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '../components/Button';
import { InputField } from '../components/InputField';
import { SkeletonBlock } from '../components/SkeletonBlock';
import { StateCard } from '../components/StateCard';
import { fetchCategories } from '../services/categories';
import { createJob } from '../services/jobs';
import { theme } from '../styles/theme';

function normalizePreferredDate(value: string) {
  if (!value.trim()) {
    return undefined;
  }

  if (value.includes('T')) {
    return value;
  }

  return `${value}T09:00:00.000Z`;
}

export function PostJobScreen() {
  const queryClient = useQueryClient();
  const categoriesQuery = useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories,
  });
  const createJobMutation = useMutation({
    mutationFn: createJob,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['jobs'] }),
        queryClient.invalidateQueries({ queryKey: ['my-jobs'] }),
      ]);
      Alert.alert('Job posted', 'Your job is now live in the marketplace.');
      setTitle('');
      setDescription('');
      setBudget('');
      setDistrict('');
      setPreferredDate('');
      setSelectedCategoryId('');
      setPhotos([]);
    },
    onError: (error) => {
      Alert.alert('Could not post job', error instanceof Error ? error.message : 'Please try again.');
    },
  });

  const [title, setTitle] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [budget, setBudget] = useState('');
  const [district, setDistrict] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);

  const canSubmit = useMemo(
    () => Boolean(title && selectedCategoryId && description && budget && district),
    [budget, description, district, selectedCategoryId, title],
  );

  return (
    <ScrollView contentContainerStyle={styles.content} style={styles.screen}>
      <View style={styles.headerCard}>
        <Text style={styles.title}>Post Job</Text>
        <Text style={styles.subtitle}>Describe the work clearly so providers can price it fast and accurately.</Text>
      </View>

      <View style={styles.formCard}>
        <InputField label="Title" onChangeText={setTitle} placeholder="Fix leaking kitchen sink" value={title} />
        <InputField label="Description" multiline onChangeText={setDescription} placeholder="Describe the problem in detail." value={description} />
        <InputField keyboardType="numeric" label="Budget" onChangeText={setBudget} placeholder="120" value={budget} />
        <InputField label="District" onChangeText={setDistrict} placeholder="Yunusobod" value={district} />
        <InputField label="Preferred date" onChangeText={setPreferredDate} placeholder="2026-04-15 or 2026-04-15T09:00:00.000Z" value={preferredDate} />
      </View>

      <Text style={styles.sectionTitle}>Choose category</Text>
      {categoriesQuery.isLoading ? <SkeletonBlock height={96} /> : null}
      {categoriesQuery.isError ? (
        <StateCard title="Categories unavailable" description="We could not load categories from the backend." actionLabel="Retry" onAction={() => categoriesQuery.refetch()} />
      ) : null}
      <View style={styles.categoryGrid}>
        {categoriesQuery.data?.map((category) => (
          <Text
            key={category.id}
            onPress={() => setSelectedCategoryId(category.id)}
            style={[styles.categoryChip, selectedCategoryId === category.id && styles.activeCategoryChip]}
          >
            {category.name}
          </Text>
        ))}
      </View>

      <Button
        label={photos.length ? `Add more photos (${photos.length})` : 'Upload photos'}
        onPress={async () => {
          const result = await ImagePicker.launchImageLibraryAsync({
            allowsMultipleSelection: true,
            selectionLimit: 5,
          });

          if (!result.canceled) {
            setPhotos((current) => [...current, ...result.assets.map((asset) => asset.uri)]);
          }
        }}
        variant="secondary"
      />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.photos}>
        {photos.map((photo) => (
          <Image key={photo} source={{ uri: photo }} style={styles.photo} />
        ))}
      </ScrollView>

      <Button
        disabled={!canSubmit || createJobMutation.isPending}
        label="Submit Job"
        loading={createJobMutation.isPending}
        onPress={() => {
          createJobMutation.mutate({
            title,
            categoryId: selectedCategoryId,
            description,
            budget: Number(budget),
            district,
            preferredDate: normalizePreferredDate(preferredDate),
            photos,
          });
        }}
      />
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
  header: {
    gap: 6,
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
  formCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.xl,
    padding: theme.spacing.md,
    gap: theme.spacing.md,
    ...theme.shadow.card,
  },
  sectionTitle: {
    fontWeight: '700',
    color: theme.colors.dark,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    color: theme.colors.dark,
    overflow: 'hidden',
  },
  activeCategoryChip: {
    backgroundColor: theme.colors.accent,
    borderColor: theme.colors.accent,
    color: '#fff',
  },
  photos: {
    gap: 12,
  },
  photo: {
    width: 120,
    height: 120,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.skeleton,
  },
});

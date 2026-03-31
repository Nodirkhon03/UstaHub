import { StyleSheet, Text, View } from 'react-native';

import { Button } from '../components/Button';
import { ScreenLayout } from '../components/ScreenLayout';
import { theme } from '../styles/theme';

const steps = [
  { icon: '📝', title: 'Post a job', description: 'Describe the work in under a minute.' },
  { icon: '💬', title: 'Receive offers', description: 'Local ustas send clear prices and timelines.' },
  { icon: '⭐', title: 'Choose the best usta', description: 'Compare reviews, accept, and start chatting.' },
];

export function OnboardingScreen({
  goToLogin,
  goToRegister,
}: {
  goToLogin: () => void;
  goToRegister: () => void;
}) {
  return (
    <ScreenLayout subtitle="Simple home services for Uzbekistan, built around speed and trust." title="How UstaHub works">
      <View style={styles.heroCard}>
        <Text style={styles.heroTitle}>Find the right usta fast</Text>
        <Text style={styles.heroCopy}>Post once, get offers, choose confidently. That is the whole flow.</Text>
        <Button label="Start in 30 seconds" onPress={goToRegister} />
        <Button label="I already have an account" onPress={goToLogin} variant="secondary" />
      </View>

      <View style={styles.steps}>
        {steps.map((step, index) => (
          <View key={step.title} style={styles.stepCard}>
            <View style={styles.stepIcon}>
              <Text style={styles.stepIconText}>{step.icon}</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepNumber}>Step {index + 1}</Text>
              <Text style={styles.stepTitle}>{step.title}</Text>
              <Text style={styles.stepDescription}>{step.description}</Text>
            </View>
          </View>
        ))}
      </View>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    gap: theme.spacing.md,
    padding: theme.spacing.lg,
    borderRadius: theme.radius.xl,
    backgroundColor: theme.colors.card,
    ...theme.shadow.card,
  },
  heroTitle: {
    color: theme.colors.dark,
    fontSize: 26,
    fontWeight: '800',
  },
  heroCopy: {
    color: theme.colors.muted,
    lineHeight: 22,
  },
  steps: {
    gap: 12,
  },
  stepCard: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    padding: theme.spacing.md,
    borderRadius: theme.radius.xl,
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadow.card,
  },
  stepIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.surface,
  },
  stepIconText: {
    fontSize: 22,
  },
  stepContent: {
    flex: 1,
    gap: 4,
  },
  stepNumber: {
    color: theme.colors.accent,
    fontWeight: '800',
    fontSize: 12,
    textTransform: 'uppercase',
  },
  stepTitle: {
    color: theme.colors.dark,
    fontWeight: '800',
    fontSize: 18,
  },
  stepDescription: {
    color: theme.colors.muted,
    lineHeight: 20,
  },
});

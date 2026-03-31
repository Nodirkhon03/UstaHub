import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { theme } from '../styles/theme';

import { Button } from './Button';
import { InputField } from './InputField';

export function CreateOfferForm({
  jobId,
  onSubmit,
  disabled,
}: {
  jobId: string;
  disabled?: boolean;
  onSubmit: (payload: { jobId: string; price: number; message: string }) => Promise<void>;
}) {
  const [price, setPrice] = useState('');
  const [message, setMessage] = useState('');
  const [estimatedTime, setEstimatedTime] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const suggestions = ['I can complete this job today.', 'I can come this afternoon.', 'I have done similar jobs in this district.'];

  return (
    <View style={styles.form}>
      <InputField keyboardType="numeric" label="Offer price" onChangeText={setPrice} placeholder="150" value={price} />
      <InputField
        label="Estimated completion time"
        onChangeText={setEstimatedTime}
        placeholder="Today, 2 hours, or tomorrow morning"
        value={estimatedTime}
      />
      <View style={styles.suggestions}>
        {suggestions.map((suggestion) => (
          <Pressable key={suggestion} onPress={() => setMessage(suggestion)} style={styles.suggestionChip}>
            <Text style={styles.suggestionText}>{suggestion}</Text>
          </Pressable>
        ))}
      </View>
      <InputField label="Offer message" multiline onChangeText={setMessage} placeholder="Describe your plan and timeline." value={message} />
      <Button
        disabled={disabled || submitting}
        label={submitting ? 'Sending...' : 'Send Offer'}
        onPress={async () => {
          const parsedPrice = Number(price);
          if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
            Alert.alert('Invalid price', 'Please enter a valid offer price.');
            return;
          }

          if (!message.trim()) {
            Alert.alert('Missing message', 'Add a short note so the customer knows why you are a good fit.');
            return;
          }

          const finalMessage = estimatedTime.trim()
            ? `${message.trim()}\nEstimated completion: ${estimatedTime.trim()}`
            : message.trim();

          try {
            setSubmitting(true);
            await onSubmit({ jobId, price: parsedPrice, message: finalMessage });
            setPrice('');
            setMessage('');
            setEstimatedTime('');
          } finally {
            setSubmitting(false);
          }
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: theme.spacing.md,
    padding: theme.spacing.md,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.card,
  },
  suggestions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  suggestionChip: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: theme.colors.subtle,
  },
  suggestionText: {
    color: theme.colors.blue,
    fontSize: 12,
    fontWeight: '700',
  },
});

import { useMemo, useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '../components/Button';
import { InputField } from '../components/InputField';
import { ScreenLayout } from '../components/ScreenLayout';
import { useAuth } from '../hooks/useAuth';
import {
  formatUzbekPhone,
  getPasswordStrength,
  toApiPhone,
  validateEmail,
  validateName,
  validatePassword,
  validateUzbekPhone,
} from '../utils/auth-form';

export function RegisterScreen({ goToLogin }: { goToLogin: () => void }) {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<'customer' | 'provider'>('customer');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const phoneRef = useRef<TextInput>(null);
  const emailRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);
  const confirmPasswordRef = useRef<TextInput>(null);

  const nameError = useMemo(() => (name ? validateName(name) : null), [name]);
  const phoneError = useMemo(() => (phone ? validateUzbekPhone(phone) : null), [phone]);
  const emailError = useMemo(() => (email ? validateEmail(email) : null), [email]);
  const passwordError = useMemo(() => (password ? validatePassword(password) : null), [password]);
  const confirmPasswordError = useMemo(() => {
    if (!confirmPassword) {
      return null;
    }

    return password === confirmPassword ? null : 'Passwords do not match';
  }, [confirmPassword, password]);
  const strength = useMemo(() => getPasswordStrength(password), [password]);
  const canSubmit = !nameError && !phoneError && !emailError && !passwordError && !confirmPasswordError && Boolean(name && phone && email && password && confirmPassword);

  return (
    <ScreenLayout subtitle="Fast signup, live checks, and a clear role choice so you can start in under 30 seconds." title="Join UstaHub">
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.card}>
          <View style={styles.switcher}>
            <Button
              label="Customer"
              onPress={() => setRole('customer')}
              variant={role === 'customer' ? 'primary' : 'secondary'}
            />
            <Button
              label="Provider"
              onPress={() => setRole('provider')}
              variant={role === 'provider' ? 'primary' : 'secondary'}
            />
          </View>

          <InputField
            autoCapitalize="words"
            autoFocus
            inputRef={undefined}
            label="Name"
            onChangeText={setName}
            onSubmitEditing={() => phoneRef.current?.focus()}
            placeholder="Aziza Karimova"
            returnKeyType="next"
            textContentType="name"
            value={name}
          />
          <ValidationText error={nameError} success={name.length >= 2 && !nameError ? 'Looks good' : undefined} />

          <InputField
            inputRef={phoneRef}
            keyboardType="phone-pad"
            label="Phone Number"
            onChangeText={(value) => setPhone(formatUzbekPhone(value))}
            onSubmitEditing={() => emailRef.current?.focus()}
            placeholder="+998 90 123 45 67"
            returnKeyType="next"
            textContentType="telephoneNumber"
            value={phone}
          />
          <ValidationText error={phoneError} success={validateUzbekPhone(phone) === null ? 'Valid phone number' : undefined} />

          <InputField
            autoCapitalize="none"
            autoComplete="email"
            inputRef={emailRef}
            keyboardType="email-address"
            label="Email"
            onChangeText={setEmail}
            onSubmitEditing={() => passwordRef.current?.focus()}
            placeholder="you@example.com"
            returnKeyType="next"
            textContentType="emailAddress"
            value={email}
          />
          <ValidationText error={emailError} success={validateEmail(email) === null ? 'Valid email' : undefined} />

          <InputField
            autoCapitalize="none"
            autoComplete="password"
            inputRef={passwordRef}
            label="Password"
            onChangeText={setPassword}
            onRightPress={() => setShowPassword((value) => !value)}
            onSubmitEditing={() => confirmPasswordRef.current?.focus()}
            placeholder="Create a strong password"
            returnKeyType="next"
            rightLabel={showPassword ? 'Hide' : 'Show'}
            secureTextEntry={!showPassword}
            textContentType="newPassword"
            value={password}
          />
          <ValidationText error={passwordError} success={!passwordError && password ? 'Strong enough to continue' : undefined} />
          <View style={styles.strengthTrack}>
            <View style={[styles.strengthFill, { width: `${strength.progress * 100}%` }]} />
          </View>
          <Text style={styles.strengthLabel}>Password strength: {strength.label}</Text>

          <InputField
            autoCapitalize="none"
            autoComplete="password"
            inputRef={confirmPasswordRef}
            label="Confirm Password"
            onChangeText={setConfirmPassword}
            onRightPress={() => setShowConfirmPassword((value) => !value)}
            placeholder="Repeat your password"
            returnKeyType="done"
            rightLabel={showConfirmPassword ? 'Hide' : 'Show'}
            secureTextEntry={!showConfirmPassword}
            textContentType="password"
            value={confirmPassword}
          />
          <ValidationText error={confirmPasswordError} success={confirmPassword && !confirmPasswordError ? 'Passwords match' : undefined} />

          <Button
            disabled={!canSubmit}
            label="Create account"
            onPress={async () => {
              try {
                await register({
                  name: name.trim(),
                  phone: toApiPhone(phone),
                  email: email.trim().toLowerCase(),
                  password,
                  role,
                });
              } catch (error) {
                Alert.alert('Registration failed', error instanceof Error ? error.message : 'Try again');
              }
            }}
          />
          <View style={styles.row}>
            <Text style={styles.copy}>Already have an account?</Text>
            <Text onPress={goToLogin} style={styles.link}>
              Login
            </Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </ScreenLayout>
  );
}

function ValidationText({ error, success }: { error?: string | null; success?: string }) {
  if (error) {
    return <Text style={styles.error}>✖ {error}</Text>;
  }

  if (success) {
    return <Text style={styles.success}>✔ {success}</Text>;
  }

  return null;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  card: {
    gap: 8,
    padding: 18,
    borderRadius: 24,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#d9d9d9',
  },
  switcher: {
    gap: 12,
  },
  copy: {
    color: '#607187',
  },
  link: {
    color: '#ff5833',
    fontWeight: '700',
  },
  error: {
    color: '#d64550',
    fontSize: 12,
    fontWeight: '700',
  },
  success: {
    color: '#1a936f',
    fontSize: 12,
    fontWeight: '700',
  },
  strengthTrack: {
    height: 8,
    borderRadius: 999,
    backgroundColor: '#e6eaef',
    overflow: 'hidden',
  },
  strengthFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: '#ff5833',
  },
  strengthLabel: {
    color: '#385772',
    fontSize: 12,
    fontWeight: '700',
  },
});

import { useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '../components/Button';
import { InputField } from '../components/InputField';
import { ScreenLayout } from '../components/ScreenLayout';
import { useAuth } from '../hooks/useAuth';

export function LoginScreen({ goToRegister }: { goToRegister: () => void }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const passwordRef = useRef<TextInput>(null);

  return (
    <ScreenLayout subtitle="Continue where you left off and get back to your jobs fast." title="Welcome back">
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.card}>
          <InputField
            autoCapitalize="none"
            autoComplete="email"
            inputRef={undefined}
            keyboardType="email-address"
            label="Email"
            onChangeText={setEmail}
            onSubmitEditing={() => passwordRef.current?.focus()}
            placeholder="you@example.com"
            returnKeyType="next"
            textContentType="emailAddress"
            value={email}
          />
          <InputField
            autoCapitalize="none"
            autoComplete="password"
            inputRef={passwordRef}
            label="Password"
            onChangeText={setPassword}
            onRightPress={() => setShowPassword((value) => !value)}
            placeholder="Enter your password"
            returnKeyType="done"
            rightLabel={showPassword ? 'Hide' : 'Show'}
            secureTextEntry={!showPassword}
            textContentType="password"
            value={password}
          />
          <Button
            label="Login"
            onPress={async () => {
              try {
                await login({ email, password });
              } catch (error) {
                Alert.alert('Login failed', error instanceof Error ? error.message : 'Try again');
              }
            }}
          />
          <View style={styles.row}>
            <Text style={styles.copy}>No account yet?</Text>
            <Text onPress={goToRegister} style={styles.link}>
              Register
            </Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  card: {
    gap: 14,
    padding: 18,
    borderRadius: 24,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#d9d9d9',
  },
  copy: {
    color: '#607187',
  },
  link: {
    color: '#ff5833',
    fontWeight: '700',
  },
});

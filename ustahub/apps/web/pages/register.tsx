import { useRouter } from 'next/router';
import { useMemo, useState } from 'react';

import { AuthShowcase } from '../components/AuthShowcase';
import { Button } from '../components/Button';
import { InputField } from '../components/InputField';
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

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<'customer' | 'provider'>('customer');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');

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
    <main className="page">
      <div className="auth-shell">
        <AuthShowcase />
        <div className="auth-form-card">
          <p className="eyebrow">Create Account</p>
          <h1>Join UstaHub</h1>
          <p className="muted">Fast signup with live checks so you can start in under 30 seconds.</p>

          <div className="auth-role-switch">
            <Button onClick={() => setRole('customer')} type="button" variant={role === 'customer' ? 'primary' : 'secondary'}>
              Customer
            </Button>
            <Button onClick={() => setRole('provider')} type="button" variant={role === 'provider' ? 'primary' : 'secondary'}>
              Provider
            </Button>
          </div>

          <InputField autoFocus label="Name" onChange={(event) => setName(event.target.value)} placeholder="Aziza Karimova" value={name} />
          <ValidationText error={nameError} success={name.length >= 2 && !nameError ? 'Looks good' : undefined} />

          <InputField
            inputMode="tel"
            label="Phone Number"
            onChange={(event) => setPhone(formatUzbekPhone(event.target.value))}
            placeholder="+998 90 123 45 67"
            value={phone}
          />
          <ValidationText error={phoneError} success={validateUzbekPhone(phone) === null ? 'Valid phone number' : undefined} />

          <InputField
            autoComplete="email"
            inputMode="email"
            label="Email"
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            type="email"
            value={email}
          />
          <ValidationText error={emailError} success={validateEmail(email) === null ? 'Valid email' : undefined} />

          <div className="password-row">
            <span className="muted">Password</span>
            <button className="btn btn-ghost" onClick={() => setShowPassword((value) => !value)} type="button">
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
          <InputField
            autoComplete="new-password"
            label=""
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Create a strong password"
            type={showPassword ? 'text' : 'password'}
            value={password}
          />
          <ValidationText error={passwordError} success={!passwordError && password ? 'Strong enough to continue' : undefined} />
          <div className="strength-track">
            <div className="strength-fill" style={{ width: `${strength.progress}%` }} />
          </div>
          <p className="muted">Password strength: {strength.label}</p>

          <div className="password-row">
            <span className="muted">Confirm Password</span>
            <button className="btn btn-ghost" onClick={() => setShowConfirmPassword((value) => !value)} type="button">
              {showConfirmPassword ? 'Hide' : 'Show'}
            </button>
          </div>
          <InputField
            autoComplete="new-password"
            label=""
            onChange={(event) => setConfirmPassword(event.target.value)}
            placeholder="Repeat your password"
            type={showConfirmPassword ? 'text' : 'password'}
            value={confirmPassword}
          />
          <ValidationText error={confirmPasswordError} success={confirmPassword && !confirmPasswordError ? 'Passwords match' : undefined} />

          {error ? <p className="validation-error">{error}</p> : null}
          <Button
            disabled={!canSubmit}
            onClick={async () => {
              try {
                await register({
                  name: name.trim(),
                  phone: toApiPhone(phone),
                  email: email.trim().toLowerCase(),
                  password,
                  role,
                });
                await router.push('/dashboard');
              } catch (error) {
                setError(error instanceof Error ? error.message : 'Registration failed');
              }
            }}
          >
            Create account
          </Button>
          <p className="muted">Already have an account? <a href="/login">Login</a></p>
        </div>
      </div>
    </main>
  );
}

function ValidationText({ error, success }: { error?: string | null; success?: string }) {
  if (error) {
    return <p className="validation-error">✖ {error}</p>;
  }

  if (success) {
    return <p className="validation-ok">✔ {success}</p>;
  }

  return null;
}

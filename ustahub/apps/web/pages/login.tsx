import { useRouter } from 'next/router';
import { useState } from 'react';

import { AuthShowcase } from '../components/AuthShowcase';
import { Button } from '../components/Button';
import { InputField } from '../components/InputField';
import { useAuth } from '../hooks/useAuth';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  return (
    <main className="page">
      <div className="auth-shell">
        <AuthShowcase />
        <div className="auth-form-card">
          <p className="eyebrow">Welcome Back</p>
          <h1>Login to UstaHub</h1>
          <p className="muted">Open your dashboard, manage jobs, and continue conversations with providers.</p>
          <InputField
            autoComplete="email"
            autoFocus
            label="Email"
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            type="email"
            value={email}
          />
          <div className="password-row">
            <span className="muted">Password</span>
            <button className="btn btn-ghost" onClick={() => setShowPassword((value) => !value)} type="button">
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
          <InputField
            autoComplete="current-password"
            label=""
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password"
            type={showPassword ? 'text' : 'password'}
            value={password}
          />
          {error ? <p className="validation-error">{error}</p> : null}
          <Button
            onClick={async () => {
              try {
                await login({ email, password });
                await router.push('/dashboard');
              } catch (error) {
                setError(error instanceof Error ? error.message : 'Login failed');
              }
            }}
          >
            Login
          </Button>
          <p className="muted">No account yet? <a href="/register">Create one</a></p>
        </div>
      </div>
    </main>
  );
}

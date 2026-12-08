import { useState, type FormEvent, type ReactNode } from 'react';
import { GoogleSignInButton } from '../components/GoogleSignInButton';
import { Icon } from '../components/Icon';
import { useAuth } from '../context/useAuth';

type LoginProps = { onNavigate: (path: string) => void; onNotify: (message: string) => void };

export function Login({ onNavigate, onNotify }: LoginProps) {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError('');
    if (!email || !password) {
      setError('Enter your email and password to continue.');
      return;
    }
    setIsSubmitting(true);
    try {
      await signIn(email, password);
      onNavigate('/dashboard');
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : 'Unable to sign in.');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function quickSignIn(demoEmail: string, demoPassword: string) {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
    setIsSubmitting(true);
    try {
      await signIn(demoEmail, demoPassword);
      onNavigate(demoEmail.startsWith('admin@') ? '/admin' : '/dashboard');
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : 'Unable to sign in.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="Welcome back"
      title="Your next connection starts here."
      description="Sign in to access your talent profile, AI recommendations, mentorship requests, and opportunity tracker."
      alternate="New to GrowLink AI?"
      action="Create an account"
      onAction={() => onNavigate('/register')}
      onHome={() => onNavigate('/')}
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <GoogleSignInButton
          mode="signin"
          disabled={isSubmitting}
          onSuccess={() => {
            onNotify('Signed in with Google.');
            onNavigate('/dashboard');
          }}
          onError={setError}
        />

        <div className="auth-divider" aria-hidden="true">
          <span>or continue with email</span>
        </div>

        <label className="auth-field">
          <span>Email address</span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            required
          />
        </label>
        <label className="auth-field">
          <span>Password</span>
          <div className="auth-password">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
        </label>
        {error && (
          <p className="auth-error" role="alert">
            {error}
          </p>
        )}
        <button className="button button--primary button--large auth-submit" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Signing in...' : 'Sign in'} {!isSubmitting && <Icon name="arrow" size={17} />}
        </button>

        {import.meta.env.DEV && (
          <div className="auth-demo-box">
            <small>LOCAL DEV QUICK ACCESS</small>
            <div>
              <button
                type="button"
                className="button button--outline"
                disabled={isSubmitting}
                onClick={() => void quickSignIn('learner@growlink.lk', 'GrowLink@2026')}
              >
                Demo Learner
              </button>
              <button
                type="button"
                className="button button--outline"
                disabled={isSubmitting}
                onClick={() => void quickSignIn('kavitha.s@growlink.lk', 'GrowLink@2026')}
              >
                Demo Mentor
              </button>
              <button
                type="button"
                className="button button--outline"
                disabled={isSubmitting}
                onClick={() => void quickSignIn('admin@growlink.lk', 'GrowLink@2026')}
              >
                Demo Admin
              </button>
            </div>
          </div>
        )}

        <p className="auth-security">
          JWT access tokens remain scoped to your active browser session and are never exposed in public profiles.
        </p>
      </form>
    </AuthLayout>
  );
}

type AuthLayoutProps = {
  eyebrow: string;
  title: string;
  description: string;
  alternate: string;
  action: string;
  onAction: () => void;
  onHome: () => void;
  children: ReactNode;
};

export function AuthLayout({
  eyebrow,
  title,
  description,
  alternate,
  action,
  onAction,
  onHome,
  children,
}: AuthLayoutProps) {
  return (
    <main className="auth-page">
      <div className="auth-page__visual">
        <a
          className="brand brand--auth"
          href="/"
          onClick={(event) => {
            event.preventDefault();
            onHome();
          }}
        >
          <span className="brand__mark">
            <span>G</span>
          </span>
          <span className="brand__name">
            GrowLink <em>AI</em>
          </span>
        </a>
        <div className="auth-page__quote">
          <span className="auth-quote-mark">“</span>
          <p>One person&apos;s knowledge can become another person&apos;s opportunity.</p>
          <span className="auth-page__quote-label">GrowLink AI · Vavuniya Community Network</span>
        </div>
        <div className="auth-page__orbit">
          <span>Learn</span>
          <span>Connect</span>
          <span>Grow</span>
          <b>G</b>
        </div>
      </div>
      <div className="auth-page__form">
        <div className="auth-page__form-inner">
          <p className="eyebrow">{eyebrow}</p>
          <h1>{title}</h1>
          <p className="auth-page__description">{description}</p>
          {children}
          <p className="auth-page__alternate">
            {alternate}{' '}
            <button type="button" onClick={onAction}>
              {action}
            </button>
          </p>
          <button className="auth-back" type="button" onClick={onHome}>
            ← Back to GrowLink AI home
          </button>
        </div>
      </div>
    </main>
  );
}

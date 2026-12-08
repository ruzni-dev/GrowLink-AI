import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/useAuth';
import { getGoogleAuthConfig } from '../services/auth';

type GoogleCredentialResponse = {
  credential?: string;
};

type GoogleAccountsId = {
  initialize: (options: {
    client_id: string;
    callback: (response: GoogleCredentialResponse) => void;
    auto_select?: boolean;
    cancel_on_tap_outside?: boolean;
  }) => void;
  renderButton: (
    element: HTMLElement,
    options: {
      theme?: 'outline' | 'filled_blue' | 'filled_black';
      size?: 'large' | 'medium' | 'small';
      shape?: 'rectangular' | 'pill' | 'circle' | 'square';
      text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin';
      width?: number;
      logo_alignment?: 'left' | 'center';
    },
  ) => void;
};

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: GoogleAccountsId;
      };
    };
  }
}

let gsiScriptPromise: Promise<void> | null = null;

function loadGoogleIdentityScript(): Promise<void> {
  if (typeof window === 'undefined') return Promise.reject(new Error('No browser window'));
  if (window.google?.accounts?.id) return Promise.resolve();
  if (gsiScriptPromise) return gsiScriptPromise;

  gsiScriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-google-gsi="true"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('Failed to load Google Sign-In script.')), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.dataset.googleGsi = 'true';
    script.onload = () => resolve();
    script.onerror = () => {
      gsiScriptPromise = null;
      reject(new Error('Unable to load Google Identity Services. Check network access.'));
    };
    document.head.appendChild(script);
  });

  return gsiScriptPromise;
}

type GoogleSignInButtonProps = {
  mode?: 'signin' | 'signup';
  disabled?: boolean;
  onSuccess: () => void;
  onError: (message: string) => void;
};

export function GoogleSignInButton({
  mode = 'signin',
  disabled = false,
  onSuccess,
  onError,
}: GoogleSignInButtonProps) {
  const { signInWithGoogle } = useAuth();
  const hostRef = useRef<HTMLDivElement>(null);
  const callbacksRef = useRef({ signInWithGoogle, onSuccess, onError });
  callbacksRef.current = { signInWithGoogle, onSuccess, onError };

  const envClientId = (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined)?.trim() || '';
  const [clientId, setClientId] = useState<string>(envClientId);
  const [gisReady, setGisReady] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [setupHintOpen, setSetupHintOpen] = useState(false);

  useEffect(() => {
    if (envClientId) return;
    let active = true;
    void getGoogleAuthConfig().then((cfg) => {
      if (active && cfg.enabled && cfg.clientId) {
        setClientId(cfg.clientId);
      }
    });
    return () => {
      active = false;
    };
  }, [envClientId]);

  useEffect(() => {
    if (!clientId) return;
    let active = true;

    void loadGoogleIdentityScript()
      .then(() => {
        if (!active || !hostRef.current || !window.google?.accounts?.id) return;

        window.google.accounts.id.initialize({
          client_id: clientId,
          auto_select: false,
          cancel_on_tap_outside: true,
          callback: (response) => {
            if (!response.credential) {
              callbacksRef.current.onError('Google sign-in did not return a credential.');
              return;
            }
            setSubmitting(true);
            callbacksRef.current.onError('');
            void callbacksRef.current
              .signInWithGoogle(response.credential)
              .then(() => {
                callbacksRef.current.onSuccess();
              })
              .catch((err: unknown) => {
                callbacksRef.current.onError(
                  err instanceof Error ? err.message : 'Unable to sign in with Google.',
                );
              })
              .finally(() => {
                if (active) setSubmitting(false);
              });
          },
        });

        hostRef.current.innerHTML = '';
        const boxWidth = Math.max(240, Math.min(440, hostRef.current.clientWidth || 360));
        window.google.accounts.id.renderButton(hostRef.current, {
          theme: 'outline',
          size: 'large',
          shape: 'pill',
          text: mode === 'signup' ? 'signup_with' : 'continue_with',
          width: boxWidth,
          logo_alignment: 'left',
        });
        setGisReady(true);
      })
      .catch(() => {
        if (active) setGisReady(false);
      });

    return () => {
      active = false;
    };
  }, [clientId, mode]);

  const label = mode === 'signup' ? 'Sign up with Google' : 'Continue with Google';

  return (
    <div className="auth-google-wrap">
      {clientId ? (
        <div className={`auth-google-gis-shell ${disabled || submitting ? 'is-busy' : ''}`}>
          <div ref={hostRef} className="auth-google-gis-host" aria-label={label} />
          {!gisReady && (
            <div className="auth-google-btn auth-google-btn--loading" aria-hidden="true">
              <GoogleMark />
              <span>Preparing Google Sign-In...</span>
            </div>
          )}
          {submitting && (
            <div className="auth-google-overlay" role="status">
              <span className="loading-spinner" />
              <span>Verifying Google account...</span>
            </div>
          )}
        </div>
      ) : (
        <>
          <button
            type="button"
            className="button auth-google-btn"
            disabled={disabled || submitting}
            onClick={() => setSetupHintOpen((prev) => !prev)}
          >
            <GoogleMark />
            <span>{label}</span>
          </button>

          {setupHintOpen && (
            <div className="auth-google-note" role="status">
              <strong>Google OAuth Client ID required</strong>
              <p>
                Set environment variable <code>GOOGLE_CLIENT_ID</code> on the backend (or{' '}
                <code>VITE_GOOGLE_CLIENT_ID</code> in <code>frontend/.env</code>) with your Google Web
                Client ID and restart to activate live Google sign-in.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.08.72-2.46 1.16-4.22 1.16-3.24 0-5.98-2.19-6.96-5.13H1.03v3.14C3.04 21.14 7.18 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.04 14.02A7.22 7.22 0 0 1 4.66 12c0-.7.13-1.38.38-2.02V6.84H1.03A11.98 11.98 0 0 0 0 12c0 1.93.46 3.76 1.03 5.16l4.01-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.8 0 3.41.62 4.68 1.83l3.51-3.51C18.07 1.19 15.3 0 12 0 7.18 0 3.04 2.86 1.03 6.84l4.01 3.14C6.02 6.94 8.76 4.75 12 4.75Z"
      />
    </svg>
  );
}

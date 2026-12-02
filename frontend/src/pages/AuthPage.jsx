import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAtlas } from '../context/AtlasContext';

export default function AuthPage({ initialMode = 'login' }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { login, register, isAuthenticated } = useAuth();
  const { showToast } = useAtlas();

  // Determine mode from route path: /signup or /register vs /login
  const isSignUpRoute = location.pathname === '/signup' || location.pathname === '/register' || initialMode === 'signup';
  const [isLoginView, setIsLoginView] = useState(!isSignUpRoute);

  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // UI state
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const isSignUp = location.pathname === '/signup' || location.pathname === '/register' || initialMode === 'signup';
    setIsLoginView(!isSignUp);
    setError('');
    setSuccessMessage('');
  }, [location.pathname, initialMode]);

  useEffect(() => {
    if (isAuthenticated && !successMessage) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, navigate, successMessage]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    // Client-side validations
    const cleanEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!cleanEmail || !emailRegex.test(cleanEmail)) {
      setError('Please provide a valid email address.');
      return;
    }

    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (!isLoginView) {
      if (!name.trim()) {
        setError('Please enter your full name.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match. Please verify both password fields.');
        return;
      }
    }

    setSubmitting(true);

    try {
      if (isLoginView) {
        await login(cleanEmail, password);
        showToast('Welcome back to WORLDLY Atlas!');
        navigate('/', { replace: true });
      } else {
        const res = await register(name.trim(), cleanEmail, password);
        const successMsg = res?.message || 'Explorer account created successfully in Atlas!';
        setSuccessMessage(successMsg);
        showToast(successMsg);

        // Clear fields
        setName('');
        setEmail('');
        setPassword('');
        setConfirmPassword('');

        // Smooth transition into authenticated session
        setTimeout(() => {
          navigate('/', { replace: true });
        }, 1200);
      }
    } catch (err) {
      setError(err.message || 'Authentication error. Please check your inputs and try again.');
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemo() {
    setEmail('explorer@worldly.atlas');
    setPassword('password123');
    setIsLoginView(true);
    setError('');
    setSuccessMessage('');
  }

  return (
    <main className="max-w-md mx-auto px-gutter-mobile pt-8 pb-16">
      <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/30 shadow-xl p-6 sm:p-8 space-y-6 animate-in fade-in duration-200">
        {/* Brand & Header */}
        <div className="text-center space-y-2">
          <Link
            to="/"
            className="inline-flex w-14 h-14 rounded-2xl bg-primary-container text-on-primary items-center justify-center shadow-md hover:scale-105 transition-transform"
            title="Return to World Map"
          >
            <span className="material-symbols-outlined text-secondary-container text-3xl">public</span>
          </Link>
          <h1 className="text-[26px] sm:text-headline-sm font-bold text-on-surface">
            {isLoginView ? 'Sign In to WORLDLY' : 'Create Your Explorer Account'}
          </h1>
          <p className="text-body-sm text-on-surface-variant max-w-sm mx-auto">
            {isLoginView
              ? 'Access your saved country dossiers, research tasks, and cartographic telemetry.'
              : 'Join the global atlas community to record expeditions and track geopolitical studies.'}
          </p>
        </div>

        {/* Success Banner */}
        {successMessage && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-body-sm flex items-start gap-2.5">
            <span className="material-symbols-outlined text-emerald-600 text-[22px] shrink-0">check_circle</span>
            <div>
              <strong className="block font-semibold">Registration Successful!</strong>
              <span>{successMessage}</span>
            </div>
          </div>
        )}

        {/* Error Banner */}
        {error && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-300 text-red-900 text-body-sm flex items-start gap-2.5">
            <span className="material-symbols-outlined text-red-600 text-[20px] shrink-0">error</span>
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLoginView && (
            <div className="space-y-1">
              <label className="text-label-md font-semibold text-on-surface block">
                Full Name <span className="text-secondary">*</span>
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3.5 top-3 text-outline text-[18px]">person</span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Marco Polo"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface placeholder:text-outline text-body-md focus:border-secondary focus:ring-2 focus:ring-secondary/20 outline-none transition-all"
                />
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-label-md font-semibold text-on-surface block">
              Email Address <span className="text-secondary">*</span>
            </label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3.5 top-3 text-outline text-[18px]">mail</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. explorer@worldly.atlas"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface placeholder:text-outline text-body-md focus:border-secondary focus:ring-2 focus:ring-secondary/20 outline-none transition-all"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-label-md font-semibold text-on-surface block">
              Password <span className="text-secondary">*</span>
            </label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3.5 top-3 text-outline text-[18px]">lock</span>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface placeholder:text-outline text-body-md focus:border-secondary focus:ring-2 focus:ring-secondary/20 outline-none transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2.5 p-1 text-outline hover:text-on-surface transition-colors"
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                <span className="material-symbols-outlined text-[18px]">
                  {showPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
          </div>

          {!isLoginView && (
            <div className="space-y-1">
              <label className="text-label-md font-semibold text-on-surface block">
                Confirm Password <span className="text-secondary">*</span>
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3.5 top-3 text-outline text-[18px]">lock_reset</span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface placeholder:text-outline text-body-md focus:border-secondary focus:ring-2 focus:ring-secondary/20 outline-none transition-all"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-primary-container text-on-primary font-semibold text-label-md hover:bg-secondary active:scale-98 transition-all shadow-md mt-2 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {submitting ? (
              <>
                <span className="material-symbols-outlined animate-spin text-[18px]">sync</span>
                <span>{isLoginView ? 'Signing In...' : 'Creating Account...'}</span>
              </>
            ) : (
              <span>{isLoginView ? 'Sign In to WORLDLY' : 'Sign Up'}</span>
            )}
          </button>
        </form>

        {/* Demo Account Quick-Fill (on Login mode) */}
        {isLoginView && (
          <div className="pt-2 text-center border-t border-outline-variant/20">
            <button
              type="button"
              onClick={fillDemo}
              className="text-label-md text-secondary font-semibold hover:underline inline-flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[16px]">vpn_key</span>
              <span>Use Demo Account (explorer@worldly.atlas)</span>
            </button>
          </div>
        )}

        {/* Bottom Link between Login & Sign Up */}
        <div className="text-center text-body-sm text-on-surface-variant pt-2 border-t border-outline-variant/20">
          {isLoginView ? (
            <span>
              Don't have an account?{' '}
              <Link
                to="/signup"
                onClick={() => {
                  setIsLoginView(false);
                  setError('');
                  setSuccessMessage('');
                }}
                className="text-secondary font-bold hover:underline"
              >
                Sign Up
              </Link>
            </span>
          ) : (
            <span>
              Already have an account?{' '}
              <Link
                to="/login"
                onClick={() => {
                  setIsLoginView(true);
                  setError('');
                  setSuccessMessage('');
                }}
                className="text-secondary font-bold hover:underline"
              >
                Sign In
              </Link>
            </span>
          )}
        </div>
      </div>
    </main>
  );
}

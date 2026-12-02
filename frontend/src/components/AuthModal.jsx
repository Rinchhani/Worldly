import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useAtlas } from '../context/AtlasContext';

export default function AuthModal() {
  const { authModalOpen, setAuthModalOpen, login, register } = useAuth();
  const { showToast } = useAtlas();

  const [isLoginView, setIsLoginView] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!authModalOpen) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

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
        showToast('Welcome back, Cartographer!');
        setAuthModalOpen(false);
      } else {
        const res = await register(name.trim(), cleanEmail, password);
        const successMsg = res?.message || 'Atlas account created successfully!';
        setSuccessMessage(successMsg);
        showToast(successMsg);
        setTimeout(() => {
          setAuthModalOpen(false);
          setName('');
          setEmail('');
          setPassword('');
          setConfirmPassword('');
        }, 1000);
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please check your credentials.');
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A192F]/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-surface-container-lowest rounded-2xl border border-outline-variant/30 shadow-2xl p-6 space-y-5">
        {/* Close Button */}
        <button
          onClick={() => setAuthModalOpen(false)}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-outline hover:text-on-surface hover:bg-surface-container-low transition-colors"
          title="Close"
        >
          <span className="material-symbols-outlined text-[20px]">close</span>
        </button>

        {/* Modal Header */}
        <div className="text-center space-y-1">
          <div className="w-12 h-12 mx-auto rounded-xl bg-primary-container text-on-primary flex items-center justify-center shadow-sm">
            <span className="material-symbols-outlined text-secondary-container text-2xl">public</span>
          </div>
          <h2 className="text-headline-sm font-bold text-on-surface">
            {isLoginView ? 'Welcome to WORLDLY' : 'Create Explorer Account'}
          </h2>
          <p className="text-body-sm text-on-surface-variant">
            {isLoginView
              ? 'Sign in to sync your bookmarks, research tasks, and quiz streaks.'
              : 'Join the global cartographic community and unlock custom expeditions.'}
          </p>
        </div>

        {/* Success Message Banner */}
        {successMessage && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-body-sm flex items-center gap-2">
            <span className="material-symbols-outlined text-emerald-600 text-[18px]">check_circle</span>
            <span>{successMessage}</span>
          </div>
        )}

        {/* Error message banner */}
        {error && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-300 text-red-900 text-body-sm flex items-center gap-2">
            <span className="material-symbols-outlined text-red-600 text-[18px]">error</span>
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          {!isLoginView && (
            <div className="space-y-1">
              <label className="text-label-md font-semibold text-on-surface">Full Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Marco Polo"
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface placeholder:text-outline text-body-md focus:border-secondary focus:ring-2 focus:ring-secondary/20 outline-none"
              />
            </div>
          )}

          <div className="space-y-1">
            <label className="text-label-md font-semibold text-on-surface">Email Address *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. explorer@worldly.atlas"
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface placeholder:text-outline text-body-md focus:border-secondary focus:ring-2 focus:ring-secondary/20 outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-label-md font-semibold text-on-surface">Password *</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface placeholder:text-outline text-body-md focus:border-secondary focus:ring-2 focus:ring-secondary/20 outline-none"
            />
          </div>

          {!isLoginView && (
            <div className="space-y-1">
              <label className="text-label-md font-semibold text-on-surface">Confirm Password *</label>
              <input
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface placeholder:text-outline text-body-md focus:border-secondary focus:ring-2 focus:ring-secondary/20 outline-none"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-primary-container text-on-primary font-semibold text-label-md hover:bg-secondary active:scale-98 transition-all shadow-sm flex items-center justify-center gap-2"
          >
            {submitting ? (
              <>
                <span className="material-symbols-outlined animate-spin text-[18px]">sync</span>
                <span>{isLoginView ? 'Signing In...' : 'Registering...'}</span>
              </>
            ) : (
              <span>{isLoginView ? 'Sign In to Atlas' : 'Sign Up'}</span>
            )}
          </button>
        </form>

        {/* Demo Credentials Quick Button */}
        {isLoginView && (
          <div className="pt-2 text-center border-t border-outline-variant/20">
            <button
              type="button"
              onClick={fillDemo}
              className="text-label-md text-secondary font-semibold hover:underline inline-flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-[16px]">vpn_key</span>
              <span>Use Demo Account (explorer@worldly.atlas)</span>
            </button>
          </div>
        )}

        {/* Toggle Login/Register */}
        <div className="text-center text-body-sm text-on-surface-variant border-t border-outline-variant/20 pt-2">
          {isLoginView ? (
            <span>
              Don't have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setIsLoginView(false);
                  setError('');
                  setSuccessMessage('');
                }}
                className="text-secondary font-bold hover:underline"
              >
                Sign Up
              </button>
            </span>
          ) : (
            <span>
              Already registered?{' '}
              <button
                type="button"
                onClick={() => {
                  setIsLoginView(true);
                  setError('');
                  setSuccessMessage('');
                }}
                className="text-secondary font-bold hover:underline"
              >
                Sign In
              </button>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

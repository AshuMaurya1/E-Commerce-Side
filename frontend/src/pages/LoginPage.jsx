import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractErrorMessage } from '../utils/format';
import { authService } from '../services/authService';
import { usePageMeta } from '../hooks/usePageMeta';

export function LoginPage() {
  usePageMeta({
    title: 'Sign in',
    description: 'Sign in to your ShopSphere account.',
    canonicalPath: '/login',
    noindex: true,
  });
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetPassword, setResetPassword] = useState('');
  const [resetSubmitting, setResetSubmitting] = useState(false);

  useEffect(() => {
    if (!resetOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setResetOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [resetOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await login({ email: email.trim(), password });
      toast.success(`Welcome back, ${user.fullName.split(' ')[0]}`);
      if (user.role === 'SUPERADMIN' && from === '/') {
        navigate('/superadmin', { replace: true });
      } else if (user.role === 'ADMIN' && from === '/') {
        navigate('/admin', { replace: true });
      } else {
        navigate(from, { replace: true });
      }
    } catch (err) {
      setError(extractErrorMessage(err, 'Invalid email or password'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(resetPassword)) {
      toast.error('Password must be 8+ characters with uppercase, lowercase, and a number');
      return;
    }
    setResetSubmitting(true);
    try {
      await authService.resetPassword({ email: resetEmail.trim(), newPassword: resetPassword });
      toast.success('Password reset successfully');
      setPassword(resetPassword);
      setResetOpen(false);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Password reset failed'));
    } finally {
      setResetSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md px-3 py-8 sm:px-4 sm:py-14 lg:py-20">
      <div className="rounded-sm border border-zinc-200 bg-white p-5 sm:p-7 lg:p-8">
        <h1 className="text-xl font-semibold tracking-tight text-navy">Sign in to ShopSphere</h1>
        <p className="mt-1 text-sm text-zinc-600">
          Access your orders, saved addresses, and wishlist.
        </p>

        {error && (
          <div role="alert" className="mt-4 rounded-sm border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-medium text-zinc-800 mb-1.5">
              Email address
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-sm border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-navy focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-medium text-zinc-800 mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-sm border border-zinc-300 bg-white px-3 py-2 pr-10 text-sm focus:border-navy focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                setResetEmail(email);
                setResetOpen(true);
              }}
              className="mt-2 ml-auto block text-xs font-medium text-emerald-700 hover:underline"
            >
              Forgot password?
            </button>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-sm bg-navy py-2.5 text-sm font-medium text-white hover:bg-navy-800 disabled:opacity-50 transition-colors"
          >
            {submitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="mt-6 border-t border-zinc-100 pt-5 text-center text-sm text-zinc-600">
          New to ShopSphere?{' '}
          <Link to="/register" className="font-medium text-emerald-700 hover:underline">
            Create an account
          </Link>
        </p>
      </div>

      {resetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-password-title"
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-3 sm:items-center sm:p-4"
          onMouseDown={(e) => { if (e.target === e.currentTarget) setResetOpen(false); }}
        >
          <div className="my-8 w-full max-w-sm rounded-sm border border-zinc-200 bg-white p-5 sm:p-6">
            <div className="mb-4 border-b border-zinc-100 pb-3">
              <h2 id="reset-password-title" className="text-base font-semibold text-navy">Reset password</h2>
              <p className="mt-1 text-xs text-zinc-600">Enter your account email and choose a new password.</p>
            </div>
            <form onSubmit={handleResetPassword} className="space-y-3">
              <div>
                <label htmlFor="reset-email" className="mb-1 block text-xs font-medium text-zinc-700">Email address</label>
                <input id="reset-email" type="email" required value={resetEmail} onChange={(e) => setResetEmail(e.target.value)} className="w-full rounded-sm border border-zinc-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label htmlFor="reset-new-password" className="mb-1 block text-xs font-medium text-zinc-700">New password</label>
                <input id="reset-new-password" type="password" required value={resetPassword} onChange={(e) => setResetPassword(e.target.value)} placeholder="A-Z, a-z, number, 8+ chars" className="w-full rounded-sm border border-zinc-300 px-3 py-2 text-sm" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setResetOpen(false)} className="rounded-sm border border-zinc-300 px-3 py-1.5 text-sm">Cancel</button>
                <button type="submit" disabled={resetSubmitting} className="rounded-sm bg-navy px-4 py-1.5 text-sm font-medium text-white disabled:opacity-50">{resetSubmitting ? 'Resetting...' : 'Reset password'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

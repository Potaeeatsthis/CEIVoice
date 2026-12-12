// src/app/(auth)/register/page.tsx

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';
import { evaluatePassword } from '@/lib/password';
import {
  PasswordRequirements,
  PasswordStrengthBar,
  PasswordVisibilityToggle,
} from '@/components/PasswordUI';

export default function RegisterPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({ full_name: '', email: '', password: '' });
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);

  const ruleResults = evaluatePassword(formData.password);
  const strength = ruleResults.filter(Boolean).length;
  const allPassed = strength === 4;

  const strengthColor =
    strength <= 1 ? 'bg-red-500'
    : strength === 2 ? 'bg-orange-500'
    : strength === 3 ? 'bg-yellow-500'
    : 'bg-green-500';

  const strengthLabel =
    strength === 0 ? null
    : strength <= 1 ? <span className="text-red-400 text-xs font-medium">Weak</span>
    : strength === 2 ? <span className="text-orange-400 text-xs font-medium">Fair</span>
    : strength === 3 ? <span className="text-yellow-400 text-xs font-medium">Good</span>
    : <span className="text-green-400 text-xs font-medium">Strong</span>;

  const passwordsMatch = formData.password === confirmPassword;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!allPassed) {
      setError('Password does not meet all requirements.');
      setPasswordFocused(true);
      return;
    }

    if (!passwordsMatch) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Registration failed');

      router.push('/login');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse: any) => {
    setError('');
    try {
      const res = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken: credentialResponse.credential }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Google auth failed');

      if (data.isNewUser) {
        router.push('/setup-password');
        return;
      }

      const role = data.user.role;
      if (role === 'ADMIN') router.push('/admin/tickets');
      else if (role === 'ASSIGNEE') router.push('/assignee/tickets');
      else router.push('/tickets');
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <GoogleOAuthProvider clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!} locale="en">
      <div className="flex flex-col space-y-2 text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-white">Create an account</h1>
        <p className="text-sm text-zinc-400">Enter your details below to get started</p>
      </div>

      {error && (
        <div className="bg-red-900/30 border border-red-800 text-red-300 px-4 py-3 rounded-md text-sm">
          {error}
        </div>
      )}

      <div className="grid gap-6">
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4">

            {/* Full Name */}
            <div className="grid gap-2">
              <label htmlFor="full_name" className="text-sm font-medium text-zinc-200">Full Name</label>
              <input
                id="full_name"
                type="text"
                required
                autoComplete="name"
                placeholder="John Doe"
                className="flex h-9 w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-1 text-sm text-zinc-100 placeholder:text-zinc-500 shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400"
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              />
            </div>

            {/* Email */}
            <div className="grid gap-2">
              <label htmlFor="email" className="text-sm font-medium text-zinc-200">Email</label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                placeholder="name@example.com"
                className="flex h-9 w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-1 text-sm text-zinc-100 placeholder:text-zinc-500 shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>

            {/* Password */}
            <div className="grid gap-2">
              <label htmlFor="password" className="text-sm font-medium text-zinc-200">Password</label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="new-password"
		  placeholder="Enter Password"
                  className="flex h-9 w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-1 pr-10 text-sm text-zinc-100 placeholder:text-zinc-500 shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  onFocus={() => setPasswordFocused(true)}
                />
                <PasswordVisibilityToggle
                  visible={showPassword}
                  onToggle={() => setShowPassword(!showPassword)}
                  className="absolute right-0 top-0 h-full px-3 text-zinc-400 hover:text-zinc-200 transition-colors"
                />
              </div>

              {/* Strength bar + checklist */}
              {formData.password && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <PasswordStrengthBar score={strength} color={strengthColor} className="flex-1" />
                    {strengthLabel}
                  </div>

                  {passwordFocused && (
                    <PasswordRequirements results={ruleResults} className="space-y-1 pt-0.5" />
                  )}
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <div className="grid gap-2">
              <label htmlFor="confirm_password" className="text-sm font-medium text-zinc-200">
                Confirm Password
              </label>
              <div className="relative">
                <input
                  id="confirm_password"
                  type={showConfirm ? 'text' : 'password'}
                  required
                  autoComplete="new-password"
                  placeholder="Repeat your password"
                  className={`flex h-9 w-full rounded-md border px-3 py-1 pr-10 text-sm text-zinc-100 placeholder:text-zinc-500 shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 bg-zinc-950 ${
                    confirmPassword && !passwordsMatch
                      ? 'border-red-700 focus-visible:ring-red-600'
                      : 'border-zinc-800 focus-visible:ring-zinc-400'
                  }`}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
                <PasswordVisibilityToggle
                  visible={showConfirm}
                  onToggle={() => setShowConfirm(!showConfirm)}
                  className="absolute right-0 top-0 h-full px-3 text-zinc-400 hover:text-zinc-200 transition-colors"
                />
              </div>
              {confirmPassword && !passwordsMatch && (
                <p className="text-xs text-red-400">Passwords do not match</p>
              )}
              {confirmPassword && passwordsMatch && formData.password && (
                <p className="text-xs text-green-400 flex items-center gap-1">
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                  Passwords match
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading || !allPassed || !passwordsMatch || !confirmPassword}
              className="inline-flex h-9 items-center justify-center rounded-md bg-white px-4 py-2 text-sm font-medium text-zinc-950 shadow hover:bg-zinc-200 disabled:opacity-50 disabled:pointer-events-none transition-colors"
            >
              {loading ? 'Creating Account…' : 'Sign Up'}
            </button>
          </div>
        </form>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-zinc-800" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-zinc-950 px-2 text-zinc-500">Or continue with</span>
          </div>
        </div>

        <div className="flex justify-center w-full">
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => setError('Google signup failed')}
            theme="filled_black"
            width="350"
            text="signup_with"
            shape="rectangular"
          />
        </div>

        <p className="text-center text-sm text-zinc-400">
          Already have an account?{' '}
          <Link href="/login" className="underline underline-offset-4 hover:text-white font-medium">
            Sign in
          </Link>
        </p>
      </div>
    </GoogleOAuthProvider>
  );
}

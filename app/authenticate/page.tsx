'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { signIn, signUp } from '@/lib/auth-client';

const inputClass =
  'rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent';

function AuthForm() {
  const searchParams = useSearchParams();
  const mode = searchParams.get('mode') === 'sign-up' ? 'sign-up' : 'sign-in';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setEmail('');
    setPassword('');
    setError('');
  }, [mode]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { error: apiError } =
        mode === 'sign-in'
          ? await signIn.email({ email, password })
          : await signUp.email({ name: email, email, password });

      if (apiError) {
        setError(apiError.message ?? 'Something went wrong');
      } else {
        window.location.assign('/dashboard');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className='-mx-4 -my-8 flex flex-1 items-center justify-center px-4 py-8'>
      {/* full-viewport gradient behind header too */}
      <div className='fixed inset-0 -z-10 bg-[radial-gradient(ellipse_80%_60%_at_20%_0%,#e0e7ff,transparent),radial-gradient(ellipse_60%_50%_at_80%_100%,#ede9fe,transparent)] bg-neutral-50' />
      <div className='w-full max-w-sm rounded-2xl border border-gray-200 bg-white/80 p-8 shadow-sm backdrop-blur-sm'>
        <h1 className='text-2xl font-semibold text-gray-900 mb-6'>
          {mode === 'sign-in' ? 'Sign in' : 'Create account'}
        </h1>

        <form onSubmit={handleSubmit} className='flex flex-col gap-4'>
          <div className='flex flex-col gap-1.5'>
            <label htmlFor='email' className='text-sm font-medium text-gray-700'>
              Email
            </label>
            <input
              id='email'
              type='email'
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete='email'
              className={inputClass}
            />
          </div>

          <div className='flex flex-col gap-1.5'>
            <label htmlFor='password' className='text-sm font-medium text-gray-700'>
              Password
            </label>
            <input
              id='password'
              type='password'
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete={mode === 'sign-in' ? 'current-password' : 'new-password'}
              className={inputClass}
            />
          </div>

          {error && (
            <p role='alert' className='text-sm text-red-600'>
              {error}
            </p>
          )}

          <button
            type='submit'
            disabled={loading}
            className='mt-1 w-full rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors'
          >
            {loading ? '...' : mode === 'sign-in' ? 'Sign in' : 'Create account'}
          </button>
        </form>

        <p className='mt-6 text-center text-sm text-gray-500'>
          {mode === 'sign-in' ? (
            <>
              No account?{' '}
              <Link
                href='/authenticate?mode=sign-up'
                className='font-medium text-gray-900 hover:underline'
              >
                Create one
              </Link>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <Link
                href='/authenticate?mode=sign-in'
                className='font-medium text-gray-900 hover:underline'
              >
                Sign in
              </Link>
            </>
          )}
        </p>
      </div>
    </div>
  );
}

export default function AuthenticatePage() {
  return (
    <Suspense>
      <AuthForm />
    </Suspense>
  );
}

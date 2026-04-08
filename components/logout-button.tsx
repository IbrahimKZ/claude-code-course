'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { signOut } from '@/lib/auth-client';

export function LogoutButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleClick() {
    startTransition(async () => {
      await signOut();
      router.push('/authenticate');
      router.refresh();
    });
  }

  return (
    <button
      type='button'
      onClick={handleClick}
      disabled={pending}
      className='rounded-md px-3 py-1.5 text-sm font-medium text-neutral-700 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 disabled:opacity-50'
    >
      {pending ? 'Signing out…' : 'Sign out'}
    </button>
  );
}

import Link from 'next/link';
import { LogoutButton } from './logout-button';

type HeaderUser = {
  name?: string | null;
  email?: string | null;
};

export function Header({ user }: { user: HeaderUser | null }) {
  return (
    <header className='sticky top-0 z-10 border-b border-neutral-200 bg-white/90 backdrop-blur'>
      <div className='mx-auto flex h-14 max-w-3xl items-center justify-between px-4'>
        <Link
          href='/dashboard'
          className='text-lg font-semibold tracking-tight text-neutral-900 hover:text-neutral-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900'
        >
          NextNotes
        </Link>
        {user ? (
          <div className='flex items-center gap-3'>
            <span className='text-sm text-neutral-600'>{user.name || user.email}</span>
            <LogoutButton />
          </div>
        ) : null}
      </div>
    </header>
  );
}

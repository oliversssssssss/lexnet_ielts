import Link from 'next/link';
import type { ReactNode } from 'react';

const navigation = [
  { href: '/', label: 'Dashboard' },
  { href: '/study', label: 'Study' },
  { href: '/review', label: 'Review' },
  { href: '/graph', label: 'Graph' },
  { href: '/words', label: 'Words' },
  { href: '/readings', label: 'Readings' },
  { href: '/writings', label: 'Writings' },
  { href: '/speakings', label: 'Speakings' }
];

type PageShellProps = {
  title: string;
  description: string;
  children?: ReactNode;
};

export function PageShell({ title, description, children }: PageShellProps) {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-6 py-10 lg:px-10">
      <header className="mb-8 rounded-[2rem] border border-[var(--line)] bg-[var(--surface)]/90 p-6 shadow-card backdrop-blur">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2">
            <p className="text-sm uppercase tracking-[0.3em] text-[var(--muted)]">LexNet IELTS</p>
            <h1 className="text-3xl font-semibold text-ink md:text-4xl">{title}</h1>
            <p className="max-w-2xl text-base leading-7 text-[var(--muted)]">{description}</p>
          </div>
          <nav className="flex flex-wrap gap-2">
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-full border border-[var(--line)] px-4 py-2 text-sm text-[var(--foreground)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>
    </div>
  );
}

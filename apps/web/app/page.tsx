import Link from 'next/link';
import { PageShell } from '../components/page-shell';

const sections = [
  {
    href: '/words',
    title: 'Words',
    description: 'Personal lexeme management, familiarity tracking, and relation entry will start here in the next phase.'
  },
  {
    href: '/login',
    title: 'Login',
    description: 'Authentication is intentionally left as a phase boundary; this route exists only to reserve the app flow.'
  }
];

export default function HomePage() {
  return (
    <PageShell
      title="Study workspace scaffold"
      description="Phase 1A reserves the desktop information architecture and route layout without entering IELTS business development yet."
    >
      <section className="grid gap-5 md:grid-cols-2">
        {sections.map((section) => (
          <Link
            key={section.href}
            href={section.href}
            className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-6 shadow-card transition hover:-translate-y-0.5"
          >
            <h2 className="text-2xl font-semibold text-ink">{section.title}</h2>
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">{section.description}</p>
          </Link>
        ))}
      </section>
    </PageShell>
  );
}

import { PageShell } from '../../components/page-shell';

export default function LoginPage() {
  return (
    <PageShell
      title="Login route reserved"
      description="Authentication is not implemented in Phase 1A. This page exists so the eventual auth flow can be introduced without reshaping the routing tree."
    >
      <section className="rounded-[1.75rem] border border-dashed border-[var(--line)] bg-[var(--surface)] p-8">
        <p className="text-base leading-7 text-[var(--muted)]">
          Planned next: align user session strategy, form contracts, and API auth boundaries.
        </p>
      </section>
    </PageShell>
  );
}

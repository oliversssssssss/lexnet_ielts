import { PageShell } from '../../components/page-shell';
import { WritingsListClient } from '../../components/writings/writings-list-client';

export default function WritingsPage() {
  return (
    <PageShell title="Writings" description="Submit writing responses, get AI-powered analysis, and track your progress.">
      <WritingsListClient />
    </PageShell>
  );
}

import { PageShell } from '../../components/page-shell';
import { ReadingsListClient } from '../../components/readings/readings-list-client';

export default function ReadingsPage() {
  return (
    <PageShell
      title="Readings"
      description="Upload or paste reading passages, match vocabulary against your personal lexnet, and review your coverage."
    >
      <ReadingsListClient />
    </PageShell>
  );
}

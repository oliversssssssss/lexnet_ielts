import { PageShell } from '../../components/page-shell';
import { GraphClient } from '../../components/graph/graph-client';
import { ErrorBoundary } from '../../components/error-boundary';

export default function GraphPage() {
  return (
    <PageShell
      title="Graph"
      description="Obsidian-style vocabulary graph — search a word, see its neighbors across 8 relation dimensions, and jump straight into study."
    >
      <ErrorBoundary>
        <GraphClient />
      </ErrorBoundary>
    </PageShell>
  );
}

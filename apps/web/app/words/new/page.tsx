import { PageShell } from '../../../components/page-shell';
import { NewWordPageClient } from '../../../components/words/new-word-page-client';

export default function NewWordPage() {
  return (
    <PageShell
      title="Add Words"
      description="Speed mode: paste words and let the system enrich them automatically. Advanced mode: fill in details manually."
    >
      <NewWordPageClient />
    </PageShell>
  );
}

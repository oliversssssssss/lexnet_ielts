import { PageShell } from '../../components/page-shell';
import { WordsListClient } from '../../components/words/words-list-client';

export default function WordsPage() {
  return (
    <PageShell
      title="Words workspace"
      description="Phase 1B connects the words list to a real API slice, with minimal search, create-entry navigation, and owner-scoped word records."
    >
      <WordsListClient />
    </PageShell>
  );
}

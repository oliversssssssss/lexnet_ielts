import { PageShell } from '../../../components/page-shell';
import { NewWordForm } from '../../../components/words/new-word-form';

export default function NewWordPage() {
  return (
    <PageShell
      title="Create a word record"
      description="Phase 1B adds the first minimal write path for manually entering a word, attaching a user profile, and optionally queuing an enrich placeholder task."
    >
      <NewWordForm />
    </PageShell>
  );
}

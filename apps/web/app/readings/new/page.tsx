import { PageShell } from '../../../components/page-shell';
import { NewReadingForm } from '../../../components/readings/new-reading-form';

export default function NewReadingPage() {
  return (
    <PageShell title="New Reading" description="Add a reading passage to analyze against your vocabulary.">
      <NewReadingForm />
    </PageShell>
  );
}

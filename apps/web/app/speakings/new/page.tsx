import { PageShell } from '../../../components/page-shell';
import { NewSpeakingForm } from '../../../components/speakings/new-speaking-form';

export default function NewSpeakingPage() {
  return (
    <PageShell title="New Speaking" description="Add a speaking prompt and transcript for AI scoring.">
      <NewSpeakingForm />
    </PageShell>
  );
}

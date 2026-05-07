import { PageShell } from '../../components/page-shell';
import { SpeakingsListClient } from '../../components/speakings/speakings-list-client';

export default function SpeakingsPage() {
  return (
    <PageShell title="Speakings" description="Record speaking transcripts, get AI scoring, and improve your oral fluency.">
      <SpeakingsListClient />
    </PageShell>
  );
}

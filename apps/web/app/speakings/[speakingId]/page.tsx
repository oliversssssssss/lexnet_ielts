import { PageShell } from '../../../components/page-shell';
import { SpeakingDetailClient } from '../../../components/speakings/speaking-detail-client';

export default function SpeakingDetailPage({ params }: { params: { speakingId: string } }) {
  return (
    <PageShell title="Speaking Detail" description="View your transcript, AI score, and feedback.">
      <SpeakingDetailClient speakingId={params.speakingId} />
    </PageShell>
  );
}

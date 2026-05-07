import { PageShell } from '../../../components/page-shell';
import { WritingDetailClient } from '../../../components/writings/writing-detail-client';

export default function WritingDetailPage({ params }: { params: { writingId: string } }) {
  return (
    <PageShell title="Writing Detail" description="View your response, AI analysis, and feedback.">
      <WritingDetailClient writingId={params.writingId} />
    </PageShell>
  );
}

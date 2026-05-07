import { PageShell } from '../../../components/page-shell';
import { ReadingDetailClient } from '../../../components/readings/reading-detail-client';

type ReadingDetailPageProps = {
  params: { readingId: string };
};

export default function ReadingDetailPage({ params }: ReadingDetailPageProps) {
  return (
    <PageShell title={`Reading: ${params.readingId}`} description="View passage, matched words, and coverage report.">
      <ReadingDetailClient readingId={params.readingId} />
    </PageShell>
  );
}

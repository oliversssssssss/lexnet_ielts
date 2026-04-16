import { PageShell } from '../../../components/page-shell';
import { WordDetailClient } from '../../../components/words/word-detail-client';

type WordDetailPageProps = {
  params: {
    wordId: string;
  };
};

export default function WordDetailPage({ params }: WordDetailPageProps) {
  return (
    <PageShell
      title={`Word detail: ${params.wordId}`}
      description="Phase 1B upgrades the dynamic word route into a minimal real data-flow page with detail fetch, profile update, relation display, and delete support."
    >
      <WordDetailClient wordId={params.wordId} />
    </PageShell>
  );
}

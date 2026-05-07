import { PageShell } from '../../components/page-shell';
import { ReviewClient } from '../../components/review/review-client';

export default function ReviewPage() {
  return (
    <PageShell title="Review" description="Review words due for practice based on your familiarity levels and review history.">
      <ReviewClient />
    </PageShell>
  );
}

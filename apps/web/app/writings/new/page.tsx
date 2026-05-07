import { PageShell } from '../../../components/page-shell';
import { NewWritingForm } from '../../../components/writings/new-writing-form';

export default function NewWritingPage() {
  return (
    <PageShell title="New Writing" description="Submit a writing response for AI analysis.">
      <NewWritingForm />
    </PageShell>
  );
}

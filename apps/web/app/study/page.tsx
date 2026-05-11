import { PageShell } from '../../components/page-shell';
import { StudyClient } from '../../components/studies/study-client';

export default function StudyPage() {
  return (
    <PageShell
      title="Study"
      description="Choose a word book and start memorizing with flashcards. Track your progress with feedback buttons."
    >
      <StudyClient />
    </PageShell>
  );
}

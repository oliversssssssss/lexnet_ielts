import { type WordFamiliarityLevel } from '@lexnet/shared-types';

const labels: Record<WordFamiliarityLevel, string> = {
  1: 'Level 1 - New',
  2: 'Level 2 - Recognize',
  3: 'Level 3 - Understand',
  4: 'Level 4 - Active Use'
};

type FamiliarityBadgeProps = {
  value: WordFamiliarityLevel;
};

export function FamiliarityBadge({ value }: FamiliarityBadgeProps) {
  return (
    <span className="rounded-full border border-[var(--line)] bg-white/70 px-3 py-1 text-xs font-medium text-[var(--foreground)]">
      {labels[value]}
    </span>
  );
}

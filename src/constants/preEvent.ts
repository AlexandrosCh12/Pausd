/** Pre-Event flow copy shared by affirmation + completion screen */
export const PRE_EVENT_AFFIRMATIONS: Record<string, string> = {
  exam: 'You have prepared for this. Trust what you know.',
  interview: 'You belong in every room you walk into.',
  presentation: 'Your voice deserves to be heard.',
  hard_conversation: 'Courage is speaking when it feels hard.',
  first_date: 'You are enough, exactly as you are.',
  other: 'You are more capable than you believe right now.',
};

export const PRE_EVENT_COMPLETION_LINES: Record<string, string> = {
  exam: 'Go show them what you know.',
  interview: 'Walk in like you belong there.',
  presentation: 'Your voice is ready. Go use it.',
  hard_conversation: "Say what needs to be said. You've got this.",
  first_date: "Just be you. That's always enough.",
  other: "You've prepared. Now go do it.",
};

export const EVENT_TYPE_LABELS: Record<string, string> = {
  exam: 'Exam',
  interview: 'Interview',
  presentation: 'Presentation',
  hard_conversation: 'Hard conversation',
  first_date: 'First date',
  other: 'Other',
};

/** Maps a 1-5 mood score to its display label; null or unrecognized scores fall back to "Okay". */
export function moodLabelFromScore(score: number | null): string {
  if (score === null) return 'Okay';
  const labels: Record<number, string> = {
    1: 'Very sad',
    2: 'Sad',
    3: 'Okay',
    4: 'Good',
    5: 'Great',
  };
  return labels[score] ?? 'Okay';
}

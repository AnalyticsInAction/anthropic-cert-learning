export const STORAGE_KEY = 'anthropic-cert-learning-progress-v1';
export const REVIEW_INTERVAL_DAYS = [1, 3, 7, 14, 30] as const;

export interface AtomProgress {
  attempts: number;
  correctCount: number;
  stage: number;
  status: 'learning' | 'reviewing' | 'secure';
  lastReviewed: string;
  nextReview: string;
}

export interface AssessmentProgress {
  score: number;
  total: number;
  completedAt: string;
}

export interface LearningProgress {
  schemaVersion: 1;
  examId: 'ccarf';
  atoms: Record<string, AtomProgress>;
  packetCompletions: Record<string, string>;
  assessments: Record<string, AssessmentProgress>;
}

export function emptyProgress(): LearningProgress {
  return {
    schemaVersion: 1,
    examId: 'ccarf',
    atoms: {},
    packetCompletions: {},
    assessments: {}
  };
}

function addDays(now: Date, days: number): string {
  const date = new Date(now);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString();
}

export function recordAttempt(
  progress: LearningProgress,
  atomId: string,
  correct: boolean,
  now = new Date()
): LearningProgress {
  const current = progress.atoms[atomId];
  const stage = correct ? Math.min(current ? current.stage + 1 : 0, REVIEW_INTERVAL_DAYS.length - 1) : 0;
  const next: AtomProgress = {
    attempts: (current?.attempts ?? 0) + 1,
    correctCount: (current?.correctCount ?? 0) + (correct ? 1 : 0),
    stage,
    status: correct ? (stage === REVIEW_INTERVAL_DAYS.length - 1 ? 'secure' : 'reviewing') : 'learning',
    lastReviewed: now.toISOString(),
    nextReview: addDays(now, REVIEW_INTERVAL_DAYS[stage])
  };

  return {
    ...progress,
    atoms: { ...progress.atoms, [atomId]: next }
  };
}

export function completePacket(progress: LearningProgress, packetId: string, now = new Date()): LearningProgress {
  return {
    ...progress,
    packetCompletions: { ...progress.packetCompletions, [packetId]: now.toISOString() }
  };
}

export function recordAssessment(
  progress: LearningProgress,
  id: string,
  score: number,
  total: number,
  now = new Date()
): LearningProgress {
  return {
    ...progress,
    assessments: {
      ...progress.assessments,
      [id]: { score, total, completedAt: now.toISOString() }
    }
  };
}

export function isDue(atom: AtomProgress, now = new Date()): boolean {
  return new Date(atom.nextReview).getTime() <= now.getTime();
}

export function parseProgress(value: string): LearningProgress {
  const parsed = JSON.parse(value) as Partial<LearningProgress>;
  if (parsed.schemaVersion !== 1 || parsed.examId !== 'ccarf' || !parsed.atoms || !parsed.packetCompletions || !parsed.assessments) {
    throw new Error('This is not a valid CCAR-F progress export.');
  }
  return parsed as LearningProgress;
}

export function exportProgress(progress: LearningProgress): string {
  return JSON.stringify(
    {
      ...progress,
      exportedAt: new Date().toISOString()
    },
    null,
    2
  );
}

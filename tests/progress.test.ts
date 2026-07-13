import { describe, expect, it } from 'vitest';
import {
  completePacket,
  emptyProgress,
  exportProgress,
  isDue,
  parseProgress,
  recordAssessment,
  recordAttempt,
  REVIEW_INTERVAL_DAYS
} from '../src/lib/progress';

describe('progress scheduling', () => {
  const start = new Date('2026-07-13T00:00:00.000Z');

  it('schedules a first correct answer in one day', () => {
    const next = recordAttempt(emptyProgress(), 'loop-stop-reason', true, start);
    expect(next.atoms['loop-stop-reason']).toMatchObject({ stage: 0, status: 'reviewing', attempts: 1, correctCount: 1 });
    expect(next.atoms['loop-stop-reason'].nextReview).toBe('2026-07-14T00:00:00.000Z');
  });

  it('advances through the review ladder and caps at secure', () => {
    let progress = emptyProgress();
    for (let index = 0; index < REVIEW_INTERVAL_DAYS.length + 2; index += 1) {
      progress = recordAttempt(progress, 'loop-stop-reason', true, start);
    }
    expect(progress.atoms['loop-stop-reason'].stage).toBe(4);
    expect(progress.atoms['loop-stop-reason'].status).toBe('secure');
    expect(progress.atoms['loop-stop-reason'].nextReview).toBe('2026-08-12T00:00:00.000Z');
  });

  it('resets an incorrect answer to the first interval', () => {
    let progress = recordAttempt(emptyProgress(), 'loop-stop-reason', true, start);
    progress = recordAttempt(progress, 'loop-stop-reason', true, start);
    progress = recordAttempt(progress, 'loop-stop-reason', false, start);
    expect(progress.atoms['loop-stop-reason']).toMatchObject({ stage: 0, status: 'learning', attempts: 3, correctCount: 2 });
  });

  it('detects due reviews', () => {
    const progress = recordAttempt(emptyProgress(), 'loop-stop-reason', true, start);
    expect(isDue(progress.atoms['loop-stop-reason'], new Date('2026-07-13T12:00:00Z'))).toBe(false);
    expect(isDue(progress.atoms['loop-stop-reason'], new Date('2026-07-14T00:00:00Z'))).toBe(true);
  });
});

describe('progress persistence', () => {
  it('records packet and assessment completion', () => {
    let progress = completePacket(emptyProgress(), 'control-the-loop', new Date('2026-07-13T01:00:00Z'));
    progress = recordAssessment(progress, 'baseline', 6, 8, new Date('2026-07-13T02:00:00Z'));
    expect(progress.packetCompletions['control-the-loop']).toBeTruthy();
    expect(progress.assessments.baseline).toMatchObject({ score: 6, total: 8 });
  });

  it('exports and parses a valid record', () => {
    const progress = recordAttempt(emptyProgress(), 'loop-stop-reason', true, new Date('2026-07-13T00:00:00Z'));
    const exported = exportProgress(progress);
    expect(parseProgress(exported)).toMatchObject({ schemaVersion: 1, examId: 'ccarf' });
  });

  it('rejects an unrelated JSON file', () => {
    expect(() => parseProgress('{"hello":"world"}')).toThrow(/valid CCAR-F/);
  });
});

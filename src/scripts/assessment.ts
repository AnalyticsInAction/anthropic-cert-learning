import { recordAssessment } from '../lib/progress';
import { loadProgress, saveProgress } from './storage';

const form = document.querySelector<HTMLFormElement>('[data-assessment-form]');
const payload = document.querySelector<HTMLScriptElement>('#assessment-payload');
const assessment = payload ? JSON.parse(payload.textContent ?? '{}') : undefined;

form?.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!assessment) return;
  let score = 0;
  for (const question of assessment.questions) {
    const chosen = form.querySelector<HTMLInputElement>(`input[name="${question.id}"]:checked`);
    const result = form.querySelector<HTMLElement>(`[data-question-result="${question.id}"]`);
    const answerIndex = chosen ? Number(chosen.value) : -1;
    const correct = answerIndex === question.answerIndex;
    if (correct) score += 1;
    if (result) {
      result.hidden = false;
      result.className = `question-result ${correct ? 'correct' : 'retry'}`;
      result.innerHTML = `<strong>${correct ? 'Correct.' : 'Review this one.'}</strong> ${question.rationale}`;
    }
  }

  saveProgress(recordAssessment(loadProgress(), assessment.id, score, assessment.questions.length));
  const summary = document.querySelector<HTMLElement>('[data-assessment-summary]');
  if (summary) {
    const percent = Math.round((score / assessment.questions.length) * 100);
    summary.hidden = false;
    summary.innerHTML = `<strong>${score}/${assessment.questions.length} (${percent}%)</strong><span>${assessment.id === 'baseline' ? 'This is your starting signal, not a verdict.' : 'Use the rationales to choose your next review.'}</span>`;
    summary.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
});

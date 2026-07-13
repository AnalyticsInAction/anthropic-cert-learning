import { isDue } from '../lib/progress';
import { loadProgress } from './storage';

function render(): void {
  const root = document.querySelector<HTMLElement>('[data-home-progress]');
  if (!root) return;
  const totalAtoms = Number(root.dataset.totalAtoms ?? 0);
  const totalPackets = Number(root.dataset.totalPackets ?? 0);
  const progress = loadProgress();
  const attempted = Object.keys(progress.atoms).length;
  const completed = Object.keys(progress.packetCompletions).length;
  const due = Object.values(progress.atoms).filter((atom) => isDue(atom)).length;
  const percent = totalAtoms ? Math.round((attempted / totalAtoms) * 100) : 0;

  root.innerHTML = `
    <div class="progress-metric"><strong>${attempted}/${totalAtoms}</strong><span>atoms attempted</span></div>
    <div class="progress-metric"><strong>${completed}/${totalPackets}</strong><span>sessions completed</span></div>
    <div class="progress-metric"><strong>${due}</strong><span>reviews due</span></div>
    <div class="progress-track" aria-label="${percent}% of atoms attempted"><span style="width:${percent}%"></span></div>
  `;
}

render();
window.addEventListener('learning-progress-changed', render);

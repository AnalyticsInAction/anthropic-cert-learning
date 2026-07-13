import { exportProgress, isDue, parseProgress } from '../lib/progress';
import { loadProgress, saveProgress } from './storage';

const atomPayload = document.querySelector<HTMLScriptElement>('#atom-index');
const packetPayload = document.querySelector<HTMLScriptElement>('#packet-index');
const atoms = atomPayload ? JSON.parse(atomPayload.textContent ?? '[]') : [];
const packets = packetPayload ? JSON.parse(packetPayload.textContent ?? '[]') : [];

function render(): void {
  const progress = loadProgress();
  const summary = document.querySelector<HTMLElement>('[data-progress-summary]');
  const atomList = document.querySelector<HTMLElement>('[data-atom-progress]');
  const packetList = document.querySelector<HTMLElement>('[data-packet-progress]');
  const due = Object.values(progress.atoms).filter((atom) => isDue(atom)).length;
  const secure = Object.values(progress.atoms).filter((atom) => atom.status === 'secure').length;

  if (summary) {
    summary.innerHTML = `
      <div class="progress-metric"><strong>${Object.keys(progress.atoms).length}/${atoms.length}</strong><span>atoms attempted</span></div>
      <div class="progress-metric"><strong>${secure}</strong><span>secure atoms</span></div>
      <div class="progress-metric"><strong>${due}</strong><span>reviews due</span></div>
    `;
  }

  if (atomList) {
    atomList.innerHTML = atoms.map((atom: { id: string; title: string }) => {
      const state = progress.atoms[atom.id];
      const label = state ? `${state.status} · ${state.correctCount}/${state.attempts} correct` : 'not started';
      return `<li><span>${atom.title}</span><strong>${label}</strong></li>`;
    }).join('');
  }

  if (packetList) {
    packetList.innerHTML = packets.map((packet: { id: string; title: string }) => {
      const date = progress.packetCompletions[packet.id];
      return `<li><span>${packet.title}</span><strong>${date ? new Date(date).toLocaleDateString() : 'not complete'}</strong></li>`;
    }).join('');
  }
}

document.querySelector('[data-export-progress]')?.addEventListener('click', () => {
  const blob = new Blob([exportProgress(loadProgress())], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `ccarf-progress-${new Date().toISOString().slice(0, 10)}.json`;
  anchor.click();
  URL.revokeObjectURL(url);
});

document.querySelector<HTMLInputElement>('[data-import-progress]')?.addEventListener('change', async (event) => {
  const input = event.currentTarget as HTMLInputElement;
  const file = input.files?.[0];
  const status = document.querySelector<HTMLElement>('[data-import-status]');
  if (!file) return;
  try {
    saveProgress(parseProgress(await file.text()));
    if (status) status.textContent = 'Progress imported successfully.';
  } catch (error) {
    if (status) status.textContent = error instanceof Error ? error.message : 'Could not import this file.';
  }
});

render();
window.addEventListener('learning-progress-changed', render);

import { completePacket, recordAttempt } from '../lib/progress';
import { loadProgress, saveProgress } from './storage';

const packetRoot = document.querySelector<HTMLElement>('[data-packet]');
const packetId = packetRoot?.dataset.packetId ?? '';
const packetJson = document.querySelector<HTMLScriptElement>('#packet-payload');
const packet = packetJson ? JSON.parse(packetJson.textContent ?? '{}') : {};

function setNotice(message: string): void {
  const notice = document.querySelector<HTMLElement>('[data-copy-notice]');
  if (!notice) return;
  notice.textContent = message;
  window.setTimeout(() => {
    notice.textContent = '';
  }, 3000);
}

async function copyText(text: string, success: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
    setNotice(success);
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    document.execCommand('copy');
    area.remove();
    setNotice(success);
  }
}

document.querySelector('[data-copy-link]')?.addEventListener('click', () => {
  void copyText(window.location.href, 'Session link copied.');
});

document.querySelector('[data-copy-session]')?.addEventListener('click', () => {
  void copyText(packet.voiceSessionText ?? '', 'Complete voice session copied.');
});

document.querySelector('[data-share-session]')?.addEventListener('click', async () => {
  if (navigator.share) {
    await navigator.share({ title: packet.title, text: packet.voiceSessionText, url: window.location.href });
  } else {
    await copyText(packet.voiceSessionText ?? window.location.href, 'Sharing is unavailable, so the session was copied.');
  }
});

for (const button of document.querySelectorAll<HTMLButtonElement>('[data-result]')) {
  button.addEventListener('click', () => {
    const atomId = button.dataset.atomId;
    if (!atomId) return;
    const correct = button.dataset.result === 'correct';
    saveProgress(recordAttempt(loadProgress(), atomId, correct));
    const card = button.closest<HTMLElement>('.lesson-card[data-atom-id]');
    const status = card?.querySelector<HTMLElement>('[data-attempt-status]');
    if (status) {
      status.textContent = correct
        ? 'Recorded as correct. This atom will return for spaced review.'
        : 'Recorded for retry. Review the missing distinction, then answer again.';
    }
    card?.classList.toggle('is-complete', correct);
  });
}

document.querySelector('[data-complete-packet]')?.addEventListener('click', () => {
  saveProgress(completePacket(loadProgress(), packetId));
  const status = document.querySelector<HTMLElement>('[data-packet-status]');
  if (status) status.textContent = 'Session marked complete.';
});

const speechSupported = typeof window.speechSynthesis !== 'undefined'
  && typeof window.SpeechSynthesisUtterance !== 'undefined';
const speechControls = document.querySelector<HTMLElement>('[data-speech-controls]');
const speechStatus = document.querySelector<HTMLElement>('[data-speech-status]');
const voiceSelect = document.querySelector<HTMLSelectElement>('[data-voice-select]');
const speedInput = document.querySelector<HTMLInputElement>('[data-speech-speed]');

function populateVoices(): void {
  if (!voiceSelect || !speechSupported) return;
  const voices = window.speechSynthesis.getVoices();
  voiceSelect.innerHTML = voices.map((voice, index) => `<option value="${index}">${voice.name} (${voice.lang})</option>`).join('');
}

if (!speechSupported) {
  speechControls?.setAttribute('hidden', '');
  if (speechStatus) speechStatus.textContent = 'Read-aloud is not supported by this browser.';
} else {
  populateVoices();
  window.speechSynthesis.addEventListener('voiceschanged', populateVoices);
}

document.querySelector('[data-speech-play]')?.addEventListener('click', () => {
  if (!speechSupported) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(packet.voiceSessionText ?? '');
  const voices = window.speechSynthesis.getVoices();
  const selected = Number(voiceSelect?.value ?? 0);
  utterance.voice = voices[selected] ?? null;
  utterance.rate = Number(speedInput?.value ?? 1);
  utterance.onstart = () => {
    if (speechStatus) speechStatus.textContent = 'Reading session aloud.';
  };
  utterance.onend = () => {
    if (speechStatus) speechStatus.textContent = 'Read-aloud finished.';
  };
  window.speechSynthesis.speak(utterance);
});

document.querySelector('[data-speech-pause]')?.addEventListener('click', () => {
  if (!speechSupported) return;
  if (window.speechSynthesis.paused) {
    window.speechSynthesis.resume();
    if (speechStatus) speechStatus.textContent = 'Read-aloud resumed.';
  } else {
    window.speechSynthesis.pause();
    if (speechStatus) speechStatus.textContent = 'Read-aloud paused.';
  }
});

document.querySelector('[data-speech-stop]')?.addEventListener('click', () => {
  if (!speechSupported) return;
  window.speechSynthesis.cancel();
  if (speechStatus) speechStatus.textContent = 'Read-aloud stopped.';
});

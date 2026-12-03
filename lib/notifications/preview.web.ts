import type { NotificationSoundId } from './sounds';

const NOTES: Record<NotificationSoundId, number[]> = {
  default: [520],
  chime: [660, 880],
  cash: [540, 540],
  soft: [320],
  alert: [660, 660, 770],
  silent: [],
};

let audio: AudioContext | undefined;

export async function previewSound(id: NotificationSoundId) {
  if (typeof AudioContext === 'undefined' || id === 'silent') return;
  try {
    audio ??= new AudioContext();
    await audio.resume();
    const context = audio;
    NOTES[id].forEach((hz, index) => {
      const start = context.currentTime + index * 0.14;
      const oscillator = context.createOscillator();
      const volume = context.createGain();
      oscillator.frequency.value = hz;
      volume.gain.setValueAtTime(0.12, start);
      volume.gain.exponentialRampToValueAtTime(0.001, start + 0.12);
      oscillator.connect(volume).connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.12);
    });
  } catch {
    return;
  }
}

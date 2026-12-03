
const fs = require('node:fs');
const path = require('node:path');

const SAMPLE_RATE = 44_100;

function tone(freq, gain, start, duration) {
  return { freq, gain, start, duration };
}

function render(partials, totalSeconds) {
  const frames = Math.floor(SAMPLE_RATE * totalSeconds);
  const samples = new Float64Array(frames);

  for (const { freq, gain, start, duration } of partials) {
    const from = Math.floor(start * SAMPLE_RATE);
    const length = Math.floor(duration * SAMPLE_RATE);
    const attack = Math.floor(0.004 * SAMPLE_RATE);

    for (let i = 0; i < length; i += 1) {
      const index = from + i;
      if (index >= frames) break;
      const t = i / SAMPLE_RATE;
      const envelope =
        (i < attack ? i / attack : 1) * Math.exp((-5 * i) / length);
      samples[index] += gain * envelope * Math.sin(2 * Math.PI * freq * t);
    }
  }

  let peak = 0;
  for (const sample of samples) peak = Math.max(peak, Math.abs(sample));
  const scale = peak > 0 ? 0.89 / peak : 0;

  const data = Buffer.alloc(frames * 2);
  for (let i = 0; i < frames; i += 1) {
    data.writeInt16LE(Math.round(samples[i] * scale * 32_767), i * 2);
  }
  return data;
}

function wav(data) {
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + data.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(SAMPLE_RATE, 24);
  header.writeUInt32LE(SAMPLE_RATE * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(data.length, 40);
  return Buffer.concat([header, data]);
}

const SOUNDS = {
  'thapi_chime.wav': {
    seconds: 1.5,
    partials: [
      tone(880, 1, 0, 0.7),
      tone(1760, 0.28, 0, 0.5),
      tone(1174.7, 1, 0.16, 0.9),
      tone(2349.3, 0.24, 0.16, 0.6),
    ],
  },
  'thapi_cash.wav': {
    seconds: 1.2,
    partials: [
      tone(1318.5, 1, 0, 0.35),
      tone(2637, 0.3, 0, 0.25),
      tone(1975.5, 1, 0.11, 0.55),
      tone(3951, 0.3, 0.11, 0.35),
    ],
  },
  'thapi_soft.wav': {
    seconds: 1.1,
    partials: [tone(523.3, 1, 0, 0.8), tone(1046.5, 0.18, 0, 0.5)],
  },
  'thapi_alert.wav': {
    seconds: 1.6,
    partials: [
      tone(987.8, 1, 0, 0.3),
      tone(987.8, 1, 0.18, 0.3),
      tone(1318.5, 1, 0.36, 0.7),
      tone(2637, 0.25, 0.36, 0.4),
    ],
  },
};

const outDir = path.join(__dirname, '..', 'assets', 'sounds');
fs.mkdirSync(outDir, { recursive: true });

for (const [name, { seconds, partials }] of Object.entries(SOUNDS)) {
  const file = path.join(outDir, name);
  fs.writeFileSync(file, wav(render(partials, seconds)));
  console.log(`wrote ${path.relative(path.join(__dirname, '..'), file)}`);
}

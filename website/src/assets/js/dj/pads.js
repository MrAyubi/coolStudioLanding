// One-shots run on the audio clock. All envelopes reach silence before stop.
export function firePad(ctx, out, id, t, step) {
  function hit(at, length, from, to, level, type = 'sine', bands = null) {
    const noise = type === 'noise';
    const src = noise ? ctx.createBufferSource() : ctx.createOscillator();
    if (noise) {
      src.buffer = ctx.createBuffer(1, Math.ceil(length * ctx.sampleRate), ctx.sampleRate);
      const data = src.buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    } else {
      src.type = type;
      src.frequency.setValueAtTime(from, at);
      src.frequency.exponentialRampToValueAtTime(to, at + length);
    }
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(level, at + 0.004);
    if (bands) gain.gain.setValueAtTime(level, at + length * 0.73);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    gain.connect(out);
    const filters = (bands || []).map(([start, end, q]) => {
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.Q.value = q;
      f.frequency.setValueAtTime(start, at);
      f.frequency.exponentialRampToValueAtTime(end, at + length);
      src.connect(f);
      f.connect(gain);
      return f;
    });
    if (!bands) src.connect(gain);
    src.onended = () => [src, gain, ...filters].forEach(n => n.disconnect());
    src.start(at);
    src.stop(at + length);
  }

  switch (id) {
    case 1: // Chopped vowel, then a pitched-down reply
      for (const [offset, hz] of [[0, 220], [1, 196], [3, 165]]) {
        hit(t + offset * step, step * 0.85, hz, hz * 0.92, 0.48, 'sawtooth',
          [[820, 420, 6], [1180, 2200, 8], [2600, 2800, 9]]);
      }
      break;
    case 2:
      for (const hz of [710, 1127, 1731, 2644]) hit(t, 0.34, hz, hz * 0.99, 0.105);
      break;
    case 3:
      hit(t, 0.48, 1940, 65, 0.25, 'triangle');
      hit(t + step * 3, 0.32, 970, 88, 0.1);
      break;
    case 4:
      for (const [i, a, b] of [[0, 410, 3400], [1, 3400, 350], [2, 550, 2100]]) {
        hit(t + i * step, step, 0, 0, 0.65, 'noise', [[a, b, 5]]);
        hit(t + i * step, step, a / 4, b / 4, 0.28, 'sawtooth', [[a, b, 5]]);
      }
      break;
    case 5:
      for (let i = 0; i < 8; i++) {
        hit(t + step * i / 2, step * 0.4, i < 4 ? 330 : 440, 165, 0.19, 'square');
      }
      break;
    case 6:
      hit(t, 0.17, 150, 48, 0.46);
      hit(t + 0.04, step * 7, 55, 55, 0.54, 'triangle');
      break;
    case 7:
      hit(t, step * 8, 0, 0, 0.54, 'noise', [[180, 8200, 2]]);
      break;
    case 8: // Two robotic syllables with moving vowel resonances
      hit(t, step * 1.8, 110, 110, 0.65, 'sawtooth', [[330, 420, 6], [2100, 1700, 7]]);
      hit(t + step * 2, step * 3, 147, 110, 0.65, 'sawtooth', [[730, 320, 6], [1210, 790, 7]]);
      break;
  }
}

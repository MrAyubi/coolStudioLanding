import loopUrl from 'url:../pelak/music.flac';

const film = document.querySelector('#p21-film');
const controls = document.querySelector('.p21__controls');
if (film && controls) {
  const play = controls.querySelector('.p21__play');
  const sound = controls.querySelector('.p21__sound');
  const loader = document.querySelector('#site-loader');
  let ratio = 0;
  let manualPause = false;
  let enabled = false;
  let context, gain, buffer, source, loading, fallback = false;
  film.controls = false;
  film.muted = true;
  controls.hidden = false;

  // Decode only on sound opt-in. The edited MP4 also carries the loop for
  // browsers where FLAC decoding or Web Audio is unavailable.
  async function loadLoop() {
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      context = new Audio();
      await context.resume();
      gain = context.createGain();
      gain.gain.value = 0;
      gain.connect(context.destination);
      const response = await fetch(loopUrl);
      if (!response.ok) throw Error('Audio unavailable');
      buffer = await context.decodeAudioData(await response.arrayBuffer());
    } catch {
      fallback = true;
    }
    syncSound();
  }

  function visible() {
    return ratio > 0 && !document.hidden &&
      (!loader || loader.classList.contains('is-hidden'));
  }

  function syncSound() {
    const audible = enabled && visible() && !manualPause && !film.paused;
    const level = audible ? Math.min(1, ratio / 0.65) : 0;
    film.muted = !(fallback && audible);
    if (fallback) film.volume = level;
    sound.textContent = !enabled ? 'Sound off' : (buffer || fallback) ? 'Sound on' : 'Loading';
    sound.setAttribute('aria-pressed', String(enabled));
    screen.classList.toggle('has-sound', audible && Boolean(buffer || fallback));
    if (!buffer) return;
    const now = context.currentTime;
    if (!level) {
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(0, now);
      source?.stop();
      source?.disconnect();
      source = null;
      return;
    }
    if (!source) {
      // Start at the current picture position, then let the audio clock
      // wrap the 12-bar buffer without a seek on each video restart.
      source = context.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.connect(gain);
      source.start(now, film.currentTime % buffer.duration);
    }
    gain.gain.setTargetAtTime(level, now, 0.055);
  }

  function sync() {
    if (!visible() || manualPause) {
      film.pause();
    } else if (film.paused) {
      film.play().catch(() => { if (film.paused) play.textContent = 'Play'; });
    }
    syncSound();
  }

  sound.onclick = () => {
    enabled = !enabled;
    if (enabled && !loading) loading = loadLoop();
    else if (enabled && context) context.resume().catch(() => {});
    sync();
  };
  play.onclick = () => {
    manualPause = !film.paused;
    sync();
  };
  const screen = film.closest('.p21__screen');
  film.addEventListener('playing', () => screen.classList.add('is-playing'));
  for (const event of ['pause', 'waiting', 'ended', 'emptied', 'error']) {
    film.addEventListener(event, () => screen.classList.remove('is-playing'));
  }
  film.onplay = () => { play.textContent = 'Pause'; syncSound(); };
  film.onpause = () => { play.textContent = 'Play'; syncSound(); };
  const observer = new IntersectionObserver(([entry]) => {
    ratio = entry.intersectionRatio;
    sync();
  }, { threshold: Array.from({ length: 51 }, (_, n) => n / 50) });
  observer.observe(film);
  document.addEventListener('visibilitychange', sync);
  if (loader) new MutationObserver(sync).observe(loader, { attributeFilter: ['class'] });
}

// The homepage loader locks scrolling while the pinned scenes settle.
if (location.hash === '#pelak21') {
  const loader = document.querySelector('#site-loader');
  const reveal = () => requestAnimationFrame(() => {
    if (location.hash === '#pelak21') {
      document.querySelector('#pelak21')?.scrollIntoView({ block: 'center', behavior: 'instant' });
    }
  });
  if (loader && !loader.classList.contains('is-hidden')) {
    const observer = new MutationObserver(() => {
      if (!loader.classList.contains('is-hidden')) return;
      observer.disconnect();
      reveal();
    });
    observer.observe(loader, { attributes: true, attributeFilter: ['class'] });
  } else reveal();
}

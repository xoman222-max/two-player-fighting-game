// Synthesised sound: every effect and the music loop are built with WebAudio,
// so the game ships no audio files and makes no network request.
export function createAudio() {
  let ctx = null;
  let master = null;
  let musicTimer = null;
  let muted = false;
  let musicStep = 0;

  // A minor-key bassline + sparkle arpeggio, 8 steps a bar at 132 bpm.
  const BASS = [55, 0, 55, 65.41, 55, 0, 49, 58.27];
  const ARP = [220, 261.63, 329.63, 440, 329.63, 261.63, 220, 196];

  function ensure() {
    if (ctx) return true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
      return true;
    } catch {
      return false;
    }
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (!ctx || muted) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g);
    g.connect(master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function noise(dur, vol, freq) {
    if (!ctx || muted) return;
    const t = ctx.currentTime;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.value = vol;
    src.connect(filter);
    filter.connect(g);
    g.connect(master);
    src.start(t);
  }

  function unlock() {
    if (ensure() && ctx.state === 'suspended') ctx.resume().catch(() => {});
  }

  function startMusic() {
    if (!ensure() || musicTimer !== null) return;
    musicTimer = window.setInterval(() => {
      if (muted || !ctx) return;
      const step = musicStep % 8;
      const bass = BASS[step];
      if (bass) tone(bass, 0.22, 'triangle', 0.16);
      if (musicStep % 2 === 0) tone(ARP[step] * 2, 0.1, 'sine', 0.045);
      if (musicStep % 8 === 4) noise(0.05, 0.05, 6000);
      musicStep += 1;
    }, 227);
  }

  function stopMusic() {
    if (musicTimer !== null) {
      window.clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  return {
    unlock,
    startMusic,
    stopMusic,
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() { return muted; },
    click() { tone(660, 0.06, 'square', 0.08); },
    select() { tone(523, 0.07, 'square', 0.09); tone(784, 0.09, 'square', 0.09); },
    jump() { noise(0.12, 0.08, 2400); },
    light() { noise(0.07, 0.28, 1800); tone(180, 0.08, 'sine', 0.3, 70); },
    heavy() { noise(0.12, 0.4, 1200); tone(120, 0.14, 'sine', 0.42, 45); },
    special() { tone(880, 0.25, 'sawtooth', 0.16, 220); noise(0.2, 0.2, 3200); },
    block() { tone(320, 0.08, 'square', 0.14); tone(480, 0.06, 'square', 0.1); },
    ko() { tone(60, 0.6, 'sine', 0.5, 30); noise(0.5, 0.4, 700); },
    bell() { tone(1244, 0.5, 'sine', 0.2); tone(1866, 0.4, 'sine', 0.1); },
    roundWin() { [523, 659, 784, 1047].forEach((f, i) => window.setTimeout(() => tone(f, 0.18, 'triangle', 0.16), i * 110)); },
  };
}

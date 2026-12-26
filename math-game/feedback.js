(() => {
  'use strict';
  let ctx, bus, enabled = true;

  function setEnabled(on) {
    enabled = Boolean(on);
    if (!enabled && bus) {
      try { bus.disconnect(); } catch {}
      bus = null;
    }
  }

  function play(name) {
    if (!enabled) return;
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      if (!ctx || ctx.state === 'closed') {
        ctx = new Audio();
        bus = null;
      }
      if (ctx.state !== 'running') ctx.resume().catch(() => {});
      if (!bus) {
        bus = ctx.createGain();
        bus.gain.value = 0.11;
        bus.connect(ctx.destination);
      }
      const now = ctx.currentTime;
      // Short continuous pitch sweeps mimic elastic bubbles.
      function pop(delay, from, to, duration, level, type = 'sine') {
        const t = now + delay, end = t + duration;
        const osc = ctx.createOscillator(), gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(from, t);
        osc.frequency.exponentialRampToValueAtTime(to, end);
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(level, t + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, end);
        osc.connect(gain);
        gain.connect(bus);
        osc.start(t);
        osc.stop(end + 0.01);
      }
      switch (name) {
        case 'tap': pop(0, 570, 230, 0.08, 0.6); break;
        case 'count': pop(0, 410, 1190, 0.15, 0.66); break;
        case 'bite':
          pop(0, 280, 89, 0.14, 0.92, 'triangle');
          pop(0.046, 330 + Math.random() * 90, 1020, 0.12, 0.6);
          break;
        case 'hint': pop(0, 365, 188, 0.29, 0.55); break;
        case 'open': pop(0, 180, 665, 0.25, 0.75); break;
        case 'win':
          // A little hiccup, then a scatter of tiny bubbles.
          pop(0, 135, 293, 0.19, 0.83, 'triangle');
          pop(0.084, 263, 76, 0.34, 0.88, 'triangle');
          for (const t of [0.23, 0.31, 0.455, 0.49, 0.68]) {
            pop(t, 315 + Math.random() * 490, 1490, 0.16, 0.4);
          }
          break;
      }
    } catch { /* Play continues silently when audio is unavailable. */ }
  }

  window.GameFX = Object.freeze({ play, setEnabled });
})();

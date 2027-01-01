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
      // A soft breath of filtered noise, tapered at both ends.
      function puff(delay, duration, level) {
        const data = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate);
        const samples = data.getChannelData(0);
        let air = 0;
        for (let i = 0; i < samples.length; i++) {
          air += 0.18 * (2 * Math.random() - 1 - air);
          samples[i] = air * level * Math.sin(Math.PI * i / samples.length);
        }
        const source = ctx.createBufferSource();
        source.buffer = data;
        source.connect(bus);
        source.start(now + delay);
      }
      switch (name) {
        case 'bounce':
          pop(0,160,770,.16,.67);
          pop(.26,220,930,.18,.65);
          pop(.49,500,92,.14,.62);
          break;
        case 'smash':
          puff(.11,.23,.46);
          pop(.38,188,42,.29,1.25,'triangle');
          puff(.38,.16,.84);
          for(let i=0;i<4;i++)pop(.4+i*.032,1520+i*195,470,.09,.21);
          break;
        case 'stardust':
          for(let j=0;j<3;j++)pop(.13+.112*j,1970+j*195,465,.22,.32);
          break;
        case 'splash':
          puff(.02,.32,.48);
          for(let j=0;j<6;j++)pop(.098*j,290+j*48,800+j*160,.09,.48);
          break;
        case 'dig':
          for(let j=0;j<5;j++){
            pop(j*.084,163,64,.09,.6,'triangle');
            puff(j*.084,.057,.42);
          }
          pop(.39,114,770,.15,.56);
          break;
        case 'thunder':
          pop(.18,1160,277,.19,.32,'triangle');
          puff(.32,.16,.99);
          pop(.34,125,41,.52,.91,'triangle');
          puff(.44,.36,.48);
          break;
        case 'blaze':
          for(let j=0;j<5;j++)puff(.064*j,.34,.39);
          pop(.02,92,220,.33,.48,'triangle');
          pop(.34,220,73,.31,.6,'triangle');
          break;
        case 'tap': pop(0, 570, 230, 0.08, 0.6); break;
        case 'count': pop(0, 410, 1190, 0.15, 0.66); break;
        case 'bite':
          pop(0, 280, 89, 0.14, 0.92, 'triangle');
          pop(0.046, 330 + Math.random() * 90, 1020, 0.12, 0.6);
          break;
        case 'hint': pop(0, 365, 188, 0.29, 0.55); break;
        case 'open': pop(0, 180, 665, 0.25, 0.75); break;
        case 'takeoff':
          for(let i=0;i<7;i++)puff(i*.065,.082,.28+i*.024);
          pop(0,80,340,.48,.48,'triangle');
          break;
        case 'cable':
          pop(0,880,195,.22,.4);
          puff(.02,.17,.42);
          pop(.29,180,1370,.34,.45);
          break;
        case 'comet':
          pop(0,150,1480,.39,.46);puff(.18,.65,.47);
          pop(.44,350,78,.33,.7,'triangle');
          for(let i=0;i<4;i++)pop(.51+.063*i,900+Math.random()*370,350,.14,.34);
          break;
        case 'pea':
          pop(0, 156, 806, 0.15, 0.74, 'triangle');
          pop(0.033, 520, 103, 0.14, 0.47);
          puff(0.015, 0.11, 0.52);
          break;
        case 'bubble':
          pop(0, 630 + Math.random() * 130, 1900, 0.079, 0.6);
          pop(0.014, 384, 119, 0.088, 0.47);
          break;
        case 'ice':
          puff(0, 0.46, 0.76);
          for(const d of [0,0.027,0.067,0.16]) pop(d,1400+Math.random()*1600,640,0.18,0.23);
          break;
        case 'lotus':
          // 水花和花瓣展开时的轻响。
          pop(0, 485, 1180, 0.145, 0.35);
          pop(0.058, 820, 1790, 0.13, 0.24);
          puff(0.012, 0.19, 0.28);
          break;
        case 'cactus':
          for (const d of [0, 0.035, 0.065]) {
            pop(d, 685 + Math.random()*140, 165, 0.055, 0.33, 'triangle');
            puff(d, 0.062, 0.34);
          }
          break;
        case 'dragon':
          puff(0, 0.29, 0.75);
          pop(0.02, 248, 77, 0.27, 0.5, 'triangle');
          break;
        case 'bamboo':
          puff(0, 0.14, 0.38);
          pop(0, 1270, 172, 0.127, 0.35, 'triangle');
          pop(0.056, 690, 117, 0.099, 0.27, 'triangle');
          break;
        case 'seed':
          pop(0, 1620, 1080, 0.075, 0.36);
          pop(0.023, 2370, 2020, 0.093, 0.17);
          pop(0.066, 268, 88, 0.123, 0.63, 'triangle');
          puff(0.045, 0.105, 0.4);
          break;
        case 'unlock':
          for (const t of [0, 0.052, 0.16, 0.19, 0.315]) {
            pop(t, 250 + Math.random() * 325, 930 + Math.random() * 630, 0.2, 0.45);
          }
          puff(0.01, 0.395, 0.44);
          break;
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

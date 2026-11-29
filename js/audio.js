/* ============================================================================
   WAVY V3.00NM · Zero-Latency Studio Web Audio Engine + DAW Sync + Wim Hof Escape
   - 100% aligned to the 34 real mastered MP3 clips per voice (Zero 404s!)
   - Exports buildBreathTimeline & resolveClipKey for full studio.html DAW sync
   - Tactile hold-to-inhale mode + Custom 1-30m duration + Wim Hof Early-Tap Escape!
   ============================================================================ */

export const AUDIO_VER = '41';

export const DEV_SEBAS_CLIPS = new Set([
  'countdown_10s', 'impulse_start', 'sleep_start', 'wh_r1', 'wh_40', 'wh_last10'
]);

export function resolveClipKey(baseKey, devUnlocked = false) {
  const clean = String(baseKey || '').replace(/^dev_/, '');
  if (devUnlocked && DEV_SEBAS_CLIPS.has(clean)) {
    return `dev_${clean}`;
  }
  return clean;
}

/* Exact 34 real MP3 clips per voice folder (28 standard + 6 dev_*) */
export const VOICE_SCRIPTS = {
  f: {
    voz_on: 'Aquí estoy contigo. Respira tranquilo, a tu ritmo.',
    countdown_10s: 'Deja el teléfono a un lado y descansa el cuerpo. Este momento es solo para cuidarte. En tres. Dos. Uno.',
    calm_start: 'Suelta los hombros y descansa el pecho. Aquí estás a salvo; sigue el sonido.',
    impulse_start: 'Detente un momento. No necesitas huir ni castigarte. Mereces vivir en paz; sigue el ritmo largo de la exhalación.',
    sleep_start: 'Ya hiciste bastante por hoy. Estás a salvo. Cierra los ojos y déjate llevar por la calma.',
    wake_start: 'Buenos días. Enciende tu cuerpo con veinticinco respiraciones firmes al ritmo del sonido.',
    wake_r2: 'Segunda ronda. Siente cómo regresa tu luz y tu energía.',
    wake_hold: 'Inhala profundo y sostén diez segundos. Qué hermoso día tienes por delante.',
    wake_done: 'Suelta suave. Confío en ti; hoy va a ser un gran día.',
    wh_r1: 'Primera ronda. Toma treinta respiraciones profundas y constantes con el sonido; yo llevo la cuenta.',
    wh_r2: 'Segunda ronda. Vuelve a tomar aire profundo y rítmico; lo estás haciendo muy bien.',
    wh_r3: 'Última ronda. Respira profundo con todo el cuerpo; déjate ir.',
    wh_b28: 'Dos respiraciones más.',
    wh_hold_start: 'Suelta el aire y quédate en calma sin respirar. Descansa en el silencio.',
    wh_10: 'Diez segundos.',
    wh_20: 'Veinte segundos.',
    wh_30: 'Treinta segundos en calma.',
    wh_40: 'Cuarenta segundos.',
    wh_50: 'Cincuenta segundos.',
    wh_60: 'Un minuto en paz.',
    wh_70: 'Un minuto diez.',
    wh_80: 'Un minuto veinte.',
    wh_90: 'Un minuto y medio.',
    wh_100: 'Cien segundos.',
    wh_last10: 'Últimos diez segundos.',
    wh_5s: 'Cinco segundos.',
    wh_rec_in: 'Inhala profundo, llena el pecho y sostén quince segundos.',
    wh_rec_out: 'Suelta despacio. Siente la calma en todo tu cuerpo.',
    dev_countdown_10s: 'Edición Sebas · Deja el teléfono a un lado y descansa el cuerpo.',
    dev_impulse_start: 'Edición Sebas · Detente un momento; mereces vivir en paz.',
    dev_sleep_start: 'Edición Sebas · Ya hiciste bastante por hoy; estás a salvo.',
    dev_wh_r1: 'Edición Sebas · Primera ronda de treinta respiraciones profundas.',
    dev_wh_40: 'Edición Sebas · Cuarenta segundos sostenidos en calma.',
    dev_wh_last10: 'Edición Sebas · Últimos diez segundos.'
  },
  m: {
    voz_on: 'Aquí estoy contigo. Respira tranquilo, a tu ritmo.',
    countdown_10s: 'Deja el teléfono a un lado y suelta los hombros. Este espacio es para ti. En tres. Dos. Uno.',
    calm_start: 'Descansa la mandíbula y el pecho. Aquí estás seguro; sigue el sonido.',
    impulse_start: 'Haz una pausa conmigo. No tienes que ceder hoy. Cuida tu paz y alarga suave la exhalación.',
    sleep_start: 'El día ya terminó. Suelta el peso de hoy y descansa tranquilo.',
    wake_start: 'Arriba ese ánimo. Vamos con veinticinco respiraciones firmes para despertar el cuerpo.',
    wake_r2: 'Segunda ronda. Siente cómo se despeja tu mente.',
    wake_hold: 'Toma aire profundo y sostén diez segundos. Estás listo para hoy.',
    wake_done: 'Suelta suave. Buen inicio; ve con calma y firmeza.',
    wh_r1: 'Primera ronda. Treinta respiraciones profundas al ritmo del pulso; yo cuento por ti.',
    wh_r2: 'Segunda ronda. Respira amplio y constante; sigue el ritmo.',
    wh_r3: 'Tercera y última ronda. Con toda tu presencia.',
    wh_b28: 'Dos respiraciones más.',
    wh_hold_start: 'Exhala sin forzar y sostén en quietud. Relaja todo el cuerpo.',
    wh_10: 'Diez segundos.',
    wh_20: 'Veinte segundos.',
    wh_30: 'Treinta segundos.',
    wh_40: 'Cuarenta segundos.',
    wh_50: 'Cincuenta segundos.',
    wh_60: 'Un minuto.',
    wh_70: 'Un minuto diez.',
    wh_80: 'Un minuto veinte.',
    wh_90: 'Un minuto treinta.',
    wh_100: 'Cien segundos.',
    wh_last10: 'Últimos diez segundos.',
    wh_5s: 'Cinco segundos.',
    wh_rec_in: 'Inhala hondo ahora y sostén quince segundos arriba.',
    wh_rec_out: 'Suelta suave. Quédate un instante sintiendo esta claridad.',
    dev_countdown_10s: 'Edición Sebas · Deja el teléfono a un lado y suelta los hombros.',
    dev_impulse_start: 'Edición Sebas · Haz una pausa conmigo; cuida tu paz.',
    dev_sleep_start: 'Edición Sebas · El día ya terminó; descansa tranquilo.',
    dev_wh_r1: 'Edición Sebas · Primera ronda de treinta respiraciones.',
    dev_wh_40: 'Edición Sebas · Cuarenta segundos.',
    dev_wh_last10: 'Edición Sebas · Últimos diez segundos.'
  }
};

/* Shared Timeline Builder used by BOTH index.html AND studio.html DAW! */
export function buildBreathTimeline({
  pattern,
  durationMin = 2,
  minutes,
  countdownOn = true,
  countdown,
  voiceId = 'dany',
  devUnlocked = false,
  impulse = false,
  mixConfig = null
}) {
  const durM = Math.max(1, Math.min(30, Number(minutes ?? durationMin) || 2));
  const useCd = (typeof countdown === 'boolean') ? countdown : !!countdownOn;
  const phases = [];
  const voiceEvents = [];
  let t = 0;

  const getClipMeta = (baseKey) => {
    const clipKey = resolveClipKey(baseKey, devUnlocked);
    const m = (mixConfig && mixConfig.clips && mixConfig.clips[voiceId] && (mixConfig.clips[voiceId][clipKey] || mixConfig.clips[voiceId][baseKey])) || null;
    const activeDur = m && m.activeDur ? m.activeDur : 4.6;
    return {
      baseKey,
      clipKey,
      trimStart: m ? (m.trimStart || 0) : 0,
      trimEnd: m ? (m.trimEnd || activeDur) : activeDur,
      activeDur,
      gainCompDb: m ? (m.gainCompDb || 0) : 0
    };
  };

  const pushVoice = (baseKey, atSec) => {
    const meta = getClipMeta(baseKey);
    const st = Math.max(0, +atSec.toFixed(3));
    voiceEvents.push({
      id: `ve_${voiceEvents.length + 1}_${baseKey}`,
      ...meta,
      start: st,
      end: +(st + meta.activeDur).toFixed(3),
      gainDb: 0,
      fadeInMs: 15,
      fadeOutMs: 45
    });
  };

  const addPhase = (kind, dur, label, extra = {}) => {
    phases.push({ kind, start: t, end: t + dur, dur, label, ...extra });
    t += dur;
  };

  if (useCd) {
    const cdMeta = getClipMeta('countdown_10s');
    const cdDur = Math.max(10.5, +(cdMeta.activeDur + 0.8).toFixed(1));
    pushVoice('countdown_10s', t + 0.15);
    addPhase('countdown', cdDur, 'Prepárate');
  }

  if (pattern.kind === 'wimhof') {
    const holds = [45, 60, 75];
    for (let r = 0; r < 3; r++) {
      const rKey = r === 0 ? 'wh_r1' : (r === 1 ? 'wh_r2' : 'wh_r3');
      const rMeta = getClipMeta(rKey);
      pushVoice(rKey, t + 0.1);
      addPhase('intro', Math.max(5.5, +(rMeta.activeDur + 0.6).toFixed(1)), `Ronda ${r + 1}/3`);

      for (let b = 1; b <= 30; b++) {
        if (b === 28) pushVoice('wh_b28', t + 0.05);
        addPhase('in', 1.7, 'Inhala', { breath: b, totalBreaths: 30 });
        addPhase('out', 1.5, 'Suelta', { breath: b, totalBreaths: 30 });
      }

      const holdStart = t;
      const holdDur = holds[r];
      pushVoice('wh_hold_start', holdStart + 0.15);
      [20, 30, 40, 50, 60].forEach(secMark => {
        if (secMark <= holdDur - 17) pushVoice(`wh_${secMark}`, holdStart + secMark);
      });
      pushVoice('wh_last10', holdStart + holdDur - 10.6);
      pushVoice('wh_5s', holdStart + holdDur - 3.8);

      const recStart = holdStart + holdDur;
      addPhase('holdOut', holdDur, 'Retención en calma', { isRetention: true, isWimHofHold: true, recoveryAt: recStart });

      const recInMax = Math.max(5.4, +(getClipMeta('wh_rec_in').activeDur + 0.3).toFixed(1));
      pushVoice('wh_rec_in', t + 0.08);
      addPhase('in', recInMax, 'Inhala profundo');
      addPhase('hold', 15, 'Sostén 15 s');
      const recOutMax = Math.max(5.6, +(getClipMeta('wh_rec_out').activeDur + 0.4).toFixed(1));
      pushVoice('wh_rec_out', t + 0.1);
      addPhase('out', recOutMax, 'Exhala suave');
    }
  } else if (pattern.kind === 'wake') {
    for (let r = 0; r < 2; r++) {
      const wkKey = r === 0 ? 'wake_start' : 'wake_r2';
      const wkMeta = getClipMeta(wkKey);
      pushVoice(wkKey, t + 0.1);
      addPhase('intro', Math.max(5.2, +(wkMeta.activeDur + 0.5).toFixed(1)), `Ronda ${r + 1}/2`);
      for (let b = 1; b <= 25; b++) {
        addPhase('in', 1.35, 'Inhala vivo', { breath: b, totalBreaths: 25 });
        addPhase('out', 1.25, 'Suelta', { breath: b, totalBreaths: 25 });
      }
      pushVoice('wake_hold', t + 0.1);
      addPhase('hold', 10, 'Sostén 10 s');
    }
    pushVoice('wake_done', t + 0.1);
    addPhase('out', 5.5, 'Buen día');
  } else {
    const startClip = impulse ? 'impulse_start' : (pattern.id === '4-7-8' ? 'sleep_start' : 'calm_start');
    pushVoice(startClip, t + 0.15);
    const targetEnd = t + durM * 60;
    while (t < targetEnd - 1) {
      addPhase('in', pattern.inh, pattern.kind === 'sigh' ? 'Doble inhala' : 'Inhala', { double: pattern.kind === 'sigh' });
      if (pattern.hold > 0) addPhase('hold', pattern.hold, 'Sostén');
      addPhase('out', pattern.exh, 'Exhala');
      if (pattern.holdOut > 0) addPhase('holdOut', pattern.holdOut, 'Pausa');
    }
  }

  // Honor custom events saved from studio.html DAW if present!
  const custom = mixConfig && mixConfig.presets && mixConfig.presets[pattern.id] && mixConfig.presets[pattern.id].customEvents;
  const finalVoiceEvents = Array.isArray(custom) && custom.length ? custom.map(e => ({ ...e })) : voiceEvents;

  return { phases, voiceEvents: finalVoiceEvents, totalSec: t };
}

export class WavyAudioEngine {
  constructor() {
    this.ctx = null;
    this.mixConfig = null;
    this.bufferCache = new Map();
    this.running = false;
    this.paused = false;
    this.tactileMode = false;
    this.tactileHolding = false;
    this.tactileExpand = 0.25;
    this.schedulerTimer = 0;
    this.activeVoiceSources = new Set();
    this.activeToneNodes = [];
    this.soundscapeNodes = [];
    this.onFrame = null;
    this.onComplete = null;
    this.session = null;
  }

  async loadMixConfig() {
    try {
      const localOverride = localStorage.getItem('wavy_studio_mix_override');
      if (localOverride) {
        this.mixConfig = JSON.parse(localOverride);
        return this.mixConfig;
      }
    } catch {}
    if (this.mixConfig) return this.mixConfig;
    try {
      const res = await fetch(`./wavy-breath-mix.v1.json?v=${AUDIO_VER}`);
      if (res.ok) this.mixConfig = await res.json();
    } catch {}
    return this.mixConfig;
  }

  async loadMixSpec() {
    return this.loadMixConfig();
  }

  ensureContext() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
      this._buildStudioGraph();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _buildStudioGraph() {
    const ctx = this.ctx;
    this.masterGain = ctx.createGain();
    this.masterGain.gain.value = 0.94;
    this.masterGain.connect(ctx.destination);

    this.ambBus = ctx.createGain();
    this.ambBus.gain.value = 0.34;
    this.ambBus.connect(this.masterGain);

    this.cueBus = ctx.createGain();
    this.cueBus.gain.value = 0.26;
    this.cueBus.connect(this.masterGain);

    this.voiceIn = ctx.createGain();
    const hpf = ctx.createBiquadFilter();
    hpf.type = 'highpass';
    hpf.frequency.value = 75;

    const warmth = ctx.createBiquadFilter();
    warmth.type = 'peaking';
    warmth.frequency.value = 210;
    warmth.Q.value = 0.9;
    warmth.gain.value = 1.4;

    const presence = ctx.createBiquadFilter();
    presence.type = 'peaking';
    presence.frequency.value = 3400;
    presence.Q.value = 1.0;
    presence.gain.value = 1.1;

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -20;
    comp.knee.value = 12;
    comp.ratio.value = 2.5;
    comp.attack.value = 0.012;
    comp.release.value = 0.18;

    const irLen = Math.floor(ctx.sampleRate * 0.38);
    const irBuf = ctx.createBuffer(2, irLen, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = irBuf.getChannelData(ch);
      for (let i = 0; i < irLen; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / irLen, 3.8);
      }
    }
    const conv = ctx.createConvolver();
    conv.buffer = irBuf;
    const wet = ctx.createGain();
    wet.gain.value = 0.07;

    this.voiceIn.connect(hpf);
    hpf.connect(warmth);
    warmth.connect(presence);
    presence.connect(comp);
    comp.connect(this.masterGain);
    comp.connect(conv);
    conv.connect(wet);
    wet.connect(this.masterGain);
  }

  async preloadVoiceClip(voiceId, clipKey, devUnlocked = false) {
    if (!voiceId || voiceId === 'off') return null;
    const ctx = this.ensureContext();
    const resolved = clipKey.startsWith('dev_') ? clipKey : resolveClipKey(clipKey, devUnlocked);
    const cacheKey = `${voiceId}/${resolved}`;
    if (this.bufferCache.has(cacheKey)) return this.bufferCache.get(cacheKey);

    try {
      const res = await fetch(`./audio/voice/${voiceId}/${resolved}.mp3?v=${AUDIO_VER}`);
      if (!res.ok) throw new Error('missing');
      const buf = await ctx.decodeAudioData(await res.arrayBuffer());
      this.bufferCache.set(cacheKey, buf);
      return buf;
    } catch {
      const fallback = resolved.replace(/^dev_/, '');
      if (fallback !== resolved) return this.preloadVoiceClip(voiceId, fallback, false);
      return null;
    }
  }

  async preloadVoiceClips(voiceId, clipKeys = [], devUnlocked = false) {
    const unique = Array.from(new Set(clipKeys));
    await Promise.all(unique.map(k => this.preloadVoiceClip(voiceId, k, devUnlocked)));
  }

  async previewVoiceGreeting(voiceId, devUnlocked = false) {
    if (!voiceId || voiceId === 'off') return;
    await this.loadMixConfig();
    const ctx = this.ensureContext();
    const buf = await this.preloadVoiceClip(voiceId, 'voz_on', devUnlocked);
    if (!buf) return;
    this._stopActiveVoices();
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(this.voiceIn);
    this.activeVoiceSources.add(src);
    src.onended = () => this.activeVoiceSources.delete(src);
    src.start(ctx.currentTime + 0.02);
  }

  startSoundscape(kind = 'waves') {
    this.stopSoundscape();
    if (!kind || kind === 'mute') return;
    const ctx = this.ensureContext();

    if (kind === 'binaural' || kind === 'bowls') {
      const fBase = kind === 'bowls' ? 174 : 216;
      const fBeat = kind === 'bowls' ? 2.5 : 5.5;
      [fBase, fBase + fBeat].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        g.gain.value = 0.09;
        osc.connect(g);
        if (pan) { pan.pan.value = idx === 0 ? -0.45 : 0.45; g.connect(pan); pan.connect(this.ambBus); }
        else g.connect(this.ambBus);
        osc.start();
        this.soundscapeNodes.push(osc, g);
      });
      return;
    }

    const len = ctx.sampleRate * 4;
    const noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const out = noiseBuf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + w * 0.029;
      b1 = 0.985 * b1 + w * 0.032;
      b2 = 0.950 * b2 + w * 0.048;
      out[i] = (b0 + b1 + b2) * 0.35;
    }
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = kind === 'rain' ? 'bandpass' : 'lowpass';
    filter.frequency.value = kind === 'rain' ? 1100 : (kind === 'river' ? 620 : 340);
    filter.Q.value = kind === 'rain' ? 0.6 : 0.8;

    const envGain = ctx.createGain();
    envGain.gain.value = kind === 'waves' ? 0.24 : 0.30;

    if (kind === 'waves') {
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.11;
      lfoGain.gain.value = 0.14;
      lfo.connect(lfoGain);
      lfoGain.connect(envGain.gain);
      lfo.start();
      this.soundscapeNodes.push(lfo, lfoGain);
    }

    src.connect(filter);
    filter.connect(envGain);
    envGain.connect(this.ambBus);
    src.start();
    this.soundscapeNodes.push(src, filter, envGain);
  }

  stopSoundscape() {
    this.soundscapeNodes.forEach(n => {
      try { if (n.stop) n.stop(); } catch {}
      try { if (n.disconnect) n.disconnect(); } catch {}
    });
    this.soundscapeNodes = [];
  }

  scheduleBreathCue(kind, when, dur) {
    if (!this.ctx || dur < 0.25 || (kind !== 'in' && kind !== 'out')) return;
    const ctx = this.ctx;
    const d = Math.min(dur, 6);
    const freqs = kind === 'in' ? [220, 277.18, 329.63] : [196, 246.94, 293.66];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, when);
      osc.frequency.linearRampToValueAtTime(kind === 'in' ? f * 1.03 : f * 0.97, when + d * 0.9);
      const peak = 0.048 - idx * 0.01;
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(peak, when + Math.min(0.45, d * 0.28));
      g.gain.linearRampToValueAtTime(0.0001, when + d - 0.04);
      osc.connect(g);
      g.connect(this.cueBus);
      osc.start(when);
      osc.stop(when + d);
      this.activeToneNodes.push(osc);
    });
  }

  _scheduleVoiceAt(voiceId, ev, when) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const buf = ev.buffer || this.bufferCache.get(`${voiceId}/${ev.clipKey}`) || this.bufferCache.get(`${voiceId}/${ev.baseKey}`);
    if (!buf) return;

    const trimStart = Math.max(0, ev.trimStart || 0);
    const playDur = Math.max(0.2, Math.min(buf.duration - trimStart, (ev.trimEnd ? ev.trimEnd - trimStart : buf.duration)));
    const totalDb = (ev.gainCompDb || 0) + (ev.gainDb || 0);
    const linGain = Math.pow(10, totalDb / 20);

    const pre = Math.max(ctx.currentTime, when - 0.18);
    this.ambBus.gain.cancelScheduledValues(pre);
    this.ambBus.gain.setValueAtTime(this.ambBus.gain.value, pre);
    this.ambBus.gain.linearRampToValueAtTime(0.16, when + 0.05);
    this.ambBus.gain.setValueAtTime(0.16, when + playDur + 0.22);
    this.ambBus.gain.linearRampToValueAtTime(0.34, when + playDur + 0.95);

    this.cueBus.gain.cancelScheduledValues(pre);
    this.cueBus.gain.setValueAtTime(this.cueBus.gain.value, pre);
    this.cueBus.gain.linearRampToValueAtTime(0.08, when + 0.05);
    this.cueBus.gain.setValueAtTime(0.08, when + playDur + 0.22);
    this.cueBus.gain.linearRampToValueAtTime(0.26, when + playDur + 0.95);

    const src = ctx.createBufferSource();
    const g = ctx.createGain();
    src.buffer = buf;
    g.gain.value = linGain;
    src.connect(g);
    g.connect(this.voiceIn);
    this.activeVoiceSources.add(src);
    src.onended = () => this.activeVoiceSources.delete(src);
    src.start(when, trimStart, playDur);
  }

  startTactileSession({ minutes = 2, soundscape = 'waves', onFrame, onComplete }) {
    this.stopSession();
    this.ensureContext();
    this.startSoundscape(soundscape);
    this.running = true;
    this.tactileMode = true;
    this.tactileHolding = false;
    this.tactileExpand = 0.22;
    this.onFrame = onFrame;
    this.onComplete = onComplete;

    const totalSec = Math.max(1, Math.min(30, Number(minutes) || 2)) * 60;
    const startMs = performance.now();
    let prevMs = startMs;

    const tick = () => {
      if (!this.running || !this.tactileMode) return;
      const now = performance.now();
      const dt = Math.min(0.1, (now - prevMs) / 1000);
      prevMs = now;
      const elapsed = (now - startMs) / 1000;
      if (elapsed >= totalSec) {
        this.stopSession();
        if (this.onComplete) this.onComplete({ totalSec });
        return;
      }
      this.tactileExpand = this.tactileHolding
        ? Math.min(1.0, this.tactileExpand + dt / 4.0)
        : Math.max(0.14, this.tactileExpand - dt / 6.0);
      if (this.onFrame) {
        this.onFrame({
          sessionSec: elapsed,
          totalSec,
          remTotal: Math.ceil(totalSec - elapsed),
          expand: this.tactileExpand,
          phaseProg: this.tactileExpand,
          kind: this.tactileHolding ? 'in' : 'out',
          label: this.tactileHolding ? 'Inhala (mantén)' : 'Exhala (suelta)',
          sub: `${Math.ceil(totalSec - elapsed)} s · Modo táctil`
        });
      }
    };
    tick();
    this.schedulerTimer = setInterval(tick, 40);
  }

  setTactileHold(down) {
    const prev = this.tactileHolding;
    this.tactileHolding = !!down;
    if (this.running && this.tactileMode && prev !== this.tactileHolding && this.ctx) {
      this.scheduleBreathCue(this.tactileHolding ? 'in' : 'out', this.ctx.currentTime + 0.02, this.tactileHolding ? 3.6 : 4.8);
    }
  }

  skipHoldToRecovery() {
    if (!this.running || !this.session || !this.ctx || this.paused) return false;
    const sessionSec = this.ctx.currentTime - this.playStartCtxTime;
    const cur = this.session.tl.phases.find(p => sessionSec >= p.start && sessionSec < p.end);
    if (!cur || !cur.isWimHofHold || (sessionSec - cur.start < 5.0)) return false;
    this._stopActiveVoices();
    this.playStartCtxTime = this.ctx.currentTime - (cur.recoveryAt - 0.05);
    return true;
  }

  async startSession({ pattern, minutes = 2, countdown = true, voiceId = 'dany', soundscape = 'waves', impulse = false, devUnlocked = false, onFrame, onComplete }) {
    this.stopSession();
    const mixConfig = await this.loadMixConfig();
    const ctx = this.ensureContext();
    this.onFrame = onFrame;
    this.onComplete = onComplete;

    const tl = buildBreathTimeline({ pattern, minutes, countdown, voiceId, devUnlocked, impulse, mixConfig });

    if (voiceId && voiceId !== 'off') {
      await this.preloadVoiceClips(voiceId, tl.voiceEvents.map(v => v.clipKey), devUnlocked);
    }

    this.startSoundscape(soundscape);
    this.running = true;
    this.paused = false;
    this.tactileMode = false;
    this.playStartCtxTime = ctx.currentTime + 0.06;
    this.session = { tl, scheduledPhases: new Set(), scheduledVoices: new Set(), voiceId };

    const tick = () => {
      if (!this.running || this.paused || !this.session) return;
      const nowCtx = ctx.currentTime;
      const sessionSec = Math.max(0, nowCtx - this.playStartCtxTime);

      if (sessionSec >= tl.totalSec) {
        const total = tl.totalSec;
        this.stopSession();
        if (this.onComplete) this.onComplete({ totalSec: total });
        return;
      }

      const horizon = sessionSec + 0.25;
      tl.phases.forEach((p, idx) => {
        if (!this.session.scheduledPhases.has(idx) && p.start <= horizon && p.start >= sessionSec - 0.08) {
          this.session.scheduledPhases.add(idx);
          this.scheduleBreathCue(p.kind, this.playStartCtxTime + p.start, p.dur);
        }
      });

      if (voiceId && voiceId !== 'off') {
        tl.voiceEvents.forEach((ev, idx) => {
          if (!this.session.scheduledVoices.has(idx) && ev.start <= horizon && ev.start >= sessionSec - 0.1) {
            this.session.scheduledVoices.add(idx);
            this._scheduleVoiceAt(voiceId, ev, Math.max(nowCtx + 0.01, this.playStartCtxTime + ev.start));
          }
        });
      }

      if (this.onFrame) {
        const cur = tl.phases.find(p => sessionSec >= p.start && sessionSec < p.end) || tl.phases[tl.phases.length - 1];
        const elapsed = Math.max(0, sessionSec - cur.start);
        const phaseProg = Math.max(0, Math.min(1, elapsed / Math.max(0.01, cur.dur)));
        const remPhase = Math.max(0, Math.ceil(cur.dur - elapsed));

        let expand = 0.25;
        if (cur.kind === 'in') {
          expand = cur.double
            ? (phaseProg < 0.65 ? (0.5 - 0.5 * Math.cos(Math.PI * (phaseProg / 0.65))) * 0.72 : 0.72 + (0.5 - 0.5 * Math.cos(Math.PI * ((phaseProg - 0.65) / 0.35))) * 0.28)
            : (0.5 - 0.5 * Math.cos(Math.PI * phaseProg));
        } else if (cur.kind === 'hold') expand = 1.0;
        else if (cur.kind === 'out') expand = 0.5 + 0.5 * Math.cos(Math.PI * phaseProg);
        else if (cur.kind === 'holdOut') expand = 0.08;

        const sub = cur.isWimHofHold
          ? `${remPhase} s · Toca el mar si necesitas inhalar`
          : (cur.breath ? `Respiración ${cur.breath}/${cur.totalBreaths}` : `${remPhase} s`);

        this.onFrame({
          sessionSec,
          totalSec: tl.totalSec,
          remTotal: Math.max(0, Math.ceil(tl.totalSec - sessionSec)),
          expand,
          phaseProg,
          kind: cur.kind,
          label: cur.label,
          sub
        });
      }
    };

    tick();
    this.schedulerTimer = setInterval(tick, 40);
  }

  togglePause() {
    if (!this.running || !this.ctx || this.tactileMode) return false;
    if (!this.paused) {
      this.paused = true;
      this.pauseOffsetSec = Math.max(0, this.ctx.currentTime - this.playStartCtxTime);
      this._stopActiveVoices();
      this.ctx.suspend().catch(() => {});
    } else {
      this.paused = false;
      this.ctx.resume().then(() => {
        this.playStartCtxTime = this.ctx.currentTime - this.pauseOffsetSec;
      }).catch(() => {});
    }
    return this.paused;
  }

  _stopActiveVoices() {
    this.activeVoiceSources.forEach(s => { try { s.stop(); } catch {} });
    this.activeVoiceSources.clear();
    this.activeToneNodes.forEach(n => { try { n.stop(); } catch {} });
    this.activeToneNodes = [];
  }

  stopSession() {
    this.running = false;
    this.paused = false;
    this.tactileMode = false;
    if (this.schedulerTimer) { clearInterval(this.schedulerTimer); this.schedulerTimer = 0; }
    this._stopActiveVoices();
    this.stopSoundscape();
    this.session = null;
  }
}

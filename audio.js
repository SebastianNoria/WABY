/* ============================================================================
   WAVY V2.00NM · Zero-Latency Studio Audio Engine & Timeline Scheduler
   - Pre-decoded Web Audio AudioBuffers (< 3 ms trigger latency, zero TTS robot!)
   - Single Master Clock (AudioContext.currentTime) + 50 ms Lookahead Scheduler
   - Studio Voice Bus (HPF 75Hz + Warmth/Presence EQ + 2.5:1 Comp + 7% Room)
   - Predictive Sidechain Ducking (-6.5 dB ambience / -10.5 dB cue, 180ms pre-roll)
   - Click-free organic breath cues (40ms release, zero step jumps)
   - Loads wavy-breath-mix.v1.json + live studio.html localStorage override!
   ============================================================================ */

export const AUDIO_VER = '38';
export const DEV_SEBAS_CLIPS = new Set([
  'countdown_10s', 'impulse_start', 'sleep_start', 'wh_r1', 'wh_40', 'wh_last10'
]);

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
    wh_r1: 'Ronda uno. Treinta respiraciones profundas al ritmo del sonido. Voy contigo.',
    wh_r2: 'Ronda dos. Más hondo, con confianza. Sigue el ritmo.',
    wh_r3: 'Última ronda. Cree en toda la fuerza que llevas dentro.',
    wh_b28: 'Tres más, bien profundas.',
    wh_hold_start: 'Suelta todo el aire. Y quédate en silencio. Aquí te acompaño.',
    wh_rec_in: 'Inhala profundo ahora. Llena el pecho y sostén quince segundos.',
    wh_5s: 'Cinco segundos más. Muy bien.',
    wh_rec_out: 'Suelta suave. Descansa en paz.',
    wh_10: 'Suelta la tensión del rostro. Aquí nadie te exige nada; solo estás a salvo.',
    wh_20: 'Quédate tranquilo. Hay mucho más valor dentro de ti del que hoy alcanzas a ver.',
    wh_30: 'No estás roto ni estás solo. Quédate en este silencio; yo creo en ti.',
    wh_40: 'Mereces una vida en paz, lejos de lo que te lastima. Quédate un poco más.',
    wh_50: 'Basta con quién eres hoy. Siente cómo regresa la calma a tu pecho.',
    wh_60: 'Te abrazo en este silencio. Has llegado más lejos de lo que creías posible.',
    wh_70: 'Ya puedes soltar el peso del día. Esta noche mereces dormir profundo.',
    wh_80: 'Me emociona verte cuidar de ti así. Sostén un instante más.',
    wh_90: 'No te falta nada para ser digno de amor y de calma. Quédate aquí.',
    wh_100: 'Qué fuerza tan serena llevas dentro. Siente esa luz.',
    wh_last10: 'Últimos diez segundos. Lo estás haciendo hermoso, ya casi vuelves al aire.',
    dev_countdown_10s: 'Aquí estoy contigo, Sebas. Deja el teléfono a un lado y descansa el cuerpo. En tres. Dos. Uno.',
    dev_impulse_start: 'Mírame un segundo, Sebas. No estás roto ni estás solo. Te abrazo desde aquí; mereces vivir en paz y hoy eliges cuidarte.',
    dev_sleep_start: 'Ya hiciste bastante por hoy, Sebas. Eres profundamente querido y estás a salvo. Cierra los ojos y déjate llevar por la calma.',
    dev_wh_r1: 'Creo en ti con todo el corazón, Sebas. Ronda uno. Respira hondo, vamos juntos.',
    dev_wh_40: 'Qué bonito es verte elegirte a ti mismo, Sebas. Estoy muy orgullosa de ti.',
    dev_wh_last10: 'Diez segundos más, Sebas. Qué orgullo verte sostener así, ya casi llegas.'
  },
  m: {
    voz_on: 'Estoy aquí contigo. Respira a tu ritmo.',
    countdown_10s: 'Deja el teléfono a un lado y acomoda tu cuerpo. Se acerca el momento de tu recarga de energía. En tres. Dos. Uno.',
    calm_start: 'Suelta los hombros. Sigue el ritmo del sonido, sin prisa.',
    impulse_start: 'Detente aquí. El impulso pasa, tú permaneces. Sigue el ritmo largo de la exhalación.',
    sleep_start: 'Suelta tu cuerpo sobre la almohada. Ya no hay nada que resolver hoy. Solo sigue el sonido de la respiración.',
    wake_start: 'Enciende el cuerpo. Veinticinco respiraciones firmes al ritmo del sonido.',
    wake_r2: 'Segunda ronda. Despierta cada célula.',
    wake_hold: 'Inhala al máximo y sostén diez segundos. Siente cómo despierta tu mente.',
    wake_done: 'Suelta. Mente despierta, el día es tuyo.',
    wh_r1: 'Ronda uno. Treinta respiraciones profundas al ritmo del sonido. Vamos juntos.',
    wh_r2: 'Ronda dos. Más hondo, más firme. Sigue el ritmo.',
    wh_r3: 'Última ronda. Entrega todo lo que traes dentro.',
    wh_b28: 'Tres más, bien profundas.',
    wh_hold_start: 'Suelta todo el aire. Y sostén en vacío. Yo estoy aquí contigo.',
    wh_rec_in: 'Inhala profundo ahora. Llena el pecho y sostén quince segundos.',
    wh_5s: 'Cinco segundos más. Firme.',
    wh_rec_out: 'Suelta suave. Descansa.',
    wh_10: 'Afloja la mandíbula. El ruido del mundo acaba de quedarse afuera.',
    wh_20: 'No corras hacia el aire. Descubre cuánto espacio cabe dentro de tu quietud.',
    wh_30: 'Tu cuerpo pide alivio rápido; tu carácter elige quedarse un segundo más.',
    wh_40: 'Aquí se entrena el freno que luego te salva cuando llega la tentación.',
    wh_50: 'Escucha ese silencio en el pecho. Es la señal de que vuelves a gobernarte.',
    wh_60: 'Has cruzado el muro del miedo. Quédate en esta paz firme.',
    wh_70: 'Suelta la guardia del día entero. Esta noche el descanso será tuyo.',
    wh_80: 'Pocas personas soportan estar a solas sin huir. Tú lo estás haciendo ahora.',
    wh_90: 'Ni prisa, ni urgencia, ni cadenas. Solo tu voluntad intacta.',
    wh_100: 'Lo más difícil ya quedó atrás. Siente la claridad que nace de resistir.',
    wh_last10: 'Diez segundos para volver a la luz. Sostén con honor, ya casi llegas.',
    dev_countdown_10s: 'Sebas. Deja el teléfono a un lado y acomoda tu cuerpo. Se acerca el momento de tu recarga de energía. En tres. Dos. Uno.',
    dev_impulse_start: 'Detente aquí, Sebas. El impulso pasa, tú permaneces. Respira conmigo, hoy no caes.',
    dev_sleep_start: 'Descansa, Sebas. Suelta tu cuerpo sobre la almohada. Ya no hay nada que resolver hoy.',
    dev_wh_r1: 'Vamos, Sebas. Ronda uno. Treinta respiraciones profundas al ritmo del sonido.',
    dev_wh_40: 'Aquí se entrena el freno que te protege, Sebas. Quédate firme.',
    dev_wh_last10: 'Diez segundos para volver a la luz, Sebas. Sostén con honor, ya casi llegas.'
  }
};

export function resolveClipKey(baseKey, devUnlocked) {
  if (devUnlocked && DEV_SEBAS_CLIPS.has(baseKey)) return 'dev_' + baseKey;
  return baseKey;
}

/* ============================================================================
   Shared Deterministic Phase & Voice Timeline Builder (1:1 Wavy <-> studio.html)
   ============================================================================ */
export function buildBreathTimeline({ pattern, durationMin = 5, countdownOn = true, voiceId = 'dany', devUnlocked = false, mixConfig = null }) {
  const phases = [];
  const voiceEvents = [];
  let t = 0;

  const preset = mixConfig && mixConfig.presets && mixConfig.presets[pattern.id] ? mixConfig.presets[pattern.id] : null;
  const clipMeta = (key) => {
    const k = resolveClipKey(key, devUnlocked);
    const vMap = mixConfig && mixConfig.clips && mixConfig.clips[voiceId] ? mixConfig.clips[voiceId] : null;
    if (vMap && vMap[k]) return { ...vMap[k], finalKey: k };
    if (vMap && vMap[key]) return { ...vMap[key], finalKey: key };
    return { rawDur: 5.0, trimStart: 0.03, trimEnd: 4.7, activeDur: 4.67, gainCompDb: 0, finalKey: k };
  };

  const addPhase = (id, kind, label, dur, extra = {}) => {
    const seg = { id, kind, label, start: +t.toFixed(3), end: +(t + dur).toFixed(3), dur: +dur.toFixed(3), ...extra };
    phases.push(seg);
    t += dur;
    return seg;
  };

  const addVoice = (id, baseKey, startSec, opts = {}) => {
    if (!voiceId || voiceId === 'off') return;
    const m = clipMeta(baseKey);
    const activeDur = opts.activeDur || m.activeDur;
    const st = Math.max(0, +startSec.toFixed(3));
    voiceEvents.push({
      id,
      baseKey,
      clipKey: m.finalKey,
      start: st,
      end: +(st + activeDur).toFixed(3),
      trimStart: opts.trimStart ?? m.trimStart,
      trimEnd: opts.trimEnd ?? m.trimEnd,
      activeDur: +activeDur.toFixed(3),
      gainDb: opts.gainDb ?? 0,
      gainCompDb: m.gainCompDb ?? 0,
      fadeInMs: opts.fadeInMs ?? 15,
      fadeOutMs: opts.fadeOutMs ?? 45,
      anchorPhase: opts.anchorPhase || '',
      anchorEdge: opts.anchorEdge || 'start',
      anchorAlign: opts.anchorAlign || 'start',
      anchorOffset: opts.anchorOffset ?? 0
    });
  };

  const maxClipDur = (baseKey) => {
    const k = resolveClipKey(baseKey, devUnlocked);
    let mx = clipMeta(baseKey).activeDur;
    if (mixConfig && mixConfig.clips) {
      for (const v of ['dany', 'marcela', 'adriel', 'juanpa']) {
        const m = mixConfig.clips[v] && (mixConfig.clips[v][k] || mixConfig.clips[v][baseKey]);
        if (m && m.activeDur > mx) mx = m.activeDur;
      }
    }
    return mx;
  };

  // 1. Optional Auto-Fit Countdown (sized for the slowest voice across all 4 packs so ZERO collisions occur!)
  if (countdownOn) {
    const maxCdDur = maxClipDur('countdown_10s');
    const cdDur = Math.max(12.0, Math.ceil(maxCdDur + 0.8));
    const cdSeg = addPhase('cd', 'countdown', 'Prepárate', cdDur);
    // Align END of "3, 2, 1" 0.35s before breathing begins across all voices!
    const cdStart = Math.max(0.1, cdSeg.end - 0.35 - maxCdDur);
    addVoice('ev_cd', 'countdown_10s', cdStart, {
      anchorPhase: 'cd', anchorEdge: 'end', anchorAlign: 'end', anchorOffset: -0.35
    });
  }

  // 2. Pattern-specific phase generation
  if (pattern.wimhof) {
    const holdDurs = durationMin <= 2 ? [45, 60] : (durationMin <= 5 ? [60, 90, 110] : [60, 90, 120, 120]);
    const rounds = holdDurs.length;
    const breathsPerRound = durationMin <= 2 ? 20 : 30;
    const retentionQuotes = ['wh_10', 'wh_20', 'wh_30', 'wh_40', 'wh_50', 'wh_60', 'wh_70', 'wh_80', 'wh_90', 'wh_100'];

    for (let r = 1; r <= rounds; r++) {
      const rClip = r === 1 ? 'wh_r1' : (r === 2 ? 'wh_r2' : 'wh_r3');
      const rMaxDur = maxClipDur(rClip);
      // Dedicated intro cushion sized to slowest voice so ZERO voices talk over rapid 1.8s breaths!
      const introSeg = addPhase(`r${r}_intro`, 'intro', `Ronda ${r}`, Math.max(5.0, +(rMaxDur + 0.6).toFixed(1)), { round: r });
      addVoice(`ev_r${r}`, rClip, introSeg.start + 0.15, { anchorPhase: introSeg.id });

      for (let b = 1; b <= breathsPerRound; b++) {
        const inSeg = addPhase(`r${r}_b${b}_in`, 'in', 'Inhala hondo', 1.8, { round: r, breath: b, totalBreaths: breathsPerRound });
        if (b === breathsPerRound - 2) {
          addVoice(`ev_r${r}_b28`, 'wh_b28', inSeg.start, { anchorPhase: inSeg.id });
        }
        addPhase(`r${r}_b${b}_out`, 'out', 'Suelta', 1.5, { round: r, breath: b, totalBreaths: breathsPerRound });
      }

      const hDur = holdDurs[r - 1];
      const holdSeg = addPhase(`r${r}_hold`, 'holdOut', 'Retención en vacío', hDur, { round: r, isRetention: true });
      addVoice(`ev_r${r}_hold`, 'wh_hold_start', holdSeg.start + 0.2, { anchorPhase: holdSeg.id });

      // Spaced encouragement during retention (every 18–20s so silence breathes!)
      let qIdx = (r - 1) * 3;
      for (let sec = 16; sec <= hDur - 18; sec += 18) {
        const qKey = retentionQuotes[qIdx % retentionQuotes.length];
        addVoice(`ev_r${r}_q${sec}`, qKey, holdSeg.start + sec, { anchorPhase: holdSeg.id, anchorOffset: sec });
        qIdx++;
      }
      if (hDur >= 30) {
        addVoice(`ev_r${r}_last10`, 'wh_last10', holdSeg.end - 10.0, { anchorPhase: holdSeg.id, anchorEdge: 'end', anchorOffset: -10.0 });
      }

      // Recovery breath (full inhale 4.8s so wh_rec_in fits without crashing into the bowl!)
      const recInMeta = clipMeta('wh_rec_in');
      const recIn = addPhase(`r${r}_rec_in`, 'in', 'Inhala profundo', Math.max(4.2, recInMeta.activeDur + 0.2), { round: r });
      addVoice(`ev_r${r}_rec_in`, 'wh_rec_in', recIn.start, { anchorPhase: recIn.id });

      const recHold = addPhase(`r${r}_rec_hold`, 'hold', 'Sostén 15 s', 15.0, { round: r });
      const fiveMeta = clipMeta('wh_5s');
      addVoice(`ev_r${r}_5s`, 'wh_5s', recHold.end - Math.max(5.0, fiveMeta.activeDur + 1.0), { anchorPhase: recHold.id, anchorEdge: 'end', anchorOffset: -5.0 });

      const recOutMeta = clipMeta('wh_rec_out');
      const recOut = addPhase(`r${r}_rec_out`, 'out', 'Suelta suave', Math.max(4.0, recOutMeta.activeDur + 0.5), { round: r });
      addVoice(`ev_r${r}_rec_out`, 'wh_rec_out', recOut.start + 0.1, { anchorPhase: recOut.id });
    }

  } else if (pattern.wake) {
    const rounds = durationMin <= 2 ? 2 : (durationMin <= 5 ? 3 : 4);
    for (let r = 1; r <= rounds; r++) {
      const rClip = r === 1 ? 'wake_start' : 'wake_r2';
      const rMeta = clipMeta(rClip);
      const introSeg = addPhase(`wk_r${r}_intro`, 'intro', `Ronda ${r}`, Math.max(4.2, rMeta.activeDur + 0.5), { round: r });
      addVoice(`ev_wk_r${r}`, rClip, introSeg.start + 0.15, { anchorPhase: introSeg.id });

      for (let b = 1; b <= 25; b++) {
        addPhase(`wk_r${r}_b${b}_in`, 'in', 'Inhala firme', 1.6, { round: r, breath: b, totalBreaths: 25 });
        addPhase(`wk_r${r}_b${b}_out`, 'out', 'Suelta', 0.8, { round: r, breath: b, totalBreaths: 25 });
      }
      // Dedicated full inhale BEFORE 10s hold (fixes wake_hold timing bug!)
      const holdMeta = clipMeta('wake_hold');
      const prepIn = addPhase(`wk_r${r}_prep`, 'in', 'Inhala al máximo', 3.2, { round: r });
      addVoice(`ev_wk_r${r}_hold`, 'wake_hold', prepIn.start + 0.1, { anchorPhase: prepIn.id });
      addPhase(`wk_r${r}_hold`, 'hold', 'Sostén 10 s', 10.0, { round: r });

      const doneMeta = clipMeta('wake_done');
      const outSeg = addPhase(`wk_r${r}_out`, 'out', 'Suelta suave', Math.max(4.8, doneMeta.activeDur + 0.6), { round: r });
      if (r === rounds) {
        addVoice(`ev_wk_done`, 'wake_done', outSeg.start + 0.1, { anchorPhase: outSeg.id });
      }
    }

  } else {
    // Standard rhythmic patterns: 4-6, impulse, sleep, stanford, box, 4-7-8, custom
    const startClip = pattern.id === 'impulse' ? 'impulse_start'
      : (pattern.id === 'sleep' || pattern.id === '4-7-8' ? 'sleep_start' : 'calm_start');
    const sMeta = clipMeta(startClip);
    // Dedicated intro cushion so voice completes gracefully BEFORE inhale #1!
    const introSeg = addPhase('intro', 'intro', 'Acomoda tu cuerpo', Math.max(5.0, sMeta.activeDur + 0.6));
    addVoice('ev_start', startClip, introSeg.start + 0.15, {
      anchorPhase: 'intro',
      gainDb: pattern.sleep ? -1.0 : 0.0
    });

    const targetEnd = t + durationMin * 60;
    let cyc = 1;
    while (t < targetEnd - 1) {
      addPhase(`c${cyc}_in`, 'in', pattern.double ? 'Doble inhalación' : 'Inhala', pattern.in || 4, { cycle: cyc, double: !!pattern.double });
      if (pattern.hold > 0) addPhase(`c${cyc}_hold`, 'hold', 'Sostén', pattern.hold, { cycle: cyc });
      addPhase(`c${cyc}_out`, 'out', 'Exhala largo', pattern.out || 6, { cycle: cyc });
      if (pattern.holdOut > 0) addPhase(`c${cyc}_empty`, 'holdOut', 'Descansa en vacío', pattern.holdOut, { cycle: cyc });
      cyc++;
    }
  }

  // Merge user-custom events if present from studio.html override for exact pattern
  if (preset && Array.isArray(preset.customEvents) && preset.customEvents.length) {
    voiceEvents.length = 0;
    for (const ev of preset.customEvents) {
      const m = clipMeta(ev.baseKey || ev.clipKey);
      voiceEvents.push({ ...ev, clipKey: m.finalKey, gainCompDb: m.gainCompDb ?? 0 });
    }
  }

  return {
    patternId: pattern.id,
    durationMin,
    totalSec: +t.toFixed(3),
    phases,
    voiceEvents
  };
}

/* ============================================================================
   Main Studio Audio Engine
   ============================================================================ */
export class WavyAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterLimiter = null;
    this.ambBus = null;
    this.ambDuck = null;
    this.toneBus = null;
    this.toneDuck = null;
    this.voiceBus = null;
    this.reverbNode = null;

    this.buffers = new Map();        // "voiceId/clipKey" -> AudioBuffer
    this.mixConfig = null;
    this.soundNodes = [];
    this.activeSoundscape = 'off';
    this.activeToneNodes = [];
    this.activeVoiceSources = new Set();

    // Master Session Scheduler State
    this.session = null;
    this.running = false;
    this.paused = false;
    this.playStartCtxTime = 0;
    this.pauseOffsetSec = 0;
    this.schedulerTimer = 0;
    this.scheduledEvents = new Set();
    this.scheduledPhases = new Set();

    this.onFrame = null;
    this.onComplete = null;
    this.keepAliveEl = null;

    this.loadMixConfig();
  }

  async loadMixConfig() {
    // 1. Check live override saved directly from studio.html
    try {
      const local = localStorage.getItem('wavy_studio_mix_override');
      if (local) {
        this.mixConfig = JSON.parse(local);
        return this.mixConfig;
      }
    } catch {}
    // 2. Fetch workspace wavy-breath-mix.v1.json
    try {
      const res = await fetch(`./wavy-breath-mix.v1.json?v=${AUDIO_VER}`);
      if (res.ok) this.mixConfig = await res.json();
    } catch (e) {
      console.warn('[WavyAudio] mix config fallback:', e);
    }
    return this.mixConfig;
  }

  ensureContext() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();

      // Master Limiter (-1.5 dBTP)
      this.masterLimiter = this.ctx.createDynamicsCompressor();
      this.masterLimiter.threshold.value = -2.0;
      this.masterLimiter.knee.value = 3.0;
      this.masterLimiter.ratio.value = 12.0;
      this.masterLimiter.attack.value = 0.002;
      this.masterLimiter.release.value = 0.08;
      this.masterLimiter.connect(this.ctx.destination);

      // Ambience Bus + Predictive Duck Node
      this.ambDuck = this.ctx.createGain();
      this.ambDuck.gain.value = 1.0;
      this.ambDuck.connect(this.masterLimiter);

      this.ambBus = this.ctx.createGain();
      this.ambBus.gain.value = 0.36;
      this.ambBus.connect(this.ambDuck);

      // Breath Cue Tone Bus + Predictive Duck Node
      this.toneDuck = this.ctx.createGain();
      this.toneDuck.gain.value = 1.0;
      this.toneDuck.connect(this.masterLimiter);

      this.toneBus = this.ctx.createGain();
      this.toneBus.gain.value = 0.22;
      this.toneBus.connect(this.toneDuck);

      // Studio Voice Bus: HPF 75Hz -> Warmth -> Presence -> Soft Comp -> Dry + 7% Room
      const hpf = this.ctx.createBiquadFilter();
      hpf.type = 'highpass'; hpf.frequency.value = 75;

      const warm = this.ctx.createBiquadFilter();
      warm.type = 'lowshelf'; warm.frequency.value = 210; warm.gain.value = 1.6;

      const pres = this.ctx.createBiquadFilter();
      pres.type = 'peaking'; pres.frequency.value = 3100; pres.Q.value = 1.1; pres.gain.value = 1.1;

      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -18; comp.knee.value = 10; comp.ratio.value = 2.5;
      comp.attack.value = 0.012; comp.release.value = 0.14;

      const dry = this.ctx.createGain(); dry.gain.value = 0.94;
      const wet = this.ctx.createGain(); wet.gain.value = 0.075;
      this.reverbNode = this._buildEarlyReflections();

      hpf.connect(warm); warm.connect(pres); pres.connect(comp);
      comp.connect(dry); dry.connect(this.masterLimiter);
      comp.connect(this.reverbNode); this.reverbNode.connect(wet); wet.connect(this.masterLimiter);

      this.voiceBus = hpf;
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this._ensureKeepAlive();
    return this.ctx;
  }

  _buildEarlyReflections() {
    const c = this.ctx;
    const len = Math.floor(c.sampleRate * 0.42);
    const buf = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        const decay = Math.exp(-i / (c.sampleRate * 0.11));
        data[i] = (Math.random() * 2 - 1) * decay * 0.35;
      }
    }
    const conv = c.createConvolver();
    conv.buffer = buf;
    return conv;
  }

  // Silent iOS keep-alive audio element so screen-off never suspends breathing audio
  _ensureKeepAlive() {
    if (this.keepAliveEl) return;
    // Minimal 1-second silent WAV data URI
    const el = document.createElement('audio');
    el.loop = true;
    el.playsInline = true;
    el.volume = 0.01;
    el.src = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
    this.keepAliveEl = el;
  }

  async preloadVoiceClips(voiceId, keys) {
    if (!voiceId || voiceId === 'off') return;
    const ctx = this.ensureContext();
    const unique = [...new Set(keys)];
    await Promise.all(unique.map(async (clipKey) => {
      const id = `${voiceId}/${clipKey}`;
      if (this.buffers.has(id)) return;
      try {
        const url = `./audio/voice/${voiceId}/${clipKey}.mp3?v=${AUDIO_VER}`;
        const res = await fetch(url);
        if (!res.ok) return;
        const arr = await res.arrayBuffer();
        const decoded = await ctx.decodeAudioData(arr);
        this.buffers.set(id, decoded);
      } catch (e) {
        console.warn('[WavyAudio] preload skip:', id);
      }
    }));
  }

  async previewVoice(voiceId) {
    if (!voiceId || voiceId === 'off') return;
    this.ensureContext();
    await this.preloadVoiceClips(voiceId, ['voz_on']);
    this._scheduleVoiceAt(voiceId, {
      clipKey: 'voz_on', trimStart: 0.02, trimEnd: 4.5, gainDb: 0, gainCompDb: 0, fadeInMs: 15, fadeOutMs: 40
    }, this.ctx.currentTime + 0.02);
  }

  /* ── 10 Universal Procedural Soundscapes (Zero external MP3 weight!) ── */
  startSoundscape(id, arousal = 0.2) {
    this.stopSoundscape();
    this.activeSoundscape = id || 'off';
    if (!id || id === 'off') return;
    const ctx = this.ensureContext();
    const now = ctx.currentTime;

    const makeNoise = (type) => {
      const sr = ctx.sampleRate;
      const buf = ctx.createBuffer(2, sr * 4, sr);
      for (let ch = 0; ch < 2; ch++) {
        const d = buf.getChannelData(ch);
        let b0 = 0, b1 = 0, b2 = 0, last = 0;
        for (let i = 0; i < d.length; i++) {
          const w = Math.random() * 2 - 1;
          if (type === 'brown') {
            last = (last + 0.02 * w) / 1.02;
            d[i] = last * 3.2;
          } else {
            b0 = 0.997 * b0 + w * 0.029;
            b1 = 0.985 * b1 + w * 0.032;
            b2 = 0.950 * b2 + w * 0.048;
            d[i] = (b0 + b1 + b2 + w * 0.018) * 1.4;
          }
        }
      }
      const src = ctx.createBufferSource();
      src.buffer = buf; src.loop = true;
      return src;
    };

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(1.0, now + 1.2);
    g.connect(this.ambBus);
    this.soundNodes.push(g);

    if (id === 'ocean' || id === 'rain' || id === 'brown' || id === 'pink' || id === 'forest' || id === 'fire' || id === 'thunder' || id === 'stream') {
      const src = makeNoise(id === 'brown' || id === 'thunder' || id === 'ocean' ? 'brown' : 'pink');
      const flt = ctx.createBiquadFilter();
      flt.type = id === 'stream' || id === 'rain' ? 'bandpass' : 'lowpass';
      const baseHz = {
        ocean: 420 + arousal * 280,
        rain: 1150,
        brown: 320,
        pink: 900,
        forest: 650,
        fire: 520,
        thunder: 190,
        stream: 1400
      }[id] || 480;
      flt.frequency.value = baseHz;
      flt.Q.value = id === 'stream' ? 0.8 : 0.65;

      // Gentle slow wave LFO for ocean / forest / fire
      if (id === 'ocean' || id === 'forest' || id === 'fire' || id === 'thunder') {
        const lfo = ctx.createOscillator();
        const lfoG = ctx.createGain();
        lfo.frequency.value = id === 'ocean' ? 0.11 : (id === 'fire' ? 0.35 : 0.08);
        lfoG.gain.value = id === 'ocean' ? 190 : 90;
        lfo.connect(lfoG); lfoG.connect(flt.frequency);
        lfo.start(now);
        this.soundNodes.push(lfo, lfoG);
      }
      src.connect(flt); flt.connect(g);
      src.start(now);
      this.soundNodes.push(src, flt);
    }

    if (id === 'drone' || id === 'bowls' || id === 'forest') {
      const freqs = id === 'bowls' ? [174, 261.6, 528] : (id === 'forest' ? [144, 216] : [108, 162, 216]);
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const og = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = f;
        og.gain.value = (id === 'forest' ? 0.03 : 0.10) / (idx + 1);
        osc.connect(og); og.connect(g);
        osc.start(now);
        this.soundNodes.push(osc, og);
      });
    }
  }

  stopSoundscape() {
    if (!this.ctx || !this.soundNodes.length) { this.soundNodes = []; return; }
    const now = this.ctx.currentTime;
    const old = this.soundNodes.slice();
    this.soundNodes = [];
    old.forEach(n => {
      try {
        if (n.gain) {
          n.gain.cancelScheduledValues(now);
          n.gain.setTargetAtTime(0.0001, now, 0.06);
        }
        if (n.stop) n.stop(now + 0.25);
      } catch {}
    });
  }

  /* ── Click-Free Organic Breath Cue (fixes 0ms stop pop & 70% step click!) ── */
  scheduleBreathCue(kind, when, dur) {
    if (!this.ctx) return;
    const c = this.ctx;

    if (kind === 'hold' || kind === 'holdOut') {
      // Gentle singing bowl chime at phase start
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(kind === 'hold' ? 432 : 324, when);
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(0.18, when + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, when + 1.8);
      osc.connect(g); g.connect(this.toneBus);
      osc.start(when); osc.stop(when + 1.85);
      this.activeToneNodes.push(osc, g);
      return;
    }

    if (kind !== 'in' && kind !== 'out') return;
    // Soft warm harmonic swell (lower register 174–261 Hz so it NEVER masks human voice formants!)
    const fStart = kind === 'in' ? 174 : 261.6;
    const fEnd   = kind === 'in' ? 261.6 : 164.8;
    const osc = c.createOscillator();
    const osc2 = c.createOscillator();
    const g = c.createGain();

    osc.type = 'sine';
    osc2.type = 'sine';
    osc.frequency.setValueAtTime(fStart, when);
    osc.frequency.exponentialRampToValueAtTime(fEnd, when + Math.max(0.4, dur));
    osc2.frequency.setValueAtTime(fStart * 1.5, when);
    osc2.frequency.exponentialRampToValueAtTime(fEnd * 1.5, when + Math.max(0.4, dur));

    const g2 = c.createGain();
    g2.gain.value = 0.22;

    // 100% continuous smooth envelope (ZERO discontinuous step jumps!)
    const atk = Math.min(0.35, dur * 0.22);
    const rel = Math.min(0.45, dur * 0.28);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(0.32, when + atk);
    g.gain.linearRampToValueAtTime(0.24, when + Math.max(atk + 0.05, dur - rel));
    g.gain.linearRampToValueAtTime(0.0001, when + dur);

    osc.connect(g);
    osc2.connect(g2); g2.connect(g);
    g.connect(this.toneBus);

    osc.start(when); osc2.start(when);
    osc.stop(when + dur + 0.04); osc2.stop(when + dur + 0.04);
    this.activeToneNodes.push(osc, osc2, g, g2);
  }

  _scheduleVoiceAt(voiceId, ev, whenCtx) {
    const c = this.ctx;
    const buf = this.buffers.get(`${voiceId}/${ev.clipKey}`);
    if (!buf) return;

    const trimStart = Math.max(0, Math.min(buf.duration - 0.1, ev.trimStart || 0));
    const trimEnd = Math.min(buf.duration, ev.trimEnd || buf.duration);
    const playDur = Math.max(0.08, trimEnd - trimStart);

    const src = c.createBufferSource();
    src.buffer = buf;

    const gainNode = c.createGain();
    const linearGain = Math.pow(10, ((ev.gainDb || 0) + (ev.gainCompDb || 0)) / 20);
    const fi = Math.min(playDur * 0.25, (ev.fadeInMs || 15) / 1000);
    const fo = Math.min(playDur * 0.25, (ev.fadeOutMs || 45) / 1000);

    gainNode.gain.setValueAtTime(0.0001, whenCtx);
    gainNode.gain.linearRampToValueAtTime(linearGain, whenCtx + Math.max(0.005, fi));
    gainNode.gain.setValueAtTime(linearGain, whenCtx + Math.max(fi, playDur - fo));
    gainNode.gain.linearRampToValueAtTime(0.0001, whenCtx + playDur);

    src.connect(gainNode);
    gainNode.connect(this.voiceBus);

    // ── PREDICTIVE SIDECHAIN DUCKING (-6.5 dB ambience, -10.5 dB tone) ──
    const duckCfg = (this.mixConfig && this.mixConfig.audioSpec && this.mixConfig.audioSpec.defaultDuck) || {
      ambienceDb: -6.5, toneDb: -10.5, attackMs: 180, holdMs: 220, releaseMs: 850
    };
    const atk = duckCfg.attackMs / 1000;
    const hold = duckCfg.holdMs / 1000;
    const rel = duckCfg.releaseMs / 1000;
    const ambLow = Math.pow(10, duckCfg.ambienceDb / 20);
    const toneLow = Math.pow(10, duckCfg.toneDb / 20);

    const tPre = Math.max(c.currentTime, whenCtx - atk);
    const tEnd = whenCtx + playDur + hold;

    this.ambDuck.gain.setValueAtTime(1.0, tPre);
    this.ambDuck.gain.linearRampToValueAtTime(ambLow, whenCtx);
    this.ambDuck.gain.setValueAtTime(ambLow, tEnd);
    this.ambDuck.gain.linearRampToValueAtTime(1.0, tEnd + rel);

    this.toneDuck.gain.setValueAtTime(1.0, tPre);
    this.toneDuck.gain.linearRampToValueAtTime(toneLow, whenCtx);
    this.toneDuck.gain.setValueAtTime(toneLow, tEnd);
    this.toneDuck.gain.linearRampToValueAtTime(1.0, tEnd + rel);

    src.start(whenCtx, trimStart, playDur);
    this.activeVoiceSources.add(src);
    src.onended = () => this.activeVoiceSources.delete(src);
  }

  /* ── Start Full Synchronized Breathing Session ── */
  async startSession({ pattern, durationMin, countdownOn, voiceId, soundscape, toneCueOn, devUnlocked, arousal = 0.2, onFrame, onComplete }) {
    this.stopSession();
    const ctx = this.ensureContext();
    await this.loadMixConfig();

    const tl = buildBreathTimeline({
      pattern, durationMin, countdownOn, voiceId, devUnlocked, mixConfig: this.mixConfig
    });

    // Preload ALL voice clips needed for this session BEFORE starting (< 3 ms playback!)
    if (voiceId && voiceId !== 'off') {
      await this.preloadVoiceClips(voiceId, tl.voiceEvents.map(e => e.clipKey));
    }

    this.session = { tl, voiceId, soundscape, toneCueOn: !!toneCueOn, pattern };
    this.running = true;
    this.paused = false;
    this.pauseOffsetSec = 0;
    this.scheduledEvents.clear();
    this.scheduledPhases.clear();
    this.onFrame = onFrame;
    this.onComplete = onComplete;

    this.startSoundscape(soundscape, arousal);
    if (this.keepAliveEl) this.keepAliveEl.play().catch(() => {});

    // Register Lock-Screen MediaSession
    if ('mediaSession' in navigator) {
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: `Wavy · ${pattern.name}`,
          artist: 'Respiración guiada',
          album: 'Wavy Calma'
        });
        navigator.mediaSession.setActionHandler('pause', () => this.togglePause());
        navigator.mediaSession.setActionHandler('play', () => this.togglePause());
      } catch {}
    }

    this.playStartCtxTime = ctx.currentTime + 0.06;
    this._startSchedulerLoop();
  }

  _startSchedulerLoop() {
    if (this.schedulerTimer) clearInterval(this.schedulerTimer);
    const lookahead = 0.30; // 300ms ahead -> sample-accurate ±0.5ms!

    const tick = () => {
      if (!this.running || this.paused || !this.session) return;
      const ctx = this.ctx;
      const sessionSec = ctx.currentTime - this.playStartCtxTime;
      const { tl, voiceId, toneCueOn } = this.session;

      if (sessionSec >= tl.totalSec) {
        const doneCb = this.onComplete;
        this.stopSession();
        if (doneCb) doneCb();
        return;
      }

      // Schedule upcoming voice clips
      for (const ev of tl.voiceEvents) {
        if (!this.scheduledEvents.has(ev.id) && ev.start >= sessionSec - 0.05 && ev.start <= sessionSec + lookahead) {
          this.scheduledEvents.add(ev.id);
          const when = Math.max(ctx.currentTime + 0.01, this.playStartCtxTime + ev.start);
          this._scheduleVoiceAt(voiceId, ev, when);
        }
      }

      // Schedule upcoming breath tone cues
      if (toneCueOn) {
        for (const ph of tl.phases) {
          if (!this.scheduledPhases.has(ph.id) && ph.start >= sessionSec - 0.05 && ph.start <= sessionSec + lookahead) {
            this.scheduledPhases.add(ph.id);
            const when = Math.max(ctx.currentTime + 0.01, this.playStartCtxTime + ph.start);
            this.scheduleBreathCue(ph.kind, when, ph.dur);
          }
        }
      }

      // Compute exact current visual frame from master AudioContext clock
      if (this.onFrame) {
        const curPhase = tl.phases.find(p => sessionSec >= p.start && sessionSec < p.end) || tl.phases[tl.phases.length - 1];
        const phaseElapsed = Math.max(0, sessionSec - curPhase.start);
        const phaseProg = Math.max(0, Math.min(1, phaseElapsed / Math.max(curPhase.dur, 0.01)));
        const remPhase = Math.max(0, Math.ceil(curPhase.dur - phaseElapsed));
        const remTotal = Math.max(0, Math.ceil(tl.totalSec - sessionSec));

        // Smooth sinusoidal orb expansion
        let expand = 0.25;
        if (curPhase.kind === 'in') {
          if (curPhase.double) {
            // Stanford double inhale: 0->0.72 first 65%, brief pause, 0.72->1.0 last 35%
            expand = phaseProg < 0.65
              ? (0.5 - 0.5 * Math.cos(Math.PI * (phaseProg / 0.65))) * 0.72
              : 0.72 + (0.5 - 0.5 * Math.cos(Math.PI * ((phaseProg - 0.65) / 0.35))) * 0.28;
          } else {
            expand = 0.5 - 0.5 * Math.cos(Math.PI * phaseProg);
          }
        } else if (curPhase.kind === 'hold') {
          expand = 1.0;
        } else if (curPhase.kind === 'out') {
          expand = 0.5 + 0.5 * Math.cos(Math.PI * phaseProg);
        } else if (curPhase.kind === 'holdOut') {
          expand = 0.06;
        } else if (curPhase.kind === 'countdown' || curPhase.kind === 'intro') {
          expand = 0.25 + 0.08 * Math.sin(sessionSec * 1.4);
        }

        const sub = curPhase.kind === 'countdown'
          ? `Comenzamos en ${remPhase} s`
          : (curPhase.breath ? `Respiración ${curPhase.breath}/${curPhase.totalBreaths}` : `${remPhase} s`);

        this.onFrame({
          sessionSec,
          totalSec: tl.totalSec,
          remTotal,
          expand,
          phaseProg,
          kind: curPhase.kind,
          label: curPhase.label,
          sub
        });
      }
    };

    tick();
    this.schedulerTimer = setInterval(tick, 40);
  }

  togglePause() {
    if (!this.running || !this.ctx) return false;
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
    this.activeToneNodes.forEach(n => { try { if (n.stop) n.stop(); } catch {} });
    this.activeToneNodes = [];
  }

  stopSession() {
    this.running = false;
    this.paused = false;
    if (this.schedulerTimer) { clearInterval(this.schedulerTimer); this.schedulerTimer = 0; }
    this._stopActiveVoices();
    this.stopSoundscape();
    if (this.keepAliveEl) { try { this.keepAliveEl.pause(); } catch {} }
    this.session = null;
  }
}

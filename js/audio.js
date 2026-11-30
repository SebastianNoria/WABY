/* ============================================================================
   WAVY V3.00NM · Studio Web Audio Engine · Private Relaxation Tutor Edition
   - 60 real mastered MP3 clips per voice (240 voice MP3s + 16 lecturas = 256!)
   - Private Yoga/Relaxation Tutor Intro: Welcome + Benefit + Duration + Bells Cue
   - 3 Harmonic Starting Bells (F1 cadence in warm A-major celesta/bowl DNA)
   - Dominant, lush Inhale (A-major) / Exhale (G-major) triad ABOVE rain/waves
   - Zero-latency (< 3ms) pre-decoded AudioBuffers + DAW studio.html live sync
   - Tactile hold-to-inhale mode + Wim Hof Early-Tap Recovery Escape
   ============================================================================ */

export const AUDIO_VER = '43';

export const DEV_SEBAS_CLIPS = new Set([
  'countdown_10s', 'impulse_start', 'sleep_start', 'wh_r1', 'wh_40', 'wh_last10',
  'welcome_calm', 'welcome_impulse', 'welcome_sleep', 'welcome_wimhof',
  'calm_early', 'calm_mid', 'calm_late', 'session_done',
  'impulse_peak', 'impulse_done', 'sleep_mid', 'wh_final_done'
]);

const FEMALE_ONLY_CLIPS = new Set([
  'welcome_coherent', 'coherent_mid', 'welcome_bhramari', 'bhramari_mid', 'bhramari_done',
  'dev_welcome_calm', 'dev_welcome_impulse', 'dev_welcome_sleep', 'dev_welcome_wimhof',
  'dev_calm_early', 'dev_calm_mid', 'dev_calm_late', 'dev_session_done',
  'dev_impulse_peak', 'dev_impulse_done', 'dev_sleep_mid', 'dev_wh_final_done'
]);

const MALE_FALLBACK_MAP = {
  welcome_coherent: 'welcome_calm',
  coherent_mid: 'calm_mid',
  welcome_bhramari: 'welcome_sleep',
  bhramari_mid: 'sleep_mid',
  bhramari_done: 'sleep_done'
};

export function resolveClipKey(baseKey, devUnlocked = false, voiceId = 'dany') {
  const clean = String(baseKey || '').replace(/^dev_/, '');
  const isFemale = (voiceId === 'dany' || voiceId === 'marcela');
  if (devUnlocked && DEV_SEBAS_CLIPS.has(clean)) {
    const devKey = `dev_${clean}`;
    if (isFemale || !FEMALE_ONLY_CLIPS.has(devKey)) return devKey;
  }
  if (!isFemale && MALE_FALLBACK_MAP[clean]) {
    return MALE_FALLBACK_MAP[clean];
  }
  return clean;
}

/* Complete 60 real MP3 clips per voice folder (54 standard + 6 dev_*) */
export const VOICE_SCRIPTS = {
  f: {
    voz_on: 'Aquí estoy contigo. Respira tranquilo, a tu ritmo.',
    countdown_10s: 'Deja el teléfono a un lado y descansa el cuerpo. Este momento es solo para cuidarte. En tres. Dos. Uno.',
    welcome_calm: 'Bienvenido a tu espacio. Haremos respiración Calma cuatro-seis para activar tu sistema de descanso y serenar el pulso.',
    welcome_coherent: 'Bienvenido a tu espacio. Haremos respiración cinco punto cinco para equilibrar tu corazón, serenar el sistema nervioso y cuidar tu cuerpo desde adentro.',
    coherent_mid: 'Siente la armonía pareja entre tu inhalación y tu exhalación. Todo tu cuerpo está entrando en calma profunda.',
    welcome_bhramari: 'Bienvenido a tu descanso. Haremos cuatro-siete con zumbido suave: inhala por la nariz y exhala emitiendo un murmullo tranquilo a boca cerrada para apagar los pensamientos.',
    bhramari_mid: 'Deja que esa vibración suave abrace tu garganta y tu pecho. Aquí el ruido de la mente se disuelve.',
    bhramari_done: 'Quédate en silencio un instante sintiendo el eco de esa paz en tu cuerpo.',
    dev_welcome_calm: 'Hola, Sebas. Qué alegría encontrarnos aquí. Este espacio es solo para abrazarte y cuidar tu corazón. Respira conmigo sin ninguna exigencia.',
    dev_welcome_impulse: 'Ven aquí, Sebas, no te pelees contigo. Eres profundamente amado y valioso, incluso en los momentos difíciles. Vamos a cruzar esta ola juntos.',
    dev_welcome_sleep: 'Descansa por fin, mi querido Sebas. Hoy lo diste todo y estoy tan orgullosa de ti. Suelta el día en mis manos y déjate querer.',
    dev_welcome_wimhof: 'Vamos juntos, Sebas. Creo en ti con toda mi alma y admiro la fuerza tan grande que llevas dentro. Tres rondas profundas para encender tu luz.',
    dev_calm_early: 'Te veo respirar, Sebas, y me llena el pecho de ternura. No tienes que demostrarle nada a nadie; así como eres ya mereces todo el amor del mundo.',
    dev_calm_mid: 'Quédate aquí conmigo, Sebas. Eres visto, eres profundamente querido y nunca caminas solo. Siente cómo mi fe en ti te sostiene.',
    dev_calm_late: 'Lo estás haciendo hermoso, Sebas. Cada respiración que te regalas honra la vida tan valiosa que estás construyendo. Confío plenamente en ti.',
    dev_session_done: 'Gracias por regalarte este momento, Sebas. Te abrazo fuerte en el pecho; sal al día sabiendo que eres inmensamente amado.',
    dev_impulse_peak: 'Sostén un poquito más conmigo, Sebas. La ola ya está bajando. Eres mucho más grande que este impulso y estoy aquí abrazándote hasta que pase.',
    dev_impulse_done: 'Lo lograste, Sebas. Elegiste cuidarte y respetarte cuando más costaba. Estoy tan, pero tan orgullosa de ti.',
    dev_sleep_mid: 'Ya hiciste suficiente por hoy, Sebas. Suelta la frente, el pecho y cualquier miedo. Eres muy amado y estás completamente a salvo.',
    dev_wh_final_done: 'Tres rondas completas, Sebas. Qué orgullo siento por el hombre que eres y en quien te conviertes cada día. Descansa en esta paz.',
    welcome_impulse: 'Bienvenido a este refugio. Haremos Freno cuatro-dos-ocho para atravesar este impulso sin lastimarte y recuperar tu paz.',
    welcome_sigh: 'Bienvenido a tu espacio. Haremos el Suspiro fisiológico para soltar la presión del pecho y aliviar la tensión en minutos.',
    welcome_box: 'Bienvenido a tu espacio. Haremos Respiración cuadrada de cuatro tiempos iguales para aclarar tu mente y ordenar tu enfoque.',
    welcome_sleep: 'Bienvenido a tu descanso. Haremos respiración cuatro-siete-ocho para soltar el día y preparar tu cuerpo para dormir profundo.',
    welcome_wake: 'Buenos días, bienvenido a tu espacio. Haremos dos rondas de Amanecer para oxigenar tu cuerpo y despertar tu energía con luz.',
    welcome_wimhof: 'Bienvenido a tu práctica. Haremos tres rondas de respiración profunda y retención en silencio para entrenar tu calma interior.',
    dur_2: 'Practicaremos durante dos minutos.',
    dur_5: 'Practicaremos durante cinco minutos.',
    dur_10: 'Practicaremos durante diez minutos.',
    dur_15: 'Practicaremos durante quince minutos.',
    dur_20: 'Practicaremos durante veinte minutos.',
    bells_intro: 'Acomoda tu cuerpo. Al terminar las tres campanas, sigue suavemente el sonido de la respiración.',
    calm_start: 'Suelta los hombros y descansa el pecho. Aquí estás a salvo; sigue el sonido.',
    calm_mid: 'Si tu mente se fue a otro lado, tráela suave de regreso al aire. Estás aquí.',
    session_done: 'Lo hiciste muy bien. Lleva esta calma contigo el resto del día.',
    impulse_start: 'Detente un momento. No necesitas huir ni castigarte. Mereces vivir en paz; sigue el ritmo largo de la exhalación.',
    impulse_peak: 'La ola ya está pasando por debajo de ti. Quédate un poco más en la exhalación.',
    impulse_done: 'Elegiste cuidarte cuando más costaba. Estoy orgullosa de ti.',
    sigh_start: 'Toma dos inhalaciones cortas por la nariz y suelta un suspiro largo por la boca.',
    sigh_mid: 'Siente cómo se afloja el pecho con cada suspiro largo.',
    box_start: 'Cuatro tiempos iguales para ordenar tu mente: inhala, sostén, exhala y descansa.',
    box_mid: 'En cada pausa tu mente se aclara. Sigue el ritmo con suavidad.',
    sleep_start: 'Ya hiciste bastante por hoy. Estás a salvo. Cierra los ojos y déjate llevar por la calma.',
    sleep_mid: 'Afloja la frente, los párpados y el peso de tus manos. Déjate sostener.',
    sleep_done: 'Descansa profundo. Buenas noches.',
    wake_start: 'Buenos días. Enciende tu cuerpo con veinticinco respiraciones firmes al ritmo del sonido.',
    wake_last3: 'Últimas tres respiraciones, bien vivas.',
    wake_r2: 'Segunda ronda. Siente cómo regresa tu luz y tu energía.',
    wake_hold: 'Inhala profundo y sostén diez segundos. Qué hermoso día tienes por delante.',
    wake_done: 'Suelta suave. Confío en ti; hoy va a ser un gran día.',
    wh_r1: 'Ronda uno. Treinta respiraciones profundas al ritmo del sonido. Voy contigo.',
    wh_r2: 'Ronda dos. Más hondo, con confianza. Sigue el ritmo.',
    wh_r3: 'Última ronda. Cree en toda la fuerza que llevas dentro.',
    wh_b15: 'Mitad de ronda. Sigue conmigo.',
    wh_b28: 'Tres más, bien profundas.',
    wh_hold_start: 'Suelta todo el aire. Y quédate en silencio. Aquí te acompaño.',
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
    wh_5s: 'Cinco segundos más. Muy bien.',
    wh_rec_in: 'Inhala profundo ahora. Llena el pecho y sostén quince segundos.',
    wh_rec_out: 'Suelta suave. Descansa en paz.',
    wh_final_done: 'Terminaste las tres rondas. Quédate un momento sintiendo toda esa paz viva en ti.',
    dev_countdown_10s: 'Aquí estoy contigo, Sebas. Deja el teléfono a un lado y descansa el cuerpo. En tres. Dos. Uno.',
    dev_impulse_start: 'Mírame un segundo, Sebas. No estás roto ni estás solo. Te abrazo desde aquí; mereces vivir en paz.',
    dev_sleep_start: 'Ya hiciste bastante por hoy, Sebas. Eres profundamente querido y estás a salvo.',
    dev_wh_r1: 'Creo en ti con todo el corazón, Sebas. Ronda uno. Respira hondo, vamos juntos.',
    dev_wh_40: 'Qué bonito es verte elegirte a ti mismo, Sebas. Estoy muy orgullosa de ti.',
    dev_wh_last10: 'Diez segundos más, Sebas. Qué orgullo verte sostener así, ya casi llegas.'
  },
  m: {
    voz_on: 'Estoy aquí contigo. Respira a tu ritmo.',
    countdown_10s: 'Deja el teléfono a un lado y acomoda tu cuerpo. Se acerca el momento de tu recarga de energía. En tres. Dos. Uno.',
    welcome_calm: 'Bienvenido a tu espacio. Vamos con Calma cuatro-seis: alargar la exhalación frena el estrés y estabiliza tu pulso.',
    welcome_impulse: 'Bienvenido. Vamos con Freno cuatro-dos-ocho para cortar el impulso agudo, bajar revoluciones y recuperar el mando.',
    welcome_sigh: 'Bienvenido. Haremos Suspiro fisiológico: doble inhalación nasal y exhalación larga para descargar tensión al instante.',
    welcome_box: 'Bienvenido. Vamos con Respiración cuadrada en cuatro tiempos iguales para despejar la mente y recuperar foco firme.',
    welcome_sleep: 'Bienvenido a tu descanso. Haremos cuatro-siete-ocho para bajar el ritmo nervioso y entrar en sueño profundo.',
    welcome_wake: 'Buenos días, bienvenido. Haremos dos rondas de Amanecer para activar tu circulación y despejar la mente para el día.',
    welcome_wimhof: 'Bienvenido. Haremos tres rondas guiadas de respiración profunda y retención para fortalecer tu templanza y claridad.',
    dur_2: 'Practicaremos durante dos minutos.',
    dur_5: 'Practicaremos durante cinco minutos.',
    dur_10: 'Practicaremos durante diez minutos.',
    dur_15: 'Practicaremos durante quince minutos.',
    dur_20: 'Practicaremos durante veinte minutos.',
    bells_intro: 'Acomoda tu postura. En cuanto terminen las tres campanas, sigue el sonido de la respiración.',
    calm_start: 'Suelta los hombros. Sigue el ritmo del sonido, sin prisa.',
    calm_mid: 'Si un pensamiento te distrajo, déjalo pasar y vuelve al ritmo. Sin prisa.',
    session_done: 'Buen trabajo. Lleva esta claridad contigo al resto de tu día.',
    impulse_start: 'Detente aquí. El impulso pasa, tú permaneces. Sigue el ritmo largo de la exhalación.',
    impulse_peak: 'El pico del impulso ya empezó a bajar. Sostén firme un par de exhalaciones más.',
    impulse_done: 'No cediste cuando era más fácil hacerlo. Recuerda de lo que eres capaz.',
    sigh_start: 'Dos inhalaciones rápidas por la nariz, llenando el pecho, y una exhalación larga y libre.',
    sigh_mid: 'Deja que los hombros caigan en cada exhalación. El sistema ya está bajando el ritmo.',
    box_start: 'Cuatro tiempos exactos. Inhala, sostén, exhala y pausa en calma. Ordena tu enfoque.',
    box_mid: 'Observa la quietud en cada pausa. Ahí es donde recuperas el mando.',
    sleep_start: 'Suelta tu cuerpo sobre la almohada. Ya no hay nada que resolver hoy. Solo sigue el sonido de la respiración.',
    sleep_mid: 'Suelta el peso de la cabeza y los hombros sobre la cama. No queda nada pendiente.',
    sleep_done: 'Descansa tranquilo. Buenas noches.',
    wake_start: 'Enciende el cuerpo. Veinticinco respiraciones firmes al ritmo del sonido.',
    wake_last3: 'Tres más, firmes y arriba.',
    wake_r2: 'Segunda ronda. Despierta cada célula.',
    wake_hold: 'Inhala al máximo y sostén diez segundos. Siente cómo despierta tu mente.',
    wake_done: 'Suelta. Mente despierta, el día es tuyo.',
    wh_r1: 'Ronda uno. Treinta respiraciones profundas al ritmo del sonido. Vamos juntos.',
    wh_r2: 'Ronda dos. Más hondo, más firme. Sigue el ritmo.',
    wh_r3: 'Última ronda. Entrega todo lo que traes dentro.',
    wh_b15: 'Quince. Mantén el pulso firme.',
    wh_b28: 'Tres más, bien profundas.',
    wh_hold_start: 'Suelta todo el aire. Y sostén en vacío. Yo estoy aquí contigo.',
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
    wh_5s: 'Cinco segundos más. Firme.',
    wh_rec_in: 'Inhala profundo ahora. Llena el pecho y sostén quince segundos.',
    wh_rec_out: 'Suelta suave. Descansa.',
    wh_final_done: 'Tres rondas completas. Quédate un segundo en silencio sintiendo esa claridad.',
    dev_countdown_10s: 'Sebas. Deja el teléfono a un lado y acomoda tu cuerpo. En tres. Dos. Uno.',
    dev_impulse_start: 'Detente aquí, Sebas. El impulso pasa, tú permaneces. Respira conmigo, hoy no caes.',
    dev_sleep_start: 'Descansa, Sebas. Suelta tu cuerpo sobre la almohada. Ya no hay nada que resolver hoy.',
    dev_wh_r1: 'Vamos, Sebas. Ronda uno. Treinta respiraciones profundas al ritmo del sonido.',
    dev_wh_40: 'Aquí se entrena el freno que te protege, Sebas. Quédate firme.',
    dev_wh_last10: 'Diez segundos para volver a la luz, Sebas. Sostén con honor, ya casi llegas.'
  }
};

function getWelcomeClipForPattern(pattern, impulse) {
  if (impulse || pattern.id === '4-2-8') return 'welcome_impulse';
  if (pattern.id === '5.5-5.5') return 'welcome_coherent';
  if (pattern.id === 'bhramari') return 'welcome_bhramari';
  if (pattern.id === 'sigh') return 'welcome_sigh';
  if (pattern.id === '4-4-4-4') return 'welcome_box';
  if (pattern.id === '4-7-8') return 'welcome_sleep';
  if (pattern.kind === 'wake') return 'welcome_wake';
  if (pattern.kind === 'wimhof') return 'welcome_wimhof';
  return 'welcome_calm';
}

function getDurClipKey(minutes) {
  const allowed = [2, 5, 10, 15, 20];
  let best = allowed[0];
  for (const m of allowed) {
    if (Math.abs(m - minutes) < Math.abs(best - minutes)) best = m;
  }
  return `dur_${best}`;
}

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
  const useIntro = (typeof countdown === 'boolean') ? countdown : !!countdownOn;
  const phases = [];
  const voiceEvents = [];
  let t = 0;

  // Use max duration across all 4 voices so 0 collisions happen regardless of which voice is active!
  const getSafeDur = (baseKey) => {
    const clipKey = resolveClipKey(baseKey, devUnlocked, voiceId);
    let maxD = 0;
    if (mixConfig && mixConfig.clips) {
      for (const v of ['dany', 'marcela', 'adriel', 'juanpa']) {
        const vk = resolveClipKey(baseKey, devUnlocked, v);
        const m = mixConfig.clips[v] && (mixConfig.clips[v][vk] || mixConfig.clips[v][clipKey] || mixConfig.clips[v][baseKey]);
        if (m && m.activeDur > maxD) maxD = m.activeDur;
      }
    }
    return maxD || 4.8;
  };

  const getClipMeta = (baseKey) => {
    const clipKey = resolveClipKey(baseKey, devUnlocked, voiceId);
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
    return meta;
  };

  const addPhase = (kind, dur, label, extra = {}) => {
    phases.push({ kind, start: t, end: t + dur, dur, label, ...extra });
    t += dur;
  };

  // 1. PRIVATE RELAXATION TUTOR WELCOME + DURATION + BELLS INSTRUCTION + 3 HARMONIC BELLS!
  if (useIntro) {
    const wKey = getWelcomeClipForPattern(pattern, impulse);
    const introStart = t;
    let cursor = t + 0.2;

    pushVoice(wKey, cursor);
    cursor += getSafeDur(wKey) + 0.55;

    // Timed patterns announce exact duration ("Practicaremos durante X minutos")
    if (pattern.kind !== 'wake' && pattern.kind !== 'wimhof') {
      const dKey = getDurClipKey(durM);
      pushVoice(dKey, cursor);
      cursor += getSafeDur(dKey) + 0.50;
    }

    pushVoice('bells_intro', cursor);
    cursor += getSafeDur('bells_intro') + 0.55;

    addPhase('countdown', +(cursor - introStart).toFixed(2), 'Bienvenida');
  }

  // Always launch with the 3 Harmonic F1-Style Starting Bells (3.25 s)
  addPhase('bells', 3.25, 'Tres campanas', { isBells: true });

  // 2. MAIN BREATHING PRACTICE
  if (pattern.kind === 'wimhof') {
    const holds = [45, 60, 75];
    for (let r = 0; r < 3; r++) {
      const rKey = r === 0 ? 'wh_r1' : (r === 1 ? 'wh_r2' : 'wh_r3');
      pushVoice(rKey, t + 0.1);
      addPhase('intro', +(Math.max(5.5, getSafeDur(rKey) + 0.5)).toFixed(1), `Ronda ${r + 1}/3`);

      for (let b = 1; b <= 30; b++) {
        if (b === 15) pushVoice('wh_b15', t + 0.05);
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

      const recInDur = +(Math.max(5.4, getSafeDur('wh_rec_in') + 0.3)).toFixed(1);
      pushVoice('wh_rec_in', t + 0.08);
      addPhase('in', recInDur, 'Inhala profundo');
      addPhase('hold', 15, 'Sostén 15 s');

      const outKey = r === 2 ? 'wh_final_done' : 'wh_rec_out';
      const recOutDur = +(Math.max(5.4, getSafeDur(outKey) + 0.5)).toFixed(1);
      pushVoice(outKey, t + 0.1);
      addPhase('out', recOutDur, r === 2 ? 'Cierre en paz' : 'Exhala suave');
    }
  } else if (pattern.kind === 'wake') {
    for (let r = 0; r < 2; r++) {
      const wkKey = r === 0 ? 'wake_start' : 'wake_r2';
      pushVoice(wkKey, t + 0.1);
      addPhase('intro', +(Math.max(5.2, getSafeDur(wkKey) + 0.5)).toFixed(1), `Ronda ${r + 1}/2`);
      for (let b = 1; b <= 25; b++) {
        if (b === 22) pushVoice('wake_last3', t + 0.05);
        addPhase('in', 1.35, 'Inhala vivo', { breath: b, totalBreaths: 25 });
        addPhase('out', 1.25, 'Suelta', { breath: b, totalBreaths: 25 });
      }
      pushVoice('wake_hold', t + 0.1);
      addPhase('hold', 10, 'Sostén 10 s');
    }
    pushVoice('wake_done', t + 0.1);
    addPhase('out', +(Math.max(5.5, getSafeDur('wake_done') + 0.5)).toFixed(1), 'Buen día');
  } else {
    // Standard, Coherent 5.5, Bhramari 4·7 & Stanford Sigh patterns
    const pracStart = t;
    const pracDurSec = durM * 60;
    const targetEnd = pracStart + pracDurSec;
    const isFemaleDev = devUnlocked && (voiceId === 'dany' || voiceId === 'marcela');

    if (!useIntro) {
      const openKey = impulse || pattern.id === '4-2-8' ? 'impulse_start'
        : (pattern.id === 'sigh' ? 'sigh_start'
          : (pattern.id === '4-4-4-4' ? 'box_start'
            : (pattern.id === '4-7-8' || pattern.id === 'bhramari' ? 'sleep_start' : 'calm_start')));
      pushVoice(openKey, t + 0.25);
    } else if (pattern.id === 'sigh') {
      pushVoice('sigh_start', t + 0.2);
    } else if (pattern.id === '4-4-4-4') {
      pushVoice('box_start', t + 0.2);
    }

    const midKey = impulse || pattern.id === '4-2-8' ? 'impulse_peak'
      : (pattern.id === '5.5-5.5' ? 'coherent_mid'
        : (pattern.id === 'bhramari' ? 'bhramari_mid'
          : (pattern.id === 'sigh' ? 'sigh_mid'
            : (pattern.id === '4-4-4-4' ? 'box_mid'
              : (pattern.id === '4-7-8' ? 'sleep_mid' : 'calm_mid')))));

    const earlyAt = pracStart + Math.min(34, pracDurSec * 0.26);
    const midAt = (impulse || pattern.id === '4-2-8')
      ? Math.min(pracStart + 45, pracStart + pracDurSec * 0.45)
      : pracStart + pracDurSec * 0.52;
    const lateAt = pracStart + pracDurSec * 0.78;
    let earlyPlaced = false, midPlaced = false, latePlaced = false;

    while (t < targetEnd - 1) {
      // Loving Dev Mode for Sebas: warm presence every ~30-35s so zero cold silences!
      if (isFemaleDev && !earlyPlaced && t >= earlyAt && pattern.id !== '4-7-8') {
        earlyPlaced = true;
        pushVoice('calm_early', t + 0.15);
      }
      if (!midPlaced && t >= midAt) {
        midPlaced = true;
        pushVoice(midKey, t + 0.15);
      }
      if (isFemaleDev && !latePlaced && t >= lateAt && pattern.id !== '4-7-8') {
        latePlaced = true;
        pushVoice('calm_late', t + 0.15);
      }

      addPhase('in', pattern.inh, pattern.kind === 'sigh' ? 'Doble inhala' : 'Inhala', { double: pattern.kind === 'sigh' });
      if (pattern.hold > 0) addPhase('hold', pattern.hold, 'Sostén');
      addPhase('out', pattern.exh, pattern.kind === 'bhramari' ? 'Zumbido «mmm»' : 'Exhala', { isBhramari: pattern.kind === 'bhramari' });
      if (pattern.holdOut > 0) addPhase('holdOut', pattern.holdOut, 'Pausa');
    }

    const endKey = impulse || pattern.id === '4-2-8' ? 'impulse_done'
      : (pattern.id === 'bhramari' ? 'bhramari_done'
        : (pattern.id === '4-7-8' ? 'sleep_done' : 'session_done'));
    pushVoice(endKey, t + 0.15);
    addPhase('out', +(Math.max(5.5, getSafeDur(endKey) + 0.6)).toFixed(1), pattern.id === '4-7-8' ? 'Buenas noches' : 'Cierre en calma');
  }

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
    this.masterGain.gain.value = 0.96;
    this.masterGain.connect(ctx.destination);

    // Background Ambience Bus (Rain/Waves — gentle bed so breathing guide clearly dominates!)
    this.ambBus = ctx.createGain();
    this.ambBus.gain.value = 0.14;
    this.ambBus.connect(this.masterGain);

    // Dominant Harmonic Breath Guide Bus (Inhale/Exhale — loud, rich, warm & crystal clear!)
    this.cueFilter = ctx.createBiquadFilter();
    this.cueFilter.type = 'lowpass';
    this.cueFilter.frequency.value = 1650;
    this.cueBus = ctx.createGain();
    this.cueBus.gain.value = 0.82;
    this.cueBus.connect(this.cueFilter);
    this.cueFilter.connect(this.masterGain);

    // Dedicated Harmonic Starting Bells Bus (Never ducked!)
    this.bellBus = ctx.createGain();
    this.bellBus.gain.value = 0.76;
    this.bellBus.connect(this.masterGain);

    // Studio Voice Bus: HPF 75Hz -> Warmth 210Hz -> Presence 3.4kHz -> 2.5:1 Soft Comp -> 7% Early Room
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
    const resolved = clipKey.startsWith('dev_') ? clipKey : resolveClipKey(clipKey, devUnlocked, voiceId);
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
        g.gain.value = 0.08;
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
    filter.frequency.value = kind === 'rain' ? 1050 : (kind === 'river' ? 580 : 320);
    filter.Q.value = kind === 'rain' ? 0.6 : 0.8;

    const envGain = ctx.createGain();
    envGain.gain.value = kind === 'waves' ? 0.22 : 0.26;

    if (kind === 'waves') {
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.11;
      lfoGain.gain.value = 0.12;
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

  /* ── 3 HARMONIC STARTING BELLS (F1 launch cadence in A-major celesta/bowl DNA!) ── */
  scheduleStartBells(when) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const strikes = [
      { offset: 0.05, freqs: [329.63, 659.26], gains: [0.22, 0.055], decay: 0.95 },                      // Campana 1: E4
      { offset: 1.10, freqs: [369.99, 739.98], gains: [0.23, 0.06],  decay: 0.95 },                      // Campana 2: F#4
      { offset: 2.15, freqs: [220.00, 329.63, 440.00, 880.00], gains: [0.16, 0.14, 0.25, 0.06], decay: 1.85 } // Campana 3: A-major bloom!
    ];
    strikes.forEach(st => {
      const t0 = when + st.offset;
      st.freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t0);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(st.gains[idx], t0 + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + st.decay);
        osc.connect(g);
        g.connect(this.bellBus);
        osc.start(t0);
        osc.stop(t0 + st.decay + 0.05);
        this.activeToneNodes.push(osc);
      });
    });
  }

  /* ── DOMINANT ORGANIC INHALE / EXHALE HARMONIC GUIDE ── */
  scheduleBreathCue(kind, when, dur) {
    if (!this.ctx) return;
    if (kind === 'bells') {
      this.scheduleStartBells(when);
      return;
    }
    if (dur < 0.25 || (kind !== 'in' && kind !== 'out')) return;
    const ctx = this.ctx;
    const d = Math.min(dur, 8);
    // Warm sub-octave foundation + beloved A-major (inhale) / G-major (exhale) triad
    const freqs = kind === 'in'
      ? [110, 220, 277.18, 329.63]
      : [98, 196, 246.94, 293.66];
    const gains = [0.095, 0.145, 0.115, 0.095];

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, when);
      osc.frequency.linearRampToValueAtTime(kind === 'in' ? f * 1.03 : f * 0.97, when + d * 0.92);
      const peak = gains[idx];
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(peak, when + Math.min(0.42, d * 0.26));
      g.gain.linearRampToValueAtTime(peak * 0.85, when + d * 0.72);
      g.gain.linearRampToValueAtTime(0.0001, when + d - 0.03);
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

    // Predictive sidechain ducking while tutor speaks, then breathing guide blooms back to 0.82!
    const pre = Math.max(ctx.currentTime, when - 0.18);
    this.ambBus.gain.cancelScheduledValues(pre);
    this.ambBus.gain.setValueAtTime(this.ambBus.gain.value, pre);
    this.ambBus.gain.linearRampToValueAtTime(0.06, when + 0.05);
    this.ambBus.gain.setValueAtTime(0.06, when + playDur + 0.22);
    this.ambBus.gain.linearRampToValueAtTime(0.14, when + playDur + 0.95);

    this.cueBus.gain.cancelScheduledValues(pre);
    this.cueBus.gain.setValueAtTime(this.cueBus.gain.value, pre);
    this.cueBus.gain.linearRampToValueAtTime(0.30, when + 0.05);
    this.cueBus.gain.setValueAtTime(0.30, when + playDur + 0.22);
    this.cueBus.gain.linearRampToValueAtTime(0.82, when + playDur + 0.95);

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
    this.scheduleStartBells(this.ctx.currentTime + 0.08);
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
        let label = cur.label;
        let sub = cur.isWimHofHold
          ? `${remPhase} s · Toca el mar si necesitas inhalar`
          : (cur.breath ? `Respiración ${cur.breath}/${cur.totalBreaths}` : `${remPhase} s`);

        if (cur.kind === 'bells') {
          const bellNum = elapsed < 1.08 ? 1 : (elapsed < 2.12 ? 2 : 3);
          expand = 0.25 + bellNum * 0.18;
          label = `Campana ${bellNum}`;
          sub = bellNum === 3 ? 'Iniciamos ahora' : 'Escucha el pulso';
        } else if (cur.kind === 'in') {
          expand = cur.double
            ? (phaseProg < 0.65 ? (0.5 - 0.5 * Math.cos(Math.PI * (phaseProg / 0.65))) * 0.72 : 0.72 + (0.5 - 0.5 * Math.cos(Math.PI * ((phaseProg - 0.65) / 0.35))) * 0.28)
            : (0.5 - 0.5 * Math.cos(Math.PI * phaseProg));
        } else if (cur.kind === 'hold') expand = 1.0;
        else if (cur.kind === 'out') expand = 0.5 + 0.5 * Math.cos(Math.PI * phaseProg);
        else if (cur.kind === 'holdOut') expand = 0.08;

        this.onFrame({
          sessionSec,
          totalSec: tl.totalSec,
          remTotal: Math.max(0, Math.ceil(tl.totalSec - sessionSec)),
          expand,
          phaseProg,
          kind: cur.kind,
          label,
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

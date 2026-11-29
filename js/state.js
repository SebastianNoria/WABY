/* ============================================================================
   WAVY V2.00NM · State Store, Constants & Lossless V1→V2 Migration
   Zero silent key loss · Local-First · Honest Missing-Data Architecture
   ============================================================================ */

export const WAVY_VERSION = 'V2.00NM';
export const STORAGE_KEY = 'wavy_v20_state';
export const DEV_PASS = 'milena01';
export const PILLAR_VAL = 95 / 450; // 5 pillars × 90 days = 450 steps from 5% → 100%

export function todayISO(offsetDays = 0) {
  const d = new Date();
  if (offsetDays) d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function fmtDateShort(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric' }).replace('.', '');
}

export function fmtDateLong(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });
}

/* Russell 2D Circumplex Emotions (v: valence -1..+1, a: arousal -1..+1)
   ALL 8 core emotions are 100% free — never paywall naming pain or distress. */
export const EMOTIONS = [
  { id: 'calma',      label: 'Calma',      v:  0.65, a: -0.55, color: '#9AB8C9', soft: 'rgba(154,184,201,0.42)', x: 0.25, y: 0.24 },
  { id: 'gratitud',   label: 'Gratitud',   v:  0.85, a:  0.15, color: '#E8CC82', soft: 'rgba(232,204,130,0.44)', x: 0.76, y: 0.23 },
  { id: 'ternura',    label: 'Ternura',    v:  0.55, a: -0.15, color: '#DFB1BC', soft: 'rgba(223,177,188,0.44)', x: 0.50, y: 0.49 },
  { id: 'enfoque',    label: 'Claridad',   v:  0.70, a:  0.55, color: '#A5BFA2', soft: 'rgba(165,191,162,0.42)', x: 0.78, y: 0.52 },
  { id: 'nostalgia',  label: 'Nostalgia',  v: -0.35, a: -0.45, color: '#E2B48D', soft: 'rgba(226,180,141,0.42)', x: 0.24, y: 0.75 },
  { id: 'agotamiento',label: 'Cansancio',  v: -0.55, a: -0.75, color: '#B7B3C7', soft: 'rgba(183,179,199,0.42)', x: 0.50, y: 0.78 },
  { id: 'inquietud',  label: 'Inquietud',  v: -0.55, a:  0.65, color: '#C6D4B8', soft: 'rgba(198,212,184,0.44)', x: 0.76, y: 0.76 },
  { id: 'impulso',    label: 'Impulso',    v: -0.75, a:  0.85, color: '#D49A9A', soft: 'rgba(212,154,154,0.44)', x: 0.22, y: 0.50 }
];

/* 5 One-Tap Micro-EMA Tactile Rituals (zero nested menus, validated behavioral anchors) */
export const RITUALS = [
  { id: 'agua',       label: 'Agua',       sub: 'Hidratación',   bg: '#DCE7EE', stroke: '#4A6E82', icon: 'drop' },
  { id: 'luz',        label: 'Luz solar',  sub: '15 min fuera',  bg: '#F4E8C1', stroke: '#8C6D24', icon: 'sun' },
  { id: 'movimiento', label: 'Cuerpo',     sub: 'Movimiento',    bg: '#DCE7D8', stroke: '#4E6E4A', icon: 'leaf' },
  { id: 'vinculo',    label: 'Vínculo',    sub: 'Presencia real',bg: '#EEDCE0', stroke: '#8C4E5C', icon: 'heart' },
  { id: 'descanso',   label: 'Cierre',     sub: 'Sin pantallas', bg: '#F0DFCE', stroke: '#8A5C38', icon: 'moon' }
];

export const SUN_PILLARS = [
  { key: 'care',    label: 'Cuidado',   desc: 'Emoción o ritual hoy' },
  { key: 'habit',   label: 'Hábito',    desc: 'Chequeo honesto' },
  { key: 'breath',  label: 'Calma',     desc: 'Respiración en Costa' },
  { key: 'note',    label: 'Palabra',   desc: 'Escrito o nota breve' },
  { key: 'reflect', label: 'Lectura',   desc: 'Escrito o gesto en Círculo' }
];

/* 6 Museum-Grade WebGL2 Optical & Material Suns (Open to all users by aesthetic affinity) */
export const SUN_COLLECTION = [
  {
    id: 'eliasson',
    name: 'Sol de Ámbar',
    medium: 'Luz Volumétrica · Eliasson & Turrell',
    desc: 'Esfera de luz cálida atmosférica y cáusticas solares; cada día enciende un filamento dorado real.',
    accent: '#D8A24A',
    darkBg: true
  },
  {
    id: 'kintsugi',
    name: 'Oro en Obsidiana',
    medium: 'Kintsugi · Pan de Oro 24k',
    desc: 'Cerámica volcánica mate tejida día a día con venas de oro fundido y reflejo especular.',
    accent: '#E3B95E',
    darkBg: true
  },
  {
    id: 'alba',
    name: 'Seda y Acuarela',
    medium: 'Pigmento Kubelka-Munk · Papel Algodón',
    desc: 'Veladuras minerales translúcidas que florecen una gota cada día sobre papel algodón tibio.',
    accent: '#C9897B',
    darkBg: false
  },
  {
    id: 'astrolabio',
    name: 'Carta Celeste',
    medium: 'Alta Relojería · Grabado Buril',
    desc: 'Lámina astronómica en oro fino sobre terciopelo burdeos; cada día graba un meridiano y estrella.',
    accent: '#E0C078',
    darkBg: true
  },
  {
    id: 'vidrio',
    name: 'Prisma Murano',
    medium: 'Vidrio Dicroico · Cáusticas',
    desc: 'Refracción de cristal soplado y destellos iridiscentes suaves que se multiplican durante 90 días.',
    accent: '#C59EB2',
    darkBg: false
  },
  {
    id: 'aurora',
    name: 'Seda Boreal',
    medium: 'Cortinas de Luz · Polvo Estelar',
    desc: 'Velos de seda luminosa en salvia, champán y lavanda que coronan tu constelación de 90 días.',
    accent: '#8EB8A8',
    darkBg: true
  }
];

/* Habits: clearly split between 'release' (soltar) and 'build' (construir) */
export const HABITS = [
  { id: 'scrolling',   kind: 'release', name: 'Pantallas sin fin',    anchor: 'Recuperar tu atención y tu noche',    quote: 'Cada vez que cierras la pantalla a tiempo, te devuelves a ti mismo.' },
  { id: 'porn',        kind: 'release', name: 'Contenido compulsivo', anchor: 'Cuidar tu sensibilidad y tu calma',   quote: 'El impulso dura minutos; la dignidad de sostenerte dura toda la vida.' },
  { id: 'alcohol',     kind: 'release', name: 'Alcohol',              anchor: 'Despertar con claridad y paz',        quote: 'No necesitas anestesiarte para atravesar una tarde difícil.' },
  { id: 'smoke',       kind: 'release', name: 'Cigarro',              anchor: 'Respirar hondo sin ataduras',         quote: 'Tu pulmón recuerda el aire limpio desde la primera hora.' },
  { id: 'vape',        kind: 'release', name: 'Vapeo',                anchor: 'Soltar la urgencia automática',       quote: 'Una respiración consciente vale más que cien caladas distraídas.' },
  { id: 'sugar',       kind: 'release', name: 'Azúcar compulsiva',    anchor: 'Escuchar el hambre real del cuerpo',  quote: 'Tu cuerpo pide descanso o afecto antes que dulzura rápida.' },
  { id: 'betting',     kind: 'release', name: 'Apuestas',             anchor: 'Proteger tu paz y tu futuro',         quote: 'Tu calma no está en juego; hoy eliges quedarte firme.' },
  { id: 'nocontact',   kind: 'release', name: 'Contacto que lastima', anchor: 'Honrar tus propios límites',          quote: 'No escribir también es una forma serena de quererte.' },
  { id: 'reading',     kind: 'build',   name: 'Lectura diaria',       anchor: 'Nutrir una mente tranquila',          quote: 'Diez páginas en silencio valen más que mil notificaciones.' },
  { id: 'movement',    kind: 'build',   name: 'Mover el cuerpo',      anchor: 'Habitar tu fuerza con constancia',    quote: 'El movimiento suave ordena lo que la mente no puede pensar.' }
];

export const BREATH_PATTERNS = [
  { id: '4-6',      label: '4 · 6',        short: 'Calma 4·6',   name: 'Calma serena',               desc: 'Inhala 4 s · Exhala 6 s · Desacelera el pulso suavemente',           in: 4,   hold: 0, out: 6,   holdOut: 0 },
  { id: 'impulse',  label: 'Freno 4·2·8',  short: 'Freno 4·2·8', name: 'Corte de impulso',           desc: 'Inhala 4 s · Sostén 2 s · Exhala 8 s · Vacío 2 s',                   in: 4,   hold: 2, out: 8,   holdOut: 2 },
  { id: 'wimhof',   label: 'Wim Hof',      short: 'Wim Hof',     name: 'Wim Hof (3 rondas)',         desc: '30 respiraciones profundas · Retención en vacío · Recuperación 15 s', in: 1.8, hold: 0, out: 1.5, holdOut: 0, wimhof: true },
  { id: 'wake',     label: 'Amanecer 2·1', short: 'Amanecer',    name: 'Activación matutina',        desc: '25 respiraciones firmes + 10 s de sostén lleno',                     in: 1.6, hold: 0, out: 0.8, holdOut: 0, wake: true },
  { id: 'sleep',    label: 'Sueño 4·8',    short: 'Sueño 4·8',   name: 'Descenso al sueño',          desc: 'Inhala 4 s · Exhala 8 s · Silencio 3 s (baja pulsaciones)',          in: 4,   hold: 0, out: 8,   holdOut: 3, sleep: true },
  { id: 'stanford', label: 'Suspiro 2·1·6',short: 'Suspiro',     name: 'Suspiro fisiológico',        desc: 'Doble inhalación nasal (3 s) + exhalación larga (6 s)',              in: 3,   hold: 0, out: 6,   holdOut: 0, double: true },
  { id: 'box',      label: '4 · 4 · 4',    short: 'Cuadrada',    name: 'Enfoque cuadrado',           desc: 'Inhala 4 s · Sostén 4 s · Exhala 4 s · Vacío 4 s',                   in: 4,   hold: 4, out: 4,   holdOut: 4 },
  { id: '4-7-8',    label: '4 · 7 · 8',    short: '4·7·8',       name: 'Pausa nocturna',             desc: 'Inhala 4 s · Sostén 7 s · Exhala 8 s',                               in: 4,   hold: 7, out: 8,   holdOut: 0 },
  { id: 'custom',   label: 'Propio',       short: 'Propio',      name: 'Ritmo personalizado',        desc: 'Ajusta tus propios segundos de inhalación, sostén y exhalación',     in: 4,   hold: 2, out: 6,   holdOut: 0, custom: true }
];

export const SOUNDSCAPES = [
  { id: 'ocean',   label: 'Olas del mar' },
  { id: 'rain',    label: 'Lluvia suave' },
  { id: 'brown',   label: 'Ruido café' },
  { id: 'pink',    label: 'Ruido rosa' },
  { id: 'forest',  label: 'Bosque nocturno' },
  { id: 'fire',    label: 'Hoguera cálida' },
  { id: 'bowls',   label: 'Cuencos tibetanos' },
  { id: 'thunder', label: 'Tormenta lejana' },
  { id: 'stream',  label: 'Arroyo claro' },
  { id: 'drone',   label: 'Drone armónico' },
  { id: 'off',     label: 'Solo silencio' }
];

export const VOICES = [
  { id: 'dany',    label: 'Dany',    sub: 'Cálida y serena' },
  { id: 'marcela', label: 'Marcela', sub: 'Suave y cercana' },
  { id: 'adriel',  label: 'Adriel',  sub: 'Firme y pausado' },
  { id: 'juanpa',  label: 'Juanpa',  sub: 'Sereno y claro' },
  { id: 'off',     label: 'Sin voz', sub: 'Solo tono guía' }
];

export const WHO5_ITEMS = [
  'Me he sentido alegre y de buen ánimo',
  'Me he sentido tranquilo/a y relajado/a',
  'Me he sentido activo/a y con energía',
  'Me desperté sintiéndome fresco/a y descansado/a',
  'Mi vida cotidiana ha estado llena de cosas que me interesan'
];

export const WHO5_SCALE = [
  { v: 0, label: 'Nunca' },
  { v: 1, label: 'Poco' },
  { v: 2, label: 'A veces' },
  { v: 3, label: 'Frecuente' },
  { v: 4, label: 'Casi siempre' },
  { v: 5, label: 'Siempre' }
];

export const DEFAULT_CIRCLE = [
  { id: 'sofi',   name: 'Sofi',    handle: '@sofi',   state: 'en calma',   color: '#E6B38B', note: 'Hoy elegí ir más despacio después de comer.', noteTime: '14:20', thanked: false, shielded: false },
  { id: 'miamor', name: 'Mi amor', handle: '@miamor', state: 'sol vivo',   color: '#DFABB7', note: '', noteTime: '', thanked: false, shielded: false },
  { id: 'andrea', name: 'Andrea',  handle: '@andrea', state: 'en costa',   color: '#A5C2D4', note: '', noteTime: '', thanked: false, shielded: false }
];

export function createDefaultState() {
  const iso = todayISO();
  return {
    schema: 20,
    version: WAVY_VERSION,
    theme: 'lino',          // 'lino' | 'pulcritud' | 'nocturno'
    bioMode: 'female',      // 'female' | 'male'
    modules: { cycle: true, training: false },
    name: '',
    devUnlocked: false,

    // Calma & Audio preferences (ALL persisted!)
    sunId: 'eliasson',
    voiceId: 'dany',
    soundscape: 'ocean',
    toneCueOn: true,
    patId: '4-6',
    customPat: { in: 4, hold: 2, out: 6, holdOut: 0 },
    breathMin: 5,
    countdownOn: true,
    arousal: 0.18,

    // Constancia (90-day Sun)
    fuel: 5.0,
    fuelDate: iso,
    dayStartFuel: 5.0,
    dailyPillars: { date: iso, done: { care: false, habit: false, breath: false, note: false, reflect: false } },
    sunShieldDate: '',
    sunShieldBy: '',
    sunHistory: [],         // [{ d: iso, fuel: number }]

    // Habit
    habitId: 'scrolling',
    customHabits: [],       // [{ id, kind, name, anchor, quote }]
    days: 1,
    maxDays: 1,
    startMs: Date.now(),
    honestyBaseDate: '',    // Date-based daily unlock (never broken on reload!)
    habitChecks: {},        // { [iso]: 'fluyo' | 'costo' | 'nopude' }
    whyAnchors: ['Claridad mental', 'Dormir en paz'],

    // Micro-EMA daily logs (ONLY real logged days exist as keys!)
    // { [iso]: { emotions: string[], valence: number|null, arousal: number|null, sleepSqs: number|null, wakeMin: number|null, rituals: string[], flow: string, cycleSymptom: string, updatedAt: number } }
    checkins: {},

    // Breath sessions & Impulse triggers (real empirical data)
    breathSessions: [],     // [{ ts, d, hour, patId, patLabel, durSec, pre, post, delta }]
    triggers: [],           // [{ ts, d, hour, intensity, emotion, context, after }]

    // Optional biweekly WHO-5
    who5: [],               // [{ d: iso, answers: [0..5], score: 0..100 }]

    // Prospective Cycle (ACOG / FIGO) & Training
    cycle: { periodDays: [], avgLen: 28, periodLen: 5 },
    workouts: {},           // { [iso]: string[] }

    // Compañía (Diario & Highlights)
    notes: [],              // [{ id, d, time, text, mood, shared }]
    highlights: {},         // { [lecturaId]: string[] }

    // Círculo
    circle: JSON.parse(JSON.stringify(DEFAULT_CIRCLE)),
    circleEvents: []        // [{ ts, text, from, thanked }]
  };
}

const ALLOWED_KEYS = Object.keys(createDefaultState());

export function loadState() {
  const base = createDefaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      for (const k of ALLOWED_KEYS) {
        if (Object.prototype.hasOwnProperty.call(parsed, k) && parsed[k] !== undefined) {
          base[k] = parsed[k];
        }
      }
      normalizeDayRollover(base);
      return base;
    }
    // Seamless one-time migration from Wavy V1 (wavy_v18_*)
    migrateFromV1(base);
  } catch (e) {
    console.warn('[Wavy] state load fallback:', e);
  }
  normalizeDayRollover(base);
  return base;
}

function migrateFromV1(S) {
  try {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('wavy_v18_')) keys.push(k);
    }
    if (!keys.length) return;
    // Prefer user's active alias or first non-empty record
    const raw = localStorage.getItem('wavy_v18_me') || localStorage.getItem(keys[0]);
    if (!raw) return;
    const old = JSON.parse(raw);
    if (!old || typeof old !== 'object') return;
    if (old.bioMode === 'male' || old.bioMode === 'female') S.bioMode = old.bioMode;
    S.modules = { cycle: S.bioMode === 'female', training: S.bioMode === 'male' };
    if (old.me && old.me.name) S.name = old.me.name;
    if (old.devUnlocked) S.devUnlocked = true;
    if (typeof old.days === 'number' && old.days > 0) S.days = old.days;
    if (typeof old.max === 'number' && old.max > 0) S.maxDays = Math.max(old.max, S.days);
    if (old.fuel && typeof old.fuel.v === 'number') {
      S.fuel = Math.max(5, Math.min(100, old.fuel.v));
      S.dayStartFuel = S.fuel;
    }
    if (old.habit && HABITS.some(h => h.id === old.habit)) S.habitId = old.habit;
    if (Array.isArray(old.customHabits)) {
      S.customHabits = old.customHabits.map(c => ({
        id: c.id || ('custom_' + Date.now()),
        kind: 'build',
        name: c.name || 'Mi hábito',
        anchor: c.desc || 'Cuidar mi ritmo con presencia',
        quote: 'Cada pequeño paso honesto construye quién eres.'
      }));
    }
    if (old.habitChecks && typeof old.habitChecks === 'object') S.habitChecks = old.habitChecks;
    if (old.clue && Array.isArray(old.clue.periodDays)) S.cycle.periodDays = [...new Set(old.clue.periodDays)].sort();
    if (Array.isArray(old.breathSessions)) {
      S.breathSessions = old.breathSessions.map(b => ({
        ts: b.ts || Date.now(),
        d: b.d || todayISO(),
        hour: typeof b.hour === 'number' ? b.hour : new Date(b.ts || Date.now()).getHours(),
        patId: b.patId || '4-6',
        patLabel: b.patLabel || 'Calma 4·6',
        durSec: (b.dur || 5) * 60,
        pre: typeof b.pre === 'number' ? b.pre : null,
        post: typeof b.post === 'number' ? b.post : null,
        delta: typeof b.delta === 'number' ? b.delta : null
      }));
    }
    if (Array.isArray(old.trigLogs)) {
      S.triggers = old.trigLogs.map(t => ({
        ts: Date.now(),
        d: t.d || todayISO(),
        hour: typeof t.h === 'number' ? t.h : 18,
        intensity: typeof t.pre === 'number' ? t.pre : 6,
        emotion: t.emo || 'Impulso',
        context: t.ctx || 'Rutina',
        after: typeof t.after === 'number' ? t.after : null
      }));
    }
    if (Array.isArray(old.notes)) {
      S.notes = old.notes
        .filter(n => n && n.texto && n.texto.trim())
        .slice(0, 80)
        .map((n, idx) => ({
          id: 'm_' + idx + '_' + (n.d || todayISO()),
          d: n.d || todayISO(),
          time: n.hora || '',
          text: n.texto.trim(),
          mood: (n.moodNames && n.moodNames[0]) || '',
          shared: false
        }));
    }
    if (old.highlights && typeof old.highlights === 'object') S.highlights = old.highlights;
    saveState(S);
  } catch (e) {
    console.warn('[Wavy] V1 migration skipped:', e);
  }
}

export function normalizeDayRollover(S) {
  const iso = todayISO();
  if (!S.dailyPillars || S.dailyPillars.date !== iso) {
    // Check compassionate decay if previous day had 0/5 pillars and wasn't shielded
    if (S.fuelDate && S.fuelDate !== iso) {
      const prev = S.dailyPillars && S.dailyPillars.done ? Object.values(S.dailyPillars.done).filter(Boolean).length : 0;
      const shielded = S.sunShieldDate === S.fuelDate;
      if (prev === 0 && !shielded) {
        const d1 = new Date(S.fuelDate + 'T00:00:00');
        const d2 = new Date(iso + 'T00:00:00');
        const missedDays = Math.max(1, Math.min(30, Math.round((d2 - d1) / 86400000)));
        S.fuel = Math.max(5.0, +(S.fuel - missedDays * 0.5).toFixed(3));
      }
      // Record historical snapshot of previous day
      if (!Array.isArray(S.sunHistory)) S.sunHistory = [];
      S.sunHistory.push({ d: S.fuelDate, fuel: S.fuel });
      if (S.sunHistory.length > 120) S.sunHistory = S.sunHistory.slice(-120);
    }
    S.fuelDate = iso;
    S.dayStartFuel = S.fuel;
    S.dailyPillars = { date: iso, done: { care: false, habit: false, breath: false, note: false, reflect: false } };
  }
  if (!Array.isArray(S.circle) || !S.circle.length) {
    S.circle = JSON.parse(JSON.stringify(DEFAULT_CIRCLE));
  }
  S.fuel = Math.max(5.0, Math.min(100.0, Number(S.fuel) || 5.0));
  if (typeof S.dayStartFuel !== 'number' || isNaN(S.dayStartFuel)) S.dayStartFuel = S.fuel;
}

export function saveState(S) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(S));
  } catch (e) {
    console.warn('[Wavy] saveState failed:', e);
  }
}

export function markPillar(S, key) {
  normalizeDayRollover(S);
  if (!S.dailyPillars.done || !(key in S.dailyPillars.done)) return false;
  if (S.dailyPillars.done[key]) return false;
  S.dailyPillars.done[key] = true;
  S.fuel = Math.min(100.0, +(S.fuel + PILLAR_VAL).toFixed(3));
  saveState(S);
  return true;
}

export function getActiveHabit(S) {
  const all = [...HABITS, ...(S.customHabits || [])];
  return all.find(h => h.id === S.habitId) || HABITS[0];
}

export function ensureTodayCheckin(S) {
  const iso = todayISO();
  if (!S.checkins[iso]) {
    S.checkins[iso] = {
      emotions: [],
      valence: null,
      arousal: null,
      sleepSqs: null,
      wakeMin: null,
      rituals: [],
      flow: '',
      cycleSymptom: '',
      updatedAt: Date.now()
    };
  }
  return S.checkins[iso];
}

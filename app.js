/* ============================================================================
   WAVY V2.00NM · Main Application Controller
   Clean, Audited, Zero-Dead-Code Orchestration of Hoy · Calma · Compañía · Claridad
   ============================================================================ */

import {
  WAVY_VERSION, STORAGE_KEY, DEV_PASS,
  todayISO, fmtDateShort,
  EMOTIONS, RITUALS, SUN_PILLARS, SUN_COLLECTION,
  HABITS, BREATH_PATTERNS, SOUNDSCAPES, VOICES, WHO5_ITEMS, WHO5_SCALE,
  loadState, saveState, markPillar, getActiveHabit, ensureTodayCheckin, createDefaultState
} from './state.js';

import {
  computeTodayEquilibrium, computeNof1Analytics, computeBreathEfficacy,
  computeCycleInfo, computeWho5Score, buildSpecialistReportHTML
} from './science.js';

import { WavySunRenderer, WavyOceanRenderer } from './art.js';
import { WavyAudioEngine, AUDIO_VER } from './audio.js';

const $ = (id) => document.getElementById(id);

let S = loadState();
const audio = new WavyAudioEngine();
let oceanArt = null;
let sunArt = null;

let activeView = 'v-today';
let activeCalmaSub = 'costa';
let activeCompSub = 'circulo';
let claridadWin = 14;
let selectedAllyId = (S.circle && S.circle[0] && S.circle[0].id) || 'sofi';
let lecturasData = [];
let activeLecturaTopic = 'Todos';
let readerAudioEl = null;
let readerCreditTimer = 0;

// Breath session live tracking
let sessionStartPre = 5;
let sessionStartTs = 0;
let sessionTriggeredFromImpulse = false;
let postCtxSelected = '';

// 90-day Sun Trailer timer
let trailerRaf = 0;
let trailerRunning = false;

/* ── NON-INVASIVE TOAST PILL ── */
let toastTimer = 0;
function showToast(msg) {
  const el = $('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

/* ── THEME & SERVICE WORKER ── */
function applyTheme(theme) {
  S.theme = theme || 'lino';
  document.documentElement.setAttribute('data-theme', S.theme);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.content = S.theme === 'nocturno' ? '#111317' : (S.theme === 'pulcritud' ? '#FFFFFF' : '#F7F4EE');
  }
}

function registerSW() {
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

/* ── MODAL HELPERS ── */
function openBackdrop(id) {
  const el = $(id);
  if (el) el.classList.add('open');
}
function closeBackdrop(id) {
  const el = $(id);
  if (el) el.classList.remove('open');
}
function closeAllModals() {
  document.querySelectorAll('.backdrop.open').forEach(b => b.classList.remove('open'));
  closeLecturaReader();
}

/* ── VIEW NAVIGATION ── */
function switchView(vid) {
  if (activeView === 'v-calma' && vid !== 'v-calma') {
    stopTrailer();
    if (audio.running) stopBreathingSession(false);
    if (oceanArt) oceanArt.stop();
    if (sunArt) sunArt.stop();
  }
  activeView = vid;
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === vid));
  document.querySelectorAll('.dock-btn[data-nav]').forEach(b => b.classList.toggle('on', b.dataset.nav === vid));
  window.scrollTo({ top: 0, behavior: 'instant' });

  if (vid === 'v-today') renderToday();
  if (vid === 'v-calma') {
    renderCalmaControls();
    switchCalmaSub(activeCalmaSub);
  }
  if (vid === 'v-compania') renderCompania();
  if (vid === 'v-claridad') renderClaridad();
}

function switchCalmaSub(sub) {
  activeCalmaSub = sub;
  document.querySelectorAll('#v-calma .subtab').forEach(b => b.classList.toggle('on', b.dataset.csub === sub));
  $('pane-costa').style.display = sub === 'costa' ? 'block' : 'none';
  $('pane-sol').style.display = sub === 'sol' ? 'block' : 'none';

  if (sub === 'costa') {
    stopTrailer();
    if (sunArt) sunArt.stop();
    ensureOceanArt();
    oceanArt.setArousal(S.arousal);
    oceanArt.start();
    updateSolarMeta();
  } else {
    if (audio.running) stopBreathingSession(false);
    if (oceanArt) oceanArt.stop();
    ensureSunArt();
    renderSunUI(true);
    sunArt.start();
    $('calmaMetaLbl').textContent = 'Ciclo · 90 días';
  }
}

function ensureOceanArt() {
  if (!oceanArt) oceanArt = new WavyOceanRenderer($('oceanGL'), $('oceanOv'));
}
function ensureSunArt() {
  if (!sunArt) sunArt = new WavySunRenderer($('sunGL'), $('sunOv'));
}

/* ============================================================================
   VIEW 1: HOY (CUIDADO · Micro-EMA Orgánico en 15 segundos)
   ============================================================================ */
const RITUAL_SVGS = {
  drop:  '<path d="M12 3.5C12 3.5 6.5 10 6.5 14a5.5 5.5 0 0 0 11 0c0-4-5.5-10.5-5.5-10.5z"/>',
  sun:   '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M3 12h2M19 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  leaf:  '<path d="M19 5c-7 0-12 4-13 12 8-1 13-5 13-12z"/><path d="M6 17c2-2 5-5 9-7"/>',
  heart: '<path d="M12 19.5S5 14.8 5 9.6A4 4 0 0 1 12 7a4 4 0 0 1 7 2.6c0 5.2-7 9.9-7 9.9z"/>',
  moon:  '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>'
};

function renderToday() {
  const eq = computeTodayEquilibrium(S);
  const c = S.checkins[todayISO()] || null;

  // 1. Segmented Editorial Balance Arc (honest: shows "—" if 0 signals logged today!)
  renderHeroArc($('todayRingSvg'), eq);

  // 2. 5 Glowing Sun Pillar Dots
  const doneMap = (S.dailyPillars && S.dailyPillars.done) || {};
  $('todayPillarsStrip').innerHTML = SUN_PILLARS.map(p => `
    <div class="pillar-dot-item">
      <div class="pillar-dot ${doneMap[p.key] ? 'done' : ''}"></div>
      <span>${p.label}</span>
    </div>
  `).join('');

  // 3. Russell 2D Watercolor Emotion Aura Field
  const chosen = (c && c.emotions) || [];
  $('emoCounter').textContent = `${chosen.length} / 3 elegidas`;
  const field = $('emotionAuraField');
  field.innerHTML = '';
  EMOTIONS.forEach(e => {
    const btn = document.createElement('button');
    btn.className = 'aura-cloud' + (chosen.includes(e.id) ? ' on' : '');
    btn.style.left = `${e.x * 100}%`;
    btn.style.top = `${e.y * 100}%`;
    btn.style.setProperty('--ac', e.soft);
    btn.innerHTML = `<span>${e.label}</span>`;
    btn.onclick = () => toggleEmotion(e.id);
    field.appendChild(btn);
  });

  // 4. 5 One-Tap Circular Rituals
  const rits = (c && c.rituals) || [];
  const rGrid = $('ritualsGrid');
  rGrid.innerHTML = '';
  RITUALS.forEach(r => {
    const on = rits.includes(r.id);
    const btn = document.createElement('button');
    btn.className = 'ritual-item' + (on ? ' on' : '');
    btn.innerHTML = `
      <div class="ritual-orb" style="--rbg:${r.bg};--rstroke:${r.stroke}">
        <svg viewBox="0 0 24 24">${RITUAL_SVGS[r.icon]}</svg>
      </div>
      <span class="ritual-lbl">${r.label}</span>`;
    btn.onclick = () => toggleRitual(r.id);
    rGrid.appendChild(btn);
  });

  // 5. Morning Rest SQS + Wake Time
  const sqs = c && typeof c.sleepSqs === 'number' ? c.sleepSqs : null;
  $('sleepValLbl').textContent = sqs !== null ? `${sqs} / 10` : 'Sin registrar';
  $('sleepRange').value = sqs !== null ? sqs : 7;
  if (c && typeof c.wakeMin === 'number') {
    const hh = String(Math.floor(c.wakeMin / 60) % 24).padStart(2, '0');
    const mm = String(c.wakeMin % 60).padStart(2, '0');
    $('wakeTimeInput').value = `${hh}:${mm}`;
  }

  // 6. Compact Habit + Honest Daily Check
  const habit = getActiveHabit(S);
  $('habitNameLbl').textContent = habit.name;
  $('habitDayPill').textContent = `Día ${S.days} / 90`;
  $('habitQuoteLbl').textContent = `“${habit.quote}”`;
  const todayHC = S.habitChecks[todayISO()] || '';
  document.querySelectorAll('#honestyRow .honesty-btn').forEach(b => {
    b.classList.toggle('on', b.dataset.hc === todayHC);
  });

  // 7. Optional 1-Line Cycle / Training Card (clean, zero clutter!)
  renderOptionalBioCard();
}

function renderHeroArc(svg, eq) {
  const cx = 130, cy = 130, r = 98;
  const segs = [
    { key: 'body',  start: -82, end: -16, color: '#EBD18A', icon: '✦' },
    { key: 'calm',  start: -2,  end: 66,  color: '#A9C2A6', icon: '❧' },
    { key: 'bond',  start: 80,  end: 148, color: '#E4B1BC', icon: '♡' },
    { key: 'habit', start: 162, end: 226, color: '#A5C2D6', icon: '≈' },
    { key: 'sun',   start: 240, end: 266, color: '#E6B792', icon: '☀' }
  ];

  const polar = (deg, rad = r) => {
    const a = (deg * Math.PI) / 180;
    return [cx + Math.cos(a) * rad, cy + Math.sin(a) * rad];
  };
  const arcPath = (a1, a2) => {
    const [x1, y1] = polar(a1);
    const [x2, y2] = polar(a2);
    const large = (a2 - a1) > 180 ? 1 : 0;
    return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  };

  let html = `
    <defs>
      <radialGradient id="heroWarmGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#E8CE97" stop-opacity="${eq.hasData ? 0.16 : 0.08}"/>
        <stop offset="100%" stop-color="#E8CE97" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <circle cx="${cx}" cy="${cy}" r="118" fill="url(#heroWarmGlow)"/>
  `;

  segs.forEach(seg => {
    const val = seg.key === 'sun' ? Math.min(10, (eq.pillarsDone / 5) * 10) : eq.dims[seg.key];
    const active = typeof val === 'number' && val > 0;
    // Soft resting base arc
    html += `<path d="${arcPath(seg.start, seg.end)}" fill="none" stroke="${seg.color}" stroke-width="18" stroke-linecap="round" opacity="${active ? 0.92 : 0.28}"/>`;
    const mid = (seg.start + seg.end) / 2;
    const [ix, iy] = polar(mid);
    html += `<text x="${ix.toFixed(1)}" y="${(iy + 4).toFixed(1)}" text-anchor="middle" font-size="11" fill="#1F1C1A" opacity="${active ? 0.78 : 0.35}">${seg.icon}</text>`;
  });

  const centerMain = eq.hasData ? eq.score.toFixed(1) : '—';
  const centerSub = eq.hasData ? 'tu equilibrio hoy' : 'tu día comienza';

  html += `
    <text x="${cx}" y="${cy + 6}" text-anchor="middle" font-family="'EB Garamond', Georgia, serif" font-size="56" fill="var(--ink)">${centerMain}</text>
    <text x="${cx}" y="${cy + 30}" text-anchor="middle" font-size="12.5" fill="var(--muted)">${centerSub}</text>
  `;
  svg.innerHTML = html;
}

function toggleEmotion(emoId) {
  const c = ensureTodayCheckin(S);
  const idx = c.emotions.indexOf(emoId);
  if (idx >= 0) {
    c.emotions.splice(idx, 1);
  } else {
    if (c.emotions.length >= 3) {
      showToast('Puedes elegir hasta 3 emociones a la vez');
      return;
    }
    c.emotions.push(emoId);
  }
  // Recompute Russell 2D Circumplex valence & arousal
  if (c.emotions.length) {
    const list = c.emotions.map(id => EMOTIONS.find(e => e.id === id)).filter(Boolean);
    c.valence = +(list.reduce((s, e) => s + e.v, 0) / list.length).toFixed(2);
    c.arousal = +(list.reduce((s, e) => s + e.a, 0) / list.length).toFixed(2);
    if (markPillar(S, 'care')) showToast('Pilar Cuidado encendido en tu Sol ✦');
  } else {
    c.valence = null; c.arousal = null;
  }
  c.updatedAt = Date.now();
  saveState(S);
  renderToday();
}

function toggleRitual(ritId) {
  const c = ensureTodayCheckin(S);
  const idx = c.rituals.indexOf(ritId);
  if (idx >= 0) c.rituals.splice(idx, 1);
  else c.rituals.push(ritId);
  c.updatedAt = Date.now();
  const lit = c.rituals.length > 0 && markPillar(S, 'care');
  saveState(S);
  if (lit) showToast('Pilar Cuidado encendido en tu Sol ✦');
  renderToday();
}

function setHabitHonesty(val) {
  const iso = todayISO();
  const hadBefore = !!S.habitChecks[iso];
  S.habitChecks[iso] = val;
  if (!hadBefore && S.honestyBaseDate && S.honestyBaseDate !== iso && val !== 'nopude') {
    S.days = Math.min(90, S.days + 1);
    S.maxDays = Math.max(S.maxDays, S.days);
  }
  S.honestyBaseDate = iso;
  const lit = markPillar(S, 'habit');
  saveState(S);
  const msgs = {
    fluyo: 'Qué serenidad sostener tu palabra hoy.',
    costo: 'Sostener cuando cuesta es donde nace tu fuerza.',
    nopude: 'Tu honestidad también suma. Mañana vuelves entero.'
  };
  showToast(lit ? `${msgs[val]} · Pilar Hábito ✦` : msgs[val]);
  renderToday();
}

function renderOptionalBioCard() {
  const box = $('optionalBioCard');
  const rows = [];
  const iso = todayISO();

  if (S.bioMode === 'female' && S.modules.cycle) {
    const info = computeCycleInfo(S);
    const isTodayPeriod = S.cycle.periodDays.includes(iso);
    rows.push(`
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
        <div>
          <span class="eyebrow" style="margin-bottom:2px">Ciclo prospectivo (ACOG/FIGO)</span>
          <div style="font-size:14px">${info.hasData ? `Día ${info.dayOfCycle} · Fase ${info.phase}` : 'Sin inicio registrado aún'}</div>
        </div>
        <button id="togglePeriodTodayBtn" class="pill-btn ${isTodayPeriod ? '' : 'soft'} sm">${isTodayPeriod ? '● Sangrado hoy' : '+ Sangrado hoy'}</button>
      </div>
    `);
  }
  if (S.modules.training) {
    const doneToday = !!(S.workouts[iso] && S.workouts[iso].length);
    rows.push(`
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;${rows.length ? 'margin-top:12px;padding-top:12px;border-top:1px solid var(--rule)' : ''}">
        <div>
          <span class="eyebrow" style="margin-bottom:2px">Entreno de fuerza</span>
          <div style="font-size:14px">${doneToday ? 'Sesión registrada hoy ✓' : 'Fuerza · Calistenia · Movilidad'}</div>
        </div>
        <button id="toggleWorkoutTodayBtn" class="pill-btn ${doneToday ? '' : 'soft'} sm">${doneToday ? 'Hecho ✓' : '+ Registrar'}</button>
      </div>
    `);
  }

  if (!rows.length) {
    box.style.display = 'none';
    return;
  }
  box.style.display = 'block';
  box.innerHTML = rows.join('');

  const pBtn = $('togglePeriodTodayBtn');
  if (pBtn) {
    pBtn.onclick = () => {
      const idx = S.cycle.periodDays.indexOf(iso);
      if (idx >= 0) {
        S.cycle.periodDays.splice(idx, 1);
        showToast('Día de sangrado retirado');
      } else {
        S.cycle.periodDays.push(iso);
        S.cycle.periodDays.sort();
        showToast('Día de sangrado guardado');
      }
      saveState(S);
      renderToday();
    };
  }
  const wBtn = $('toggleWorkoutTodayBtn');
  if (wBtn) {
    wBtn.onclick = () => {
      if (S.workouts[iso] && S.workouts[iso].length) {
        delete S.workouts[iso];
      } else {
        S.workouts[iso] = ['Fuerza'];
        const c = ensureTodayCheckin(S);
        if (!c.rituals.includes('movimiento')) c.rituals.push('movimiento');
        markPillar(S, 'care');
        showToast('Entreno registrado · Pilar Cuidado ✦');
      }
      saveState(S);
      renderToday();
    };
  }
}

/* ============================================================================
   VIEW 2: CALMA (COSTA ÓPTICA + 6 SOLES EVOLUTIVOS DÍA A DÍA)
   ============================================================================ */
function updateSolarMeta() {
  const h = new Date().getHours();
  const label = h < 6 ? 'Noche profunda' : h < 10 ? 'Amanecer' : h < 17 ? 'Luz del día' : h < 20 ? 'Atardecer' : 'Noche estrellada';
  $('calmaMetaLbl').textContent = label;
}

function getActivePattern() {
  const base = BREATH_PATTERNS.find(p => p.id === S.patId) || BREATH_PATTERNS[0];
  if (base.custom) return { ...base, ...S.customPat };
  return base;
}

function renderCalmaControls() {
  // Tide slider sync
  const pct = Math.round(S.arousal * 100);
  $('tideSlider').value = pct;
  $('tidePctLbl').textContent = `${pct}%`;
  $('tideStateLbl').textContent = pct < 30 ? 'Mar en calma' : pct < 60 ? 'Oleaje activo' : 'Marea alta · Respira aquí';

  // Pattern chips
  const patBox = $('patChips');
  patBox.innerHTML = '';
  BREATH_PATTERNS.forEach(p => {
    const b = document.createElement('button');
    b.className = 'chip' + (p.id === S.patId ? ' on' : '');
    b.textContent = p.label;
    b.onclick = () => {
      S.patId = p.id;
      saveState(S);
      renderCalmaControls();
    };
    patBox.appendChild(b);
  });
  const activePat = getActivePattern();
  $('patDescMini').textContent = activePat.short;
  $('patFullDesc').textContent = activePat.desc;
  $('customPatBox').style.display = activePat.custom ? 'block' : 'none';
  if (activePat.custom) {
    $('cpIn').value = S.customPat.in;
    $('cpHold').value = S.customPat.hold;
    $('cpOut').value = S.customPat.out;
    $('cpEmpty').value = S.customPat.holdOut;
  }

  // Duration chips
  document.querySelectorAll('#durChips .chip').forEach(b => {
    b.classList.toggle('on', Number(b.dataset.dur) === S.breathMin);
  });
  $('cdToggleChip').classList.toggle('on', S.countdownOn);
  $('toneToggleChip').classList.toggle('on', S.toneCueOn);

  // Voice chips
  const vBox = $('voiceChips');
  vBox.innerHTML = '';
  VOICES.forEach(v => {
    const b = document.createElement('button');
    b.className = 'chip' + (v.id === S.voiceId ? ' on' : '');
    b.textContent = v.id === 'off' ? v.label : `${v.label}${S.devUnlocked ? ' · Sebas' : ''}`;
    b.onclick = () => {
      S.voiceId = v.id;
      saveState(S);
      renderCalmaControls();
      if (v.id !== 'off') audio.previewVoice(v.id);
    };
    vBox.appendChild(b);
  });

  // Soundscape chips
  const sBox = $('scapeChips');
  sBox.innerHTML = '';
  SOUNDSCAPES.forEach(sc => {
    const b = document.createElement('button');
    b.className = 'chip' + (sc.id === S.soundscape ? ' on' : '');
    b.textContent = sc.label;
    b.onclick = () => {
      S.soundscape = sc.id;
      saveState(S);
      renderCalmaControls();
      if (audio.running) audio.startSoundscape(sc.id, S.arousal);
    };
    sBox.appendChild(b);
  });
}

async function startBreathingSession(fromImpulse = false) {
  ensureOceanArt();
  oceanArt.start();
  const pat = getActivePattern();
  sessionStartPre = Math.round(S.arousal * 10);
  sessionStartTs = Date.now();
  sessionTriggeredFromImpulse = fromImpulse;

  $('startBreathBtn').textContent = 'Detener';
  $('pauseBreathBtn').style.display = 'inline-flex';
  $('pauseBreathBtn').textContent = 'Pausar';
  $('breathRemChip').style.display = 'inline-flex';

  await audio.startSession({
    pattern: pat,
    durationMin: S.breathMin,
    countdownOn: S.countdownOn,
    voiceId: S.voiceId,
    soundscape: S.soundscape,
    toneCueOn: S.toneCueOn,
    devUnlocked: S.devUnlocked,
    arousal: S.arousal,
    onFrame: (fr) => {
      // Live biofeedback: gently lower sea arousal over the course of the session!
      const progTotal = fr.sessionSec / Math.max(fr.totalSec, 1);
      const liveArousal = Math.max(0.08, S.arousal * (1 - progTotal * 0.72));
      oceanArt.setArousal(liveArousal);
      oceanArt.setBreathFrame({
        breathing: true,
        expand: fr.expand,
        phaseProg: fr.phaseProg,
        kind: fr.kind,
        label: fr.label,
        sub: fr.sub
      });
      const pct = Math.round(liveArousal * 100);
      $('tidePctLbl').textContent = `${pct}%`;
      $('tideSlider').value = pct;
      const mm = String(Math.floor(fr.remTotal / 60)).padStart(2, '0');
      const ss = String(fr.remTotal % 60).padStart(2, '0');
      $('breathRemChip').textContent = `${mm}:${ss}`;
    },
    onComplete: () => {
      stopBreathingSession(true);
    }
  });
}

function stopBreathingSession(completed = false) {
  const elapsedSec = sessionStartTs ? Math.round((Date.now() - sessionStartTs) / 1000) : 0;
  audio.stopSession();
  if (oceanArt) {
    oceanArt.setBreathFrame({ breathing: false, expand: 0.25, phaseProg: 0, kind: 'idle', label: '', sub: '' });
  }
  $('startBreathBtn').textContent = 'Respirar';
  $('pauseBreathBtn').style.display = 'none';
  $('breathRemChip').style.display = 'none';

  if (completed || elapsedSec >= 20) {
    // Drop arousal noticeably & credit Sun pillar 'breath'!
    S.arousal = Math.max(0.10, +(S.arousal * 0.45).toFixed(2));
    markPillar(S, 'breath');
    saveState(S);
    if (oceanArt) oceanArt.setArousal(S.arousal);
    renderCalmaControls();

    // Open post-breath relief & optional trigger sheet
    const suggestedPost = Math.max(1, Math.min(8, Math.round(S.arousal * 10)));
    $('postTensionRange').value = suggestedPost;
    $('postTensionVal').textContent = suggestedPost;
    postCtxSelected = '';
    document.querySelectorAll('#postCtxChips .chip').forEach(c => c.classList.toggle('on', c.dataset.ctx === ''));
    openBackdrop('postBreathBackdrop');
  }
}

/* ── CONSTANCIA (6 MUSEUM SUNS) ── */
function renderSunUI(snap = false) {
  const sunObj = SUN_COLLECTION.find(x => x.id === S.sunId) || SUN_COLLECTION[0];
  const shieldedToday = S.sunShieldDate === todayISO();
  if (sunArt) {
    sunArt.setState({
      modeId: sunObj.id,
      fuel: S.fuel,
      dayStartFuel: S.dayStartFuel,
      shielded: shieldedToday,
      snap
    });
  }

  const pctStr = S.fuel < 10 ? `${S.fuel.toFixed(1)}%` : `${Math.round(S.fuel)}%`;
  const dayNum = Math.max(1, Math.min(90, Math.round(((S.fuel - 5) / 95) * 89) + 1));
  const deltaToday = +(S.fuel - S.dayStartFuel).toFixed(2);

  $('sunPctLbl').textContent = pctStr;
  $('sunDayLbl').textContent = deltaToday > 0.05
    ? `Día ${dayNum} de 90 · +${deltaToday.toFixed(1)}% hoy`
    : `Día ${dayNum} de 90 · Chispa viva`;
  $('sunMetricBox').classList.toggle('light-bg', !sunObj.darkBg);
  $('sunNameDock').textContent = `${sunObj.name} · ${sunObj.medium.split('·')[0].trim()}`;
  $('sunShieldDock').textContent = shieldedToday
    ? `Escudo activo (${S.sunShieldBy})`
    : 'Mantén pulsado para respirar';

  // Dev scrubber visible when devUnlocked
  $('sunDevScrubRow').style.display = S.devUnlocked ? 'flex' : 'none';
  if (S.devUnlocked) {
    $('sunDayScrub').value = S.fuel;
    $('sunScrubVal').textContent = `${Math.round(S.fuel)}%`;
  }

  // 5 Daily Pillars Detail
  const doneMap = (S.dailyPillars && S.dailyPillars.done) || {};
  const doneCount = Object.values(doneMap).filter(Boolean).length;
  $('sunPillarsCount').textContent = `${doneCount} / 5 encendidos`;
  $('sunPillarsDetail').innerHTML = SUN_PILLARS.map(p => `
    <div style="padding:8px 4px;border-radius:12px;background:${doneMap[p.key] ? 'rgba(230,197,126,0.22)' : 'var(--surface)'};border:1px solid ${doneMap[p.key] ? 'rgba(150,114,44,0.35)' : 'transparent'}">
      <div style="font-size:14px;color:${doneMap[p.key] ? 'var(--amber-deep)' : 'var(--muted)'}">${doneMap[p.key] ? '✦' : '○'}</div>
      <div style="font-size:11px;margin-top:2px;color:${doneMap[p.key] ? 'var(--ink)' : 'var(--muted)'}">${p.label}</div>
    </div>
  `).join('');

  // 6 Museum Suns Gallery (open to all users!)
  const gal = $('sunGallery');
  gal.innerHTML = '';
  SUN_COLLECTION.forEach(s => {
    const b = document.createElement('button');
    b.className = 'sun-card' + (s.id === S.sunId ? ' on' : '');
    b.innerHTML = `
      <div class="sun-swatch" style="background:radial-gradient(circle at 35% 35%, #FFF6E0, ${s.accent} 65%, ${s.darkBg ? '#181414' : '#ECE7DE'})"></div>
      <strong>${s.name}</strong>
      <span>${s.medium.split('·')[0].trim()}</span>`;
    b.onclick = () => {
      S.sunId = s.id;
      saveState(S);
      renderSunUI(false);
    };
    gal.appendChild(b);
  });
}

function toggleTrailer() {
  if (trailerRunning) { stopTrailer(); return; }
  ensureSunArt();
  trailerRunning = true;
  $('trailerBtn').textContent = 'Detener';
  const startT = performance.now();
  const durMs = 14000;
  const origFuel = S.fuel;

  const step = (now) => {
    if (!trailerRunning) return;
    const u = Math.min(1, (now - startT) / durMs);
    const simFuel = 5 + u * 95;
    sunArt.setState({ fuel: simFuel, dayStartFuel: Math.max(5, simFuel - 1.2), snap: true });
    $('sunPctLbl').textContent = `${Math.round(simFuel)}%`;
    $('sunDayLbl').textContent = `Viaje · Día ${Math.max(1, Math.round(u * 90))} de 90`;
    if (u < 1) {
      trailerRaf = requestAnimationFrame(step);
    } else {
      setTimeout(() => {
        if (trailerRunning) {
          stopTrailer();
          sunArt.setState({ fuel: origFuel, dayStartFuel: S.dayStartFuel, snap: false });
          renderSunUI(false);
        }
      }, 1500);
    }
  };
  trailerRaf = requestAnimationFrame(step);
}

function stopTrailer() {
  trailerRunning = false;
  if (trailerRaf) cancelAnimationFrame(trailerRaf);
  if ($('trailerBtn')) $('trailerBtn').textContent = 'Viaje 90d';
}

/* ============================================================================
   VIEW 3: COMPAÑÍA (CÍRCULO SILENCIOSO · 41 ESCRITOS · DIARIO)
   ============================================================================ */
function renderCompania() {
  document.querySelectorAll('#v-compania .subtab').forEach(b => b.classList.toggle('on', b.dataset.psub === activeCompSub));
  $('pane-circulo').style.display = activeCompSub === 'circulo' ? 'block' : 'none';
  $('pane-escritos').style.display = activeCompSub === 'escritos' ? 'block' : 'none';
  $('pane-diario').style.display = activeCompSub === 'diario' ? 'block' : 'none';

  if (activeCompSub === 'circulo') renderCircle();
  if (activeCompSub === 'escritos') renderEscritos();
  if (activeCompSub === 'diario') renderDiario();
}

function renderCircle() {
  const stage = $('circleAuraStage');
  stage.innerHTML = '';
  const coords = [
    [50, 34], [28, 70], [72, 70], [22, 34], [78, 34]
  ];
  S.circle.forEach((ally, idx) => {
    const [x, y] = coords[idx % coords.length];
    const b = document.createElement('button');
    b.className = 'ally-aura' + (ally.id === selectedAllyId ? ' sel' : '');
    b.style.left = `${x}%`;
    b.style.top = `${y}%`;
    b.style.setProperty('--ac', ally.color);
    b.innerHTML = `<strong>${ally.name}</strong><span>${ally.state}</span>`;
    b.onclick = () => { selectedAllyId = ally.id; renderCircle(); };
    stage.appendChild(b);
  });

  const ally = S.circle.find(a => a.id === selectedAllyId) || S.circle[0];
  if (ally) {
    $('allyActionCard').innerHTML = `
      <p class="eyebrow">Gesto silencioso con ${ally.name}</p>
      <h3>${ally.name} está ${ally.state}. Puedes acompañar su tarde sin hacer ruido.</h3>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button id="sendLightAllyBtn" class="pill-btn sm">Despejar su cielo</button>
        <button id="shieldMySunBtn" class="pill-btn soft sm">${ally.shielded ? 'Sol sostenido hoy ✓' : 'Sostener su Sol hoy'}</button>
        <button id="thankAllyBtn" class="pill-btn soft sm">${ally.thanked ? 'Agradecido ✓' : 'Agradecer gesto'}</button>
      </div>
    `;
    $('sendLightAllyBtn').onclick = () => {
      markPillar(S, 'reflect');
      saveState(S);
      showToast(`Gesto enviado a ${ally.name} sin notificaciones invasivas`);
    };
    $('shieldMySunBtn').onclick = () => {
      ally.shielded = true;
      // Real mutual Circle Shield (freezes compassionate decay today — NEVER breaks 90-day economy!)
      S.sunShieldDate = todayISO();
      S.sunShieldBy = ally.handle || ally.name;
      markPillar(S, 'reflect');
      saveState(S);
      showToast(`Escudo solar compartido con ${ally.name} hoy ✦`);
      renderCircle();
    };
    $('thankAllyBtn').onclick = () => {
      ally.thanked = true;
      saveState(S);
      showToast(`Gracias enviadas a ${ally.name} en silencio`);
      renderCircle();
    };

    const withNote = S.circle.find(a => a.note) || ally;
    if (withNote && withNote.note) {
      $('sharedNoteBody').textContent = `“${withNote.note}”`;
      $('sharedNoteTime').textContent = `${withNote.name} · ${withNote.noteTime || 'hoy'}`;
    }
  }
}

async function ensureLecturasLoaded() {
  if (lecturasData.length) return lecturasData;
  try {
    const res = await fetch(`./lecturas.json?v=${AUDIO_VER}`);
    if (res.ok) lecturasData = await res.json();
  } catch (e) {
    console.warn('[Wavy] lecturas fetch failed:', e);
  }
  return lecturasData;
}

const TOPIC_GROUPS = {
  'Todos': () => true,
  'Con audio (16)': (l) => !!l.audioUrl,
  'Religión': (l) => l.mood === 'Religión',
  'Sabiduría China': (l) => l.mood === 'Sabiduría China',
  'Atención': (l) => ['Enfoque', 'Claridad', 'Presencia', 'Tiempo', 'Quietud'].includes(l.mood),
  'Emociones': (l) => ['Ira', 'Vacío', 'Ambivalencia', 'Impulso', 'Inquietud', 'Sensibilidad', 'Agotamiento', 'Autoestima', 'Energía'].includes(l.mood),
  'Vínculos y Memoria': (l) => ['Ternura', 'Compasión', 'Vulnerabilidad', 'Desconexión', 'Nostalgia', 'Plenitud', 'Gratitud', 'Alivio', 'Asombro', 'Descanso', 'Cuerpo en paz'].includes(l.mood)
};

async function renderEscritos() {
  await ensureLecturasLoaded();
  const topicsEl = $('lecturaTopics');
  topicsEl.innerHTML = '';
  Object.keys(TOPIC_GROUPS).forEach(t => {
    const b = document.createElement('button');
    b.className = 'chip' + (t === activeLecturaTopic ? ' on' : '');
    b.textContent = t;
    b.onclick = () => { activeLecturaTopic = t; renderEscritos(); };
    topicsEl.appendChild(b);
  });

  const filterFn = TOPIC_GROUPS[activeLecturaTopic] || TOPIC_GROUPS['Todos'];
  const items = lecturasData.filter(filterFn);
  const list = $('lecturasList');
  list.innerHTML = '';
  items.forEach(l => {
    const card = document.createElement('article');
    card.className = 'lectura-card';
    card.innerHTML = `
      <div class="lectura-meta">
        <span>${l.author || 'Wavy Editorial'} · ${l.readMinutes || 4} min</span>
        ${l.audioUrl ? '<span class="audio-badge">♪ Narrado</span>' : `<span>${l.mood}</span>`}
      </div>
      <h3>${l.title}</h3>
      <p>${l.excerpt || ''}</p>
    `;
    card.onclick = () => openLecturaReader(l);
    list.appendChild(card);
  });
}

function openLecturaReader(l) {
  closeLecturaReader();
  $('readerAuthor').textContent = `${l.author || 'Wavy Editorial'} · ${l.mood}`;
  $('readerTitle').textContent = l.title;
  $('readerMetaTop').textContent = `${l.readMinutes || 4} min de lectura`;

  const body = $('readerBody');
  body.innerHTML = (l.paragraphs || []).map(p => {
    if (p.startsWith('## ')) return `<h2>${p.slice(3)}</h2>`;
    return `<p>${p}</p>`;
  }).join('') + (l.inspiredBy ? `<p style="font-size:13px;color:var(--muted);margin-top:24px;font-family:-apple-system,sans-serif">Inspirado en: ${l.inspiredBy}</p>` : '');

  const bar = $('readerAudioBar');
  if (l.audioUrl) {
    bar.style.display = 'flex';
    $('readerPlayBtn').textContent = '▶ Escuchar';
    $('readerAudioFill').style.width = '0%';
    $('readerAudioTime').textContent = '0:00';

    readerAudioEl = new Audio(`./${l.audioUrl}?v=${AUDIO_VER}`);
    readerAudioEl.playsInline = true;
    readerAudioEl.ontimeupdate = () => {
      if (!readerAudioEl || !readerAudioEl.duration) return;
      const pct = (readerAudioEl.currentTime / readerAudioEl.duration) * 100;
      $('readerAudioFill').style.width = `${pct}%`;
      const m = Math.floor(readerAudioEl.currentTime / 60);
      const s = String(Math.floor(readerAudioEl.currentTime % 60)).padStart(2, '0');
      $('readerAudioTime').textContent = `${m}:${s}`;
    };
    readerAudioEl.onended = () => {
      $('readerPlayBtn').textContent = '▶ Escuchar';
      if (markPillar(S, 'reflect')) showToast('Pilar Lectura encendido en tu Sol ✦');
    };
    $('readerPlayBtn').onclick = () => {
      if (!readerAudioEl) return;
      if (readerAudioEl.paused) {
        if (audio.running) stopBreathingSession(false);
        readerAudioEl.play().catch(() => {});
        $('readerPlayBtn').textContent = '❚❚ Pausar';
        if ('mediaSession' in navigator) {
          try {
            navigator.mediaSession.metadata = new MediaMetadata({ title: l.title, artist: l.author || 'Wavy Editorial' });
            navigator.mediaSession.setActionHandler('play', () => readerAudioEl && readerAudioEl.play());
            navigator.mediaSession.setActionHandler('pause', () => readerAudioEl && readerAudioEl.pause());
          } catch {}
        }
      } else {
        readerAudioEl.pause();
        $('readerPlayBtn').textContent = '▶ Escuchar';
      }
    };
    $('readerAudioTrack').onclick = (e) => {
      if (!readerAudioEl || !readerAudioEl.duration) return;
      const r = e.currentTarget.getBoundingClientRect();
      readerAudioEl.currentTime = ((e.clientX - r.left) / r.width) * readerAudioEl.duration;
    };
  } else {
    bar.style.display = 'none';
  }

  $('lecturaReader').classList.add('open');
  $('lecturaReader').setAttribute('aria-hidden', 'false');

  // Natural reading credit after 25s
  clearTimeout(readerCreditTimer);
  readerCreditTimer = setTimeout(() => {
    if (markPillar(S, 'reflect')) showToast('Pilar Lectura encendido en tu Sol ✦');
  }, 25000);
}

function closeLecturaReader() {
  clearTimeout(readerCreditTimer);
  if (readerAudioEl) {
    readerAudioEl.pause();
    readerAudioEl.src = '';
    readerAudioEl = null;
  }
  const el = $('lecturaReader');
  if (el) {
    el.classList.remove('open');
    el.setAttribute('aria-hidden', 'true');
  }
}

function renderDiario() {
  const list = $('diarioList');
  if (!S.notes.length) {
    list.innerHTML = `<div class="soft-card" style="text-align:center;color:var(--muted);padding:26px">Tu diario está en blanco, listo para cuando necesites soltar una frase sin filtro.</div>`;
    return;
  }
  list.innerHTML = S.notes.map(n => `
    <article class="card" style="margin-bottom:10px">
      <div style="display:flex;justify-content:space-between;align-items:center;font-size:11.5px;color:var(--muted);margin-bottom:6px">
        <span>${fmtDateShort(n.d)} ${n.time ? '· ' + n.time : ''} ${n.shared ? '· Compartida' : '· Privada'}</span>
        <button data-del-note="${n.id}" style="border:none;background:transparent;color:var(--muted);cursor:pointer;font-size:12px">Eliminar</button>
      </div>
      <p style="margin:0;font-size:15px;white-space:pre-wrap;color:var(--ink-soft)">${escapeHtml(n.text)}</p>
    </article>
  `).join('');

  list.querySelectorAll('[data-del-note]').forEach(b => {
    b.onclick = () => {
      S.notes = S.notes.filter(x => x.id !== b.dataset.delNote);
      saveState(S);
      renderDiario();
    };
  });
}

function addJournalNote(text, shared = false) {
  const clean = (text || '').trim();
  if (!clean) return false;
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  S.notes.unshift({ id: 'n_' + Date.now(), d: todayISO(), time: `${hh}:${mm}`, text: clean, mood: '', shared });
  if (shared && S.circle.length) {
    $('sharedNoteBody').textContent = `“${clean}”`;
    $('sharedNoteTime').textContent = `Tú · ${hh}:${mm}`;
  }
  const lit = markPillar(S, 'note');
  saveState(S);
  showToast(lit ? 'Nota guardada · Pilar Palabra encendido ✦' : 'Nota guardada en tu diario');
  return true;
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

/* ============================================================================
   VIEW 4: CLARIDAD (ESPEJO ORGÁNICO · N-of-1 REAL · ZERO FAKE DATA)
   ============================================================================ */
function renderClaridad() {
  document.querySelectorAll('#claridadRangeTabs .subtab').forEach(b => {
    b.classList.toggle('on', Number(b.dataset.win) === claridadWin);
  });

  const an = computeNof1Analytics(S, claridadWin);
  const br = computeBreathEfficacy(S);

  $('coverageLbl').textContent = `${an.loggedCount} / ${an.windowDays} días (${an.coverage}%)`;

  // 1. Honest Organic Evolution River (Smooth Bézier ONLY on real days!)
  renderEvolutionSvg($('evolutionSvg'), an);

  // Chromatic Emotion Ribbon + Habit dots + Period underline
  const rib = $('emotionRibbon');
  const ribSlice = an.series.slice(-14);
  rib.innerHTML = ribSlice.map(day => {
    const s = day.sig;
    const bg = s && s.auraColor ? s.auraColor : 'transparent';
    const hc = s && s.habitCheck;
    const hCol = hc === 'fluyo' ? '#6D9668' : hc === 'costo' ? '#D6A654' : hc === 'nopude' ? '#C98A92' : 'transparent';
    return `
      <div class="ribbon-col" title="${day.label}">
        <div class="ribbon-orb" style="background:${bg};border-color:${bg === 'transparent' ? 'var(--rule)' : bg}"></div>
        <div class="ribbon-habit" style="background:${hCol}"></div>
        <span class="ribbon-day" style="${s && s.isPeriod ? 'border-bottom:2px solid #DF9CA4' : ''}">${day.label.slice(0, 2)}</span>
      </div>`;
  }).join('');

  // 2. Circadian & Stability Bars (inspired by horizontal pastel bars)
  $('rhythmBadge').textContent = an.rhythmRegularity !== null ? `Regularidad ${an.rhythmRegularity}%` : 'Construyendo línea base';
  const barData = [
    { lbl: 'Descanso (SQS)', val: an.sleepMean, color: '#DCE7EE', suffix: '/10' },
    { lbl: 'Calma emocional', val: an.calmMean, color: '#DCE7D8', suffix: '/10' },
    { lbl: 'Cuerpo y rituales', val: an.bodyMean, color: '#F4E8C1', suffix: '/10' },
    { lbl: an.avgWakeStr ? `Despertar habitual · ${an.avgWakeStr}` : 'Ritmo horario', val: an.rhythmRegularity !== null ? an.rhythmRegularity / 10 : null, color: '#F0DFCE', suffix: '%', isPct: true }
  ];
  $('circadianBars').innerHTML = barData.map(b => {
    const w = b.val !== null ? Math.max(14, Math.min(100, b.val * 10)) : 0;
    const txt = b.val !== null ? (b.isPct ? `${Math.round(b.val * 10)}%` : `${b.val}${b.suffix}`) : 'Sin datos aún';
    return `<div class="cbar-track"><div class="cbar-fill" style="width:${w}%;background:${b.color}"></div><span>${b.lbl}</span><strong style="color:${b.val !== null ? 'var(--ink)' : 'var(--muted)'}">${txt}</strong></div>`;
  }).join('');

  // 3 Mini KPIs
  $('kpi3Row').innerHTML = `
    <div class="kpi-mini"><div class="v">${an.calmRmssd !== null ? an.calmRmssd : '—'}</div><div class="l">RMSSD calma</div></div>
    <div class="kpi-mini"><div class="v">${Math.round(S.fuel)}%</div><div class="l">Tu Sol · 90d</div></div>
    <div class="kpi-mini"><div class="v">${S.days}d</div><div class="l">Hábito activo</div></div>
  `;

  $('empiricalInsightTxt').textContent = an.insight
    ? an.insight.text
    : (an.loggedCount < 7
        ? `Llevas ${an.loggedCount} de 7 días reales para construir tu línea base personal (sin fórmulas inventadas).`
        : `Línea base activa (${an.loggedCount} días). A los 21 días reales se habilitan asociaciones con desfase de un día.`);

  // 3. Body Response: Pre -> Post Breathing Relief + 24h Impulse Map
  $('breathSummaryMeta').textContent = br.avgRelief !== null
    ? `−${br.avgRelief} pts promedio · ${br.totalMin} min`
    : `${br.count} sesiones · ${br.totalMin} min`;
  renderReliefSvg($('reliefSvg'), br);

  const maxBin = Math.max(1, ...br.bins.map(b => b.count));
  $('impulse24hRow').innerHTML = br.bins.map(b => {
    const op = b.count > 0 ? 0.25 + (b.count / maxBin) * 0.75 : 0.14;
    return `
      <div style="background:rgba(212,154,154,${op.toFixed(2)});border-radius:12px;padding:8px 6px;text-align:center">
        <div style="font-size:15px;font-family:'EB Garamond',Georgia,serif">${b.count}</div>
        <div style="font-size:10px;color:var(--ink-soft)">${b.label}</div>
      </div>`;
  }).join('');

  // 4. WHO-5 Status
  const lastW = S.who5 && S.who5.length ? S.who5[S.who5.length - 1] : null;
  $('who5StatusLbl').textContent = lastW
    ? `Último registro (${fmtDateShort(lastW.d)}): ${lastW.score} / 100`
    : 'Opcional · 30 segundos · Escala OMS';
}

function smoothPath(pts) {
  if (pts.length < 2) return '';
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

function renderEvolutionSvg(svg, an) {
  const W = 360, H = 154, padL = 18, padR = 14, padT = 18, padB = 22;
  const plotW = W - padL - padR, plotH = H - padT - padB;
  const n = an.series.length;

  let html = `
    <line x1="${padL}" y1="${padT + plotH * 0.5}" x2="${W - padR}" y2="${padT + plotH * 0.5}" stroke="var(--rule)" stroke-dasharray="3 4"/>
    <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="var(--rule)"/>
  `;

  const toXY = (i, v) => ({
    x: padL + (n > 1 ? (i / (n - 1)) * plotW : plotW / 2),
    y: padT + plotH - (Math.max(0, Math.min(10, v)) / 10) * plotH
  });

  const calmPts = [], bodyPts = [];
  an.series.forEach((d, i) => {
    if (d.sig && d.sig.calm !== null) calmPts.push(toXY(i, d.sig.calm));
    if (d.sig && d.sig.body !== null) bodyPts.push(toXY(i, d.sig.body));
  });

  if (calmPts.length < 2 && bodyPts.length < 2) {
    // Honest seed state (ZERO fabricated Math.sin!)
    html += `
      <text x="${W / 2}" y="${H / 2 - 4}" text-anchor="middle" font-family="'EB Garamond',Georgia,serif" font-size="16" fill="var(--ink-soft)">Tu marea real empieza a dibujarse aquí</text>
      <text x="${W / 2}" y="${H / 2 + 16}" text-anchor="middle" font-size="11.5" fill="var(--muted)">Registra al menos 2 días en Hoy para ver tu curva</text>
    `;
    if (calmPts.length === 1) html += `<circle cx="${calmPts[0].x}" cy="${calmPts[0].y}" r="5" fill="#6F9A7C"/>`;
    if (bodyPts.length === 1) html += `<circle cx="${bodyPts[0].x}" cy="${bodyPts[0].y}" r="5" fill="#D5A65A"/>`;
    svg.innerHTML = html;
    return;
  }

  if (bodyPts.length >= 2) {
    html += `<path d="${smoothPath(bodyPts)}" fill="none" stroke="#D8AD62" stroke-width="2.2" stroke-linecap="round" opacity="0.85"/>`;
  }
  if (calmPts.length >= 2) {
    html += `<path d="${smoothPath(calmPts)}" fill="none" stroke="#6B9878" stroke-width="2.6" stroke-linecap="round"/>`;
  }
  bodyPts.forEach(p => { html += `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3" fill="#D8AD62"/>`; });
  calmPts.forEach(p => { html += `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.4" fill="#6B9878"/>`; });

  // Clean inline legend
  html += `
    <circle cx="${padL + 4}" cy="8" r="3.5" fill="#6B9878"/><text x="${padL + 12}" y="11" font-size="10" fill="var(--muted)">Calma</text>
    <circle cx="${padL + 58}" cy="8" r="3.5" fill="#D8AD62"/><text x="${padL + 66}" y="11" font-size="10" fill="var(--muted)">Cuerpo</text>
  `;
  svg.innerHTML = html;
}

function renderReliefSvg(svg, br) {
  const W = 360, H = 108;
  if (!br.recent.length) {
    svg.innerHTML = `
      <text x="${W / 2}" y="${H / 2 - 4}" text-anchor="middle" font-family="'EB Garamond',Georgia,serif" font-size="15.5" fill="var(--ink-soft)">Aún sin pausas respiratorias registradas</text>
      <text x="${W / 2}" y="${H / 2 + 16}" text-anchor="middle" font-size="11" fill="var(--muted)">Cada sesión en Costa mostrará aquí tu alivio real antes → después</text>
    `;
    return;
  }
  const colW = W / Math.max(br.recent.length, 1);
  let html = '';
  br.recent.forEach((b, i) => {
    const cx = colW * i + colW / 2;
    const hPre = Math.max(8, (b.pre / 10) * 66);
    const hPost = Math.max(8, (b.post / 10) * 66);
    html += `
      <rect x="${cx - 12}" y="${84 - hPre}" width="10" height="${hPre}" rx="4" fill="#DFB1BC"/>
      <rect x="${cx + 2}" y="${84 - hPost}" width="10" height="${hPost}" rx="4" fill="#A5C2D4"/>
      <text x="${cx}" y="100" text-anchor="middle" font-size="9.5" fill="var(--muted)">${b.patLabel.slice(0, 7)}</text>
    `;
  });
  svg.innerHTML = html;
}

/* ============================================================================
   MODALS: HABIT PICKER, WHO-5, SETTINGS & SPECIALIST EXPORT
   ============================================================================ */
function openHabitPicker() {
  const all = [...HABITS, ...(S.customHabits || [])];
  const list = $('habitPickerList');
  list.innerHTML = all.map(h => `
    <button data-pick-habit="${h.id}" style="display:flex;justify-content:space-between;align-items:center;padding:12px 14px;border-radius:15px;border:1px solid ${h.id === S.habitId ? 'var(--ink)' : 'var(--card-border)'};background:var(--card);cursor:pointer;text-align:left">
      <div>
        <strong style="display:block;font-size:14px">${escapeHtml(h.name)}</strong>
        <span style="font-size:11.5px;color:var(--muted)">${h.kind === 'build' ? 'Construir' : 'Soltar'} · ${escapeHtml(h.anchor)}</span>
      </div>
      <span>${h.id === S.habitId ? '✓' : ''}</span>
    </button>
  `).join('');
  list.querySelectorAll('[data-pick-habit]').forEach(b => {
    b.onclick = () => {
      S.habitId = b.dataset.pickHabit;
      saveState(S);
      closeBackdrop('habitBackdrop');
      renderToday();
    };
  });
  openBackdrop('habitBackdrop');
}

function openWho5Modal() {
  const answers = [3, 3, 3, 3, 3];
  const wrap = $('who5Questions');
  wrap.innerHTML = WHO5_ITEMS.map((q, idx) => `
    <div class="soft-card" style="padding:12px 14px">
      <div style="font-size:13.5px;margin-bottom:8px">${idx + 1}. ${q}</div>
      <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:4px">
        ${WHO5_SCALE.map(sc => `<button class="chip ${sc.v === 3 ? 'on' : ''}" data-wq="${idx}" data-wv="${sc.v}" style="padding:5px 2px;font-size:10px;text-align:center">${sc.v}</button>`).join('')}
      </div>
    </div>
  `).join('');
  wrap.querySelectorAll('[data-wq]').forEach(b => {
    b.onclick = () => {
      const qIdx = Number(b.dataset.wq);
      const val = Number(b.dataset.wv);
      answers[qIdx] = val;
      wrap.querySelectorAll(`[data-wq="${qIdx}"]`).forEach(x => x.classList.toggle('on', Number(x.dataset.wv) === val));
    };
  });
  $('saveWho5Btn').onclick = () => {
    const score = computeWho5Score(answers);
    S.who5.push({ d: todayISO(), answers: [...answers], score });
    saveState(S);
    closeBackdrop('who5Backdrop');
    showToast(`Registro OMS guardado: ${score}/100 (descriptivo)`);
    renderClaridad();
  };
  openBackdrop('who5Backdrop');
}

function renderSettingsModal() {
  $('setNameInp').value = S.name || '';
  document.querySelectorAll('#themeChips .chip').forEach(b => b.classList.toggle('on', b.dataset.th === S.theme));
  document.querySelectorAll('#bioModeChips .chip').forEach(b => b.classList.toggle('on', b.dataset.bm === S.bioMode));
  $('modCycleBtn').classList.toggle('on', !!S.modules.cycle);
  $('modTrainBtn').classList.toggle('on', !!S.modules.training);
  $('devLockedBox').style.display = S.devUnlocked ? 'none' : 'flex';
  $('devUnlockedBox').style.display = S.devUnlocked ? 'block' : 'none';
}

/* ============================================================================
   EVENT WIRING
   ============================================================================ */
function bindAllEvents() {
  // Bottom Dock Navigation
  document.querySelectorAll('.dock-btn[data-nav]').forEach(b => {
    b.onclick = () => switchView(b.dataset.nav);
  });

  // Central Rose '+' Button -> Quick Action Sheet
  $('plusFabBtn').onclick = () => openBackdrop('qaBackdrop');
  $('heroQuickNoteBtn').onclick = () => openBackdrop('qaBackdrop');
  $('heroCostaBtn').onclick = () => { activeCalmaSub = 'costa'; switchView('v-calma'); };
  $('heroSunBtn').onclick = () => { activeCalmaSub = 'sol'; switchView('v-calma'); };

  // Quick Action Sheet actions (Respirar primero, registrar después!)
  $('qaImpulseBtn').onclick = () => {
    closeBackdrop('qaBackdrop');
    S.patId = 'impulse';
    S.arousal = Math.max(S.arousal, 0.72);
    saveState(S);
    activeCalmaSub = 'costa';
    switchView('v-calma');
    setTimeout(() => startBreathingSession(true), 120);
  };
  $('qaOceanBtn').onclick = () => {
    closeBackdrop('qaBackdrop');
    S.patId = '4-6';
    S.breathMin = 2;
    saveState(S);
    activeCalmaSub = 'costa';
    switchView('v-calma');
    setTimeout(() => startBreathingSession(false), 120);
  };
  $('qaQuickSaveBtn').onclick = () => {
    const val = $('qaQuickInput').value;
    if (addJournalNote(val, false)) {
      $('qaQuickInput').value = '';
      closeBackdrop('qaBackdrop');
      if (activeView === 'v-today') renderToday();
      if (activeView === 'v-compania') renderCompania();
    }
  };

  // Sleep SQS & Wake Time
  $('sleepRange').oninput = (e) => {
    const val = Number(e.target.value);
    const c = ensureTodayCheckin(S);
    c.sleepSqs = val;
    c.updatedAt = Date.now();
    $('sleepValLbl').textContent = `${val} / 10`;
    markPillar(S, 'care');
    saveState(S);
    renderHeroArc($('todayRingSvg'), computeTodayEquilibrium(S));
  };
  $('wakeTimeInput').onchange = (e) => {
    const parts = (e.target.value || '').split(':').map(Number);
    if (parts.length === 2 && !isNaN(parts[0])) {
      const c = ensureTodayCheckin(S);
      c.wakeMin = parts[0] * 60 + parts[1];
      saveState(S);
      showToast('Hora de despertar guardada en tu ritmo');
    }
  };

  // Habit honesty & picker
  document.querySelectorAll('#honestyRow .honesty-btn').forEach(b => {
    b.onclick = () => setHabitHonesty(b.dataset.hc);
  });
  $('changeHabitBtn').onclick = openHabitPicker;
  $('addCustomHabitBtn').onclick = () => {
    const name = ($('customHabitInp').value || '').trim();
    if (!name) { showToast('Escribe un nombre para tu hábito'); return; }
    const id = 'custom_' + Date.now();
    S.customHabits.push({ id, kind: 'build', name, anchor: 'Tu propósito personal', quote: 'Cada pequeño paso honesto construye quién eres.' });
    S.habitId = id;
    $('customHabitInp').value = '';
    saveState(S);
    closeBackdrop('habitBackdrop');
    renderToday();
    showToast(`Hábito "${name}" creado`);
  };

  // Calma subtabs & Ocean controls
  document.querySelectorAll('#v-calma .subtab').forEach(b => {
    b.onclick = () => switchCalmaSub(b.dataset.csub);
  });
  $('tideSlider').oninput = (e) => {
    S.arousal = Number(e.target.value) / 100;
    if (oceanArt) oceanArt.setArousal(S.arousal);
    $('tidePctLbl').textContent = `${e.target.value}%`;
    $('tideStateLbl').textContent = S.arousal < 0.30 ? 'Mar en calma' : S.arousal < 0.60 ? 'Oleaje activo' : 'Marea alta · Respira aquí';
    saveState(S);
  };
  $('startBreathBtn').onclick = () => {
    if (audio.running) stopBreathingSession(false);
    else startBreathingSession(false);
  };
  $('pauseBreathBtn').onclick = () => {
    const paused = audio.togglePause();
    $('pauseBreathBtn').textContent = paused ? 'Reanudar' : 'Pausar';
  };
  document.querySelectorAll('#durChips .chip').forEach(b => {
    b.onclick = () => { S.breathMin = Number(b.dataset.dur); saveState(S); renderCalmaControls(); };
  });
  $('cdToggleChip').onclick = () => { S.countdownOn = !S.countdownOn; saveState(S); renderCalmaControls(); };
  $('toneToggleChip').onclick = () => { S.toneCueOn = !S.toneCueOn; saveState(S); renderCalmaControls(); };
  ['cpIn', 'cpHold', 'cpOut', 'cpEmpty'].forEach(id => {
    $(id).onchange = () => {
      S.customPat = {
        in: Math.max(1, Number($('cpIn').value) || 4),
        hold: Math.max(0, Number($('cpHold').value) || 0),
        out: Math.max(1, Number($('cpOut').value) || 6),
        holdOut: Math.max(0, Number($('cpEmpty').value) || 0)
      };
      saveState(S);
    };
  });

  // Post-breath relief modal
  $('postTensionRange').oninput = (e) => { $('postTensionVal').textContent = e.target.value; };
  document.querySelectorAll('#postCtxChips .chip').forEach(b => {
    b.onclick = () => {
      postCtxSelected = b.dataset.ctx;
      document.querySelectorAll('#postCtxChips .chip').forEach(x => x.classList.toggle('on', x.dataset.ctx === postCtxSelected));
    };
  });
  $('savePostBreathBtn').onclick = () => {
    const post = Number($('postTensionRange').value);
    const pat = getActivePattern();
    const durSec = Math.max(20, Math.round((Date.now() - sessionStartTs) / 1000));
    const hour = new Date().getHours();
    S.breathSessions.push({
      ts: Date.now(), d: todayISO(), hour,
      patId: pat.id, patLabel: pat.short,
      durSec, pre: sessionStartPre, post, delta: post - sessionStartPre
    });
    if (S.breathSessions.length > 100) S.breathSessions = S.breathSessions.slice(-100);
    if (postCtxSelected || sessionTriggeredFromImpulse) {
      S.triggers.push({
        ts: Date.now(), d: todayISO(), hour,
        intensity: sessionStartPre, emotion: 'Impulso',
        context: postCtxSelected || 'Pausa de freno', after: post
      });
    }
    saveState(S);
    closeBackdrop('postBreathBackdrop');
    showToast('Sesión guardada en Claridad · Pilar Calma ✦');
  };

  // Constancia Sun Controls
  let comparing = false;
  $('compareYesterdayBtn').onclick = () => {
    comparing = !comparing;
    if (sunArt) sunArt.setCompareYesterday(comparing);
    $('compareYesterdayBtn').textContent = comparing ? 'Viendo ayer' : 'Ayer ↔ Hoy';
  };
  $('trailerBtn').onclick = toggleTrailer;
  $('sunDayScrub').oninput = (e) => {
    const v = Number(e.target.value);
    S.fuel = v;
    $('sunScrubVal').textContent = `${Math.round(v)}%`;
    if (sunArt) sunArt.setState({ fuel: v, dayStartFuel: Math.max(5, v - 1.05), snap: true });
    $('sunPctLbl').textContent = v < 10 ? `${v.toFixed(1)}%` : `${Math.round(v)}%`;
    const dayNum = Math.max(1, Math.min(90, Math.round(((v - 5) / 95) * 89) + 1));
    $('sunDayLbl').textContent = `Día ${dayNum} de 90 · Vista previa`;
    saveState(S);
  };

  // Compañía subtabs & actions
  document.querySelectorAll('#v-compania .subtab').forEach(b => {
    b.onclick = () => { activeCompSub = b.dataset.psub; renderCompania(); };
  });
  $('addAllyBtn').onclick = () => {
    const name = prompt('Nombre de la persona cercana que quieres añadir a tu Círculo:');
    if (!name || !name.trim()) return;
    const clean = name.trim().slice(0, 22);
    const colors = ['#E6B38B', '#DFABB7', '#A5C2D4', '#B2C9B0', '#E8CE88'];
    const id = 'ally_' + Date.now();
    S.circle.push({
      id, name: clean, handle: '@' + clean.toLowerCase().replace(/\s+/g, ''),
      state: 'presente', color: colors[S.circle.length % colors.length],
      note: '', noteTime: '', thanked: false, shielded: false
    });
    selectedAllyId = id;
    saveState(S);
    renderCircle();
    showToast(`${clean} añadida/o a tu Círculo`);
  };
  $('newNoteBtn').onclick = () => { $('diarioComposer').style.display = 'block'; $('diarioText').focus(); };
  $('cancelNoteBtn').onclick = () => { $('diarioComposer').style.display = 'none'; };
  $('saveNoteBtn').onclick = () => {
    if (addJournalNote($('diarioText').value, $('diarioShareChk').checked)) {
      $('diarioText').value = '';
      $('diarioShareChk').checked = false;
      $('diarioComposer').style.display = 'none';
      renderDiario();
    }
  };
  $('readerBackBtn').onclick = closeLecturaReader;

  // Claridad controls
  document.querySelectorAll('#claridadRangeTabs .subtab').forEach(b => {
    b.onclick = () => { claridadWin = Number(b.dataset.win); renderClaridad(); };
  });
  $('openWho5Btn').onclick = openWho5Modal;
  $('exportSpecialistBtn').onclick = () => {
    const html = buildSpecialistReportHTML(S, 30);
    const win = window.open('', '_blank');
    if (win) {
      win.document.open();
      win.document.write(html);
      win.document.close();
      setTimeout(() => { try { win.print(); } catch {} }, 350);
    } else {
      const blob = new Blob([html], { type: 'text/html' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `wavy-bitacora-${todayISO()}.html`;
      a.click();
    }
    showToast('Bitácora descriptiva lista para imprimir o guardar en PDF');
  };

  // Masthead: Guide & Settings
  $('guideBtn').onclick = () => openBackdrop('guideBackdrop');
  $('settingsBtn').onclick = () => { renderSettingsModal(); openBackdrop('settingsBackdrop'); };

  // Settings Controls (ALL persisted cleanly!)
  $('setNameInp').onchange = (e) => { S.name = e.target.value.trim().slice(0, 32); saveState(S); };
  document.querySelectorAll('#themeChips .chip').forEach(b => {
    b.onclick = () => { applyTheme(b.dataset.th); saveState(S); renderSettingsModal(); };
  });
  document.querySelectorAll('#bioModeChips .chip').forEach(b => {
    b.onclick = () => {
      S.bioMode = b.dataset.bm;
      S.modules.cycle = S.bioMode === 'female';
      S.modules.training = S.bioMode === 'male';
      saveState(S);
      renderSettingsModal();
      renderToday();
    };
  });
  $('modCycleBtn').onclick = () => { S.modules.cycle = !S.modules.cycle; saveState(S); renderSettingsModal(); renderToday(); };
  $('modTrainBtn').onclick = () => { S.modules.training = !S.modules.training; saveState(S); renderSettingsModal(); renderToday(); };

  $('devUnlockBtn').onclick = () => {
    if (($('devPassInp').value || '').trim() === DEV_PASS) {
      S.devUnlocked = true;
      saveState(S);
      renderSettingsModal();
      showToast('Modo Sebas activado · Voces personales y Audio Studio listos ✦');
    } else {
      showToast('Contraseña incorrecta');
    }
  };

  $('backupExportBtn').onclick = () => {
    const blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `wavy-respaldo-${todayISO()}.json`;
    a.click();
    showToast('Respaldo JSON descargado');
  };
  $('backupImportInp').onchange = (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || typeof parsed !== 'object') throw new Error('invalid');
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
        S = loadState();
        applyTheme(S.theme);
        renderSettingsModal();
        renderToday();
        showToast('Respaldo restaurado correctamente');
      } catch {
        showToast('El archivo JSON no es válido');
      }
    };
    reader.readAsText(f);
  };
  $('resetAllBtn').onclick = () => {
    if (!confirm('¿Borrar todos los registros locales de Wavy en este dispositivo?')) return;
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem('wavy_studio_mix_override');
    S = createDefaultState();
    saveState(S);
    applyTheme(S.theme);
    closeAllModals();
    switchView('v-today');
    showToast('Datos locales restablecidos');
  };

  // Universal Modal close buttons & backdrop tap & Escape
  document.querySelectorAll('[data-close]').forEach(b => {
    b.onclick = () => closeBackdrop(b.dataset.close);
  });
  document.querySelectorAll('.backdrop').forEach(bd => {
    bd.addEventListener('click', (e) => { if (e.target === bd) bd.classList.remove('open'); });
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllModals();
  });

  // Visibility fix: NEVER stop breathing audio when screen turns off on iOS!
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (oceanArt) oceanArt.stop();
      if (sunArt) sunArt.stop();
    } else if (activeView === 'v-calma') {
      if (activeCalmaSub === 'costa' && oceanArt) oceanArt.start();
      if (activeCalmaSub === 'sol' && sunArt) sunArt.start();
    }
  });
}

/* ── BOOT ── */
applyTheme(S.theme);
bindAllEvents();
renderToday();
registerSW();

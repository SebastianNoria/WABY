/* ============================================================================
   WAVY V3.00NM · Unified Application Controller
   Zero Dead Code · Complete Harmony Across Cuidado, Calma, Compañía, Claridad,
   2-Layer Biopsychosocial Profile, 6 Human Pictorial Suns, Gouache Coast,
   Music Capsules, Hoja en Blanco, 4-Color Highlighter & 3D Tilt Seals
   ============================================================================ */

import {
  MOOD_SVGS, ANCHOR_SVGS, HABIT_SVGS, REACTION_SVGS,
  AVATARS, renderAvatarHTML, GEM_STICKERS, getCalisthenicsSVG
} from './icons.js';

import {
  DEV_PASS, todayISO, fmtDateShort, fmtDateLong, fmtAncientDate,
  EMOTIONS, DAILY_ANCHORS, BIOPSYCHO_DOMAINS, BIOPSYCHO_CATEGORIES, getContextualBioSuggestions,
  SUN_COLLECTION, SUN_PILLARS, WHY_REASONS, HABIT_MILESTONES_DAYS, HABITS, SPIRIT_LINES,
  CALISTHENICS_PLAN, BREATH_PATTERNS, SOUNDSCAPES, VOICES, SOUND_QUESTIONS, CURATED_MUSIC_CATALOG,
  SEAL_PALETTES, WHO5_ITEMS, WHO5_SCALE,
  loadState, saveState, createDefaultState, markPillar, isDailyPracticeDone,
  ensureTodayCheckin, getActiveHabit, computeHabitDayCount
} from './state.js';

import {
  recomputeCheckinAffect, computeCycleInfo, computeBreathEfficacy, computeNof1Analytics,
  buildCrossCounterAttackPlan, computeWho5Score, buildSessionSummaryText, buildSpecialistReportHTML
} from './science.js';

import {
  paintHumanSun, WavySunRenderer, WavyOceanRenderer, renderSplashSeaRings,
  renderMoodAuraPoster, exportMoodStoriesPNG, exportPresenceSealPNG
} from './art.js';

import { WavyAudioEngine, AUDIO_VER } from './audio.js';
import { WavyP2PBridge } from './p2p.js';

const $ = (id) => document.getElementById(id);

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

let S = loadState();
const audio = new WavyAudioEngine();
let oceanArt = null;
let sunArt = null;
let extSeaArt = null;

// UI State
let activeView = 'v-cuidado';
let activeCuidadoSub = 'bienestar';
let activeCalmaSub = 'costa';
let activeCompSub = 'notas';
let activeBioDomain = 'cuerpo';
let openBioCatId = '';
let calMonthOffset = 0;
let selectedCaliDay = ((new Date().getDay() + 6) % 7) + 1;
let selectedMilestoneDay = null;
let quoteIndex = 0;
let claridadWin = 14;
let escritosMode = 'rec';
let activeLecturaTopic = 'Todos';
let recSeed = 0;
let lecturasData = [];
let currentReadingItem = null;
let readerAudioEl = null;
let readerOpenedAt = 0;
let readerMaxScroll = 0;
let readerCredited = false;
let editingEssayId = null;
let blankIsPublic = false;
let pickedNoteSong = null;
let selectedAllyId = null;
let lastBreathSessionMeta = null;
let postOriginPicked = '';
let resetArmedUntil = 0;
let wipeArmedUntil = 0;
let sunTrailerRaf = 0;
let peerFingerDown = false;
let myFingerDown = false;

/* ── CONTEXTUAL HELP GUIDES (Sensible to exact View & Sub-tab!) ── */
const HELP_GUIDES = {
  'v-cuidado:bienestar': {
    title: 'Guía · Bienestar Biopsicosocial',
    items: [
      ['Ritual de 15 segundos', 'Elige hasta 3 emociones, marca tus anclas rápidas y desliza tu calidad de sueño SQS. Todo se guarda al instante sin botones extra.'],
      ['Mapa 3D y Gemas', 'Al elegir emociones puedes girar la tarjeta en 3D, colocar gemas vectoriales arrastrables y compartir tu lámina en Stories (9:16).'],
      ['Capa 2 para Especialistas', 'Abre «Perfil biopsicosocial del día» solo cuando quieras detallar nutrición, digestión, rumiación o límites para tu psicólogo, nutriólogo o médico.']
    ]
  },
  'v-cuidado:habito': {
    title: 'Guía · Hábito de 90 Días',
    items: [
      ['Ojo de privacidad', 'El icono del ojo difumina el nombre de tu hábito y tus motivos para que puedas abrir Wavy frente a cualquier persona con tranquilidad.'],
      ['Hitos y Sabiduría', 'Toca los círculos 7..90 para leer qué cambia en tu cerebro en cada etapa, o desliza la cita hacia los lados para leer tus corrientes filosóficas.'],
      ['Rescate en 1 toque', 'Si tu hábito está en riesgo, el botón carmín inicia de inmediato Freno 4·2·8 en el mar recordándote tus propias razones.']
    ]
  },
  'v-calma:costa': {
    title: 'Guía · Regulación (El Mar)',
    items: [
      ['Muelle de cristal dentro de la obra', 'Desde los iconos circulares eliges ritmo, voz de estudio, ambiente, duración (1–30 min) o modo Pantalla Completa.'],
      ['Modo Automático o Táctil', 'Toca la insignia superior para cambiar a Modo Táctil: mantén presionado el mar al inhalar y suelta al exhalar. En Wim Hof, toca el mar durante la retención si necesitas recuperar aire antes.'],
      ['Respirar juntos', 'Conecta con alguien de tu círculo: cuando ambos inhalan al mismo tiempo brotan luciérnagas doradas.']
    ]
  },
  'v-calma:sol': {
    title: 'Guía · Constancia (Los 6 Soles)',
    items: [
      ['90 piezas pictóricas reales', 'Tu Sol nace en penumbra al 5% y suma una pincelada, aguja litográfica o pétalo nuevo en cada uno de los 90 días hasta el 100%.'],
      ['Ayer ↔ Hoy y 5 Pilares', 'Usa «Ayer ↔ Hoy» para distinguir el trazo exacto que ganaste hoy. Toca cualquier pilar pendiente abajo para ir directo a completarlo.']
    ]
  },
  'v-compania:notas': {
    title: 'Guía · Notas y Música del Círculo',
    items: [
      ['Reciprocidad estilo BeReal', 'Cumple al menos 1 pilar de tu propio cuidado hoy para despejar y leer las notas de tu círculo.'],
      ['Sin likes ni ruido', 'Comparte una reflexión breve o una canción real de Apple Music / Spotify y acompaña con tres gestos silenciosos.']
    ]
  },
  'v-compania:escritos': {
    title: 'Guía · Escritos y Hoja en Blanco',
    items: [
      ['Curaduría 2+2 y Subrayador', 'Lee o escucha ensayos con pantalla apagada y selecciona cualquier frase para subrayarla en 4 colores pastel.'],
      ['Hoja en Blanco inmutable', 'Escribe cartas o ensayos con fecha clásica; al publicar quedan fieles a ese día y permiten añadir Fe de erratas al pie.']
    ]
  },
  'v-claridad:main': {
    title: 'Guía · Espejo de Claridad',
    items: [
      ['Cero datos inventados', 'Las curvas solo trazan tus días realmente registrados (sin rellenar huecos artificiales).'],
      ['Puente clínico', 'Copia tu síntesis narrativa en 1 toque o genera la Bitácora de 1 página en PDF para terapia, nutrición o consulta médica.']
    ]
  }
};

/* ── TOAST & THEME / FINISH ENGINE ── */
let toastTimer = 0;
function showToast(msg) {
  const el = $('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2300);
}

function isProActive() {
  if (S.proUnlocked || S.devUnlocked) return true;
  if (S.trialStart && (Date.now() - S.trialStart) < 7 * 86400000) return true;
  return false;
}

function applyAtmosphere() {
  document.documentElement.setAttribute('data-theme', S.theme || 'pulcritud');
  document.documentElement.setAttribute('data-finish', S.finish || 'chromatic');
  const meta = $('themeColorMeta');
  if (meta) {
    const map = { pulcritud: '#FFFFFF', editorial: '#F4EFE6', nocturno: '#121614', auto: '#FFFFFF' };
    meta.setAttribute('content', map[S.theme] || '#FFFFFF');
  }
  document.querySelectorAll('[data-theme-pick]').forEach(b => b.classList.toggle('on', b.dataset.themePick === S.theme));
  document.querySelectorAll('[data-finish-pick]').forEach(b => b.classList.toggle('on', b.dataset.finishPick === S.finish));
  document.querySelectorAll('[data-bm]').forEach(b => b.classList.toggle('on', b.dataset.bm === S.bioMode));
}

/* ── 60FPS SCROLL LERP FOR #bnav & MASTHEAD FADE ── */
function initScrollPhysics() {
  let lastY = window.scrollY;
  let navTarget = 0;
  let navP = 0;

  window.addEventListener('scroll', () => {
    const y = Math.max(0, window.scrollY);
    const dy = y - lastY;
    lastY = y;
    if (y < 24) navTarget = 0;
    else if (dy > 4) navTarget = 1;
    else if (dy < -4) navTarget = 0;

    const mh = $('masthead');
    if (mh) {
      const fade = Math.max(0.28, 1 - y / 150);
      mh.style.opacity = String(fade);
      mh.style.transform = `translate3d(0, ${-Math.min(6, y * 0.05)}px, 0)`;
    }
  }, { passive: true });

  const tick = () => {
    navP += (navTarget - navP) * 0.16;
    if (Math.abs(navTarget - navP) > 0.002) {
      document.documentElement.style.setProperty('--nav-p', navP.toFixed(3));
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* ── P2P BRIDGE (BroadcastChannel + PeerJS WebRTC) ── */
const p2p = new WavyP2PBridge((msg) => {
  if (msg.type === 'finger') {
    peerFingerDown = !!msg.down;
    updateCoBreathSyncUI();
  } else if (msg.type === 'shield') {
    S.sunShieldDate = todayISO();
    S.sunShieldBy = msg.fromName || msg.fromHandle || 'Tu círculo';
    S.notifications.unshift({ txt: `${S.sunShieldBy} sostuvo tu Sol hoy.`, ts: Date.now() });
    saveState(S);
    renderSunView();
    renderNotas();
    showToast(`${S.sunShieldBy} sostuvo tu Sol ✦`);
  } else if (msg.type === 'clearsky') {
    S.seaTension = Math.max(8, S.seaTension - 15);
    if (oceanArt) oceanArt.setTension(S.seaTension);
    S.notifications.unshift({ txt: `${msg.fromName || 'Tu círculo'} despejó tu cielo con un gesto silencioso.`, ts: Date.now() });
    saveState(S);
    renderNotas();
    showToast('Un gesto silencioso despejó tu cielo');
  } else if (msg.type === 'vigil') {
    S.vigilHaloUntil = Date.now() + 86400000;
    S.sunShieldDate = todayISO();
    S.sunShieldBy = msg.fromName || 'Vigilia compartida';
    S.notifications.unshift({ txt: `Recibiste una Vela de Vigilia de ${S.sunShieldBy} (escudo 24h).`, ts: Date.now() });
    saveState(S);
    renderSunView();
    renderNotas();
    showToast('Vela de Vigilia recibida · Escudo activo 24h');
  }
});

function updateCoBreathSyncUI() {
  const sim = $('simPartnerChk') && $('simPartnerChk').checked;
  const partnerInhaling = sim ? myFingerDown : peerFingerDown;
  if ($('mySyncStatus')) $('mySyncStatus').textContent = myFingerDown ? 'Inhalando…' : 'Exhala / Suelta';
  if ($('peerSyncStatus')) $('peerSyncStatus').textContent = partnerInhaling ? 'Inhalando contigo ✦' : 'En calma';
  const bothSync = myFingerDown && partnerInhaling;
  document.body.classList.toggle('co-sync-active', bothSync);
  if (oceanArt) oceanArt.coSync = bothSync;
  if (bothSync && navigator.vibrate) {
    try { navigator.vibrate(18); } catch {}
  }
}

/* ── NAVIGATION CONTROLLER ── */
function switchView(viewId, subId = '') {
  activeView = viewId;
  ['v-cuidado', 'v-calma', 'v-compania', 'v-claridad'].forEach(id => {
    const el = $(id);
    if (el) el.hidden = (id !== viewId);
  });
  document.querySelectorAll('#bnav .bnav-btn').forEach(b => {
    b.classList.toggle('on', b.dataset.view === viewId);
  });

  if (viewId === 'v-cuidado') {
    if (subId) activeCuidadoSub = subId;
    renderCuidado();
    stopArtLoops();
  } else if (viewId === 'v-calma') {
    if (subId) activeCalmaSub = subId;
    renderCalma();
  } else if (viewId === 'v-compania') {
    if (subId) activeCompSub = subId;
    renderCompania();
    stopArtLoops();
  } else if (viewId === 'v-claridad') {
    renderClaridad();
    stopArtLoops();
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function stopArtLoops() {
  if (oceanArt) oceanArt.stop();
  if (sunArt) sunArt.stop();
}

/* ============================================================================
   VIEW 1 · CUIDADO (BIENESTAR + HÁBITO)
   ============================================================================ */
function renderCuidado() {
  document.querySelectorAll('[data-cuidado-sub]').forEach(t => {
    t.classList.toggle('on', t.dataset.cuidadoSub === activeCuidadoSub);
  });
  $('sub-bienestar').hidden = activeCuidadoSub !== 'bienestar';
  $('sub-habito').hidden = activeCuidadoSub !== 'habito';
  if (activeCuidadoSub === 'bienestar') renderBienestar();
  else renderHabito();
}

function renderBienestar() {
  const c = ensureTodayCheckin(S);
  renderWeeklyStrip();

  // 19 Emotions (6 Core + 13 Matices)
  $('moodCountMeta').textContent = `${c.emotions.length} / 3 elegidas`;
  const buildMoodBtn = (em) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'mo-pill' + (c.emotions.includes(em.id) ? ' on' : '');
    b.style.setProperty('--a1', em.a1);
    b.style.setProperty('--a2', em.a2);
    b.innerHTML = `${MOOD_SVGS[em.id] || ''}<span>${esc(em.label)}</span>`;
    b.onclick = () => {
      const idx = c.emotions.indexOf(em.id);
      if (idx >= 0) c.emotions.splice(idx, 1);
      else {
        if (c.emotions.length >= 3) c.emotions.shift();
        c.emotions.push(em.id);
      }
      recomputeCheckinAffect(c);
      c.updatedAt = Date.now();
      saveState(S);
      if (c.emotions.length > 0 && markPillar(S, 'care')) {
        showToast('Pilar Bienestar sumado a tu Sol ✦');
      }
      renderBienestar();
    };
    return b;
  };

  const coreGrid = $('moodCoreGrid');
  const moreGrid = $('moodMoreGrid');
  coreGrid.innerHTML = '';
  moreGrid.innerHTML = '';
  EMOTIONS.forEach(em => {
    if (em.core) coreGrid.appendChild(buildMoodBtn(em));
    else moreGrid.appendChild(buildMoodBtn(em));
  });

  $('moodFlipToBackBtn').hidden = c.emotions.length === 0;
  if (c.emotions.length > 0) {
    const names = c.emotions.map(id => (EMOTIONS.find(x => x.id === id) || {}).label).filter(Boolean).join(' · ');
    $('moodPosterTitle').textContent = names;
    renderMoodAuraPoster($('moodMapCanvas'), c.emotions);
    renderMoodStickers(c);
  }

  // Layer 1: 5 Daily Anchors
  const ancRow = $('anchorsRow');
  ancRow.innerHTML = '';
  DAILY_ANCHORS.forEach(a => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'anchor-pill' + (c.anchors.includes(a.id) ? ' on' : '');
    btn.style.setProperty('--a1', a.a1);
    btn.innerHTML = `${ANCHOR_SVGS[a.id] || ''}<span>${esc(a.label)}</span>`;
    btn.onclick = () => {
      const i = c.anchors.indexOf(a.id);
      if (i >= 0) c.anchors.splice(i, 1);
      else c.anchors.push(a.id);
      saveState(S);
      if (c.anchors.length > 0 && markPillar(S, 'care')) {
        showToast('Pilar Bienestar sumado a tu Sol ✦');
      }
      renderBienestar();
    };
    ancRow.appendChild(btn);
  });
  $('anchorsMeta').textContent = c.anchors.length ? `${c.anchors.length} / 5 hoy` : 'Toque directo';

  // Sleep SQS & Wake Time
  if (typeof c.sleepSqs === 'number') {
    $('sleepSqsRange').value = c.sleepSqs;
    $('sleepSqsVal').textContent = `${c.sleepSqs} / 10`;
  } else {
    $('sleepSqsVal').textContent = 'Sin marcar';
  }
  if (typeof c.wakeMin === 'number') {
    const hh = String(Math.floor(c.wakeMin / 60)).padStart(2, '0');
    const mm = String(c.wakeMin % 60).padStart(2, '0');
    $('wakeTimeInp').value = `${hh}:${mm}`;
  }

  // Layer 2: Multidisciplinary Biopsychosocial Profile
  const cyInfo = computeCycleInfo(S);
  renderBioLayer2(c, cyInfo);

  // Biological Rhythm Module (Female vs Male)
  $('femaleBioSec').hidden = S.bioMode !== 'female';
  $('maleBioSec').hidden = S.bioMode !== 'male';
  if (S.bioMode === 'female') renderFemaleCycleModule(cyInfo);
  else renderMaleCalisthenicsModule();
}

function renderWeeklyStrip() {
  const wrap = $('wkStrip');
  wrap.innerHTML = '';
  const now = new Date();
  const dow = (now.getDay() + 6) % 7; // Mon = 0
  const mon = new Date(now);
  mon.setDate(now.getDate() - dow);
  const letters = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
  const today = todayISO();

  for (let i = 0; i < 7; i++) {
    const d = new Date(mon);
    d.setDate(mon.getDate() + i);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const ck = S.checkins && S.checkins[iso];
    const firstEm = ck && ck.emotions && ck.emotions[0] ? EMOTIONS.find(e => e.id === ck.emotions[0]) : null;
    const cell = document.createElement('div');
    cell.className = 'wk-day' + (iso === today ? ' today' : (iso > today ? ' future' : ''));
    cell.innerHTML = `<b>${firstEm ? firstEm.glyph : '·'}</b><span>${letters[i]}</span>`;
    wrap.appendChild(cell);
  }
}

function renderMoodStickers(checkin) {
  const layer = $('moodStickerLayer');
  layer.innerHTML = '';
  (checkin.stickers || []).forEach((st, idx) => {
    const gem = GEM_STICKERS.find(g => g.id === st.id);
    if (!gem) return;
    const el = document.createElement('div');
    el.className = 'gem-sticker';
    el.style.left = `${st.x * 100}%`;
    el.style.top = `${st.y * 100}%`;
    el.innerHTML = `${gem.svg}<button type="button" class="gem-del" aria-label="Quitar">×</button>`;
    el.querySelector('.gem-del').onclick = (ev) => {
      ev.stopPropagation();
      checkin.stickers.splice(idx, 1);
      saveState(S);
      renderMoodStickers(checkin);
    };
    el.onpointerdown = (ev) => {
      if (ev.target.classList.contains('gem-del')) return;
      el.setPointerCapture(ev.pointerId);
      const stageRect = $('moodPosterStage').getBoundingClientRect();
      el.onpointermove = (mv) => {
        st.x = Math.max(0.08, Math.min(0.92, (mv.clientX - stageRect.left) / stageRect.width));
        st.y = Math.max(0.08, Math.min(0.88, (mv.clientY - stageRect.top) / stageRect.height));
        el.style.left = `${st.x * 100}%`;
        el.style.top = `${st.y * 100}%`;
      };
      el.onpointerup = () => {
        el.onpointermove = null;
        saveState(S);
      };
    };
    layer.appendChild(el);
  });
}

function renderBioLayer2(checkin, cyInfo) {
  const filledCount = Object.keys(checkin.bio || {}).filter(k => {
    const v = checkin.bio[k];
    return Array.isArray(v) ? v.length > 0 : !!v;
  }).length;
  $('bioLoggedBadge').textContent = filledCount > 0 ? `${filledCount} señales hoy ▾` : 'Afina hoy ▾';

  // Contextual top 4 smart suggestions
  const sugWrap = $('bioSuggestedRow');
  sugWrap.innerHTML = '';
  const sugs = getContextualBioSuggestions(checkin, cyInfo);
  sugs.forEach(cat => {
    const val = checkin.bio[cat.id];
    const has = Array.isArray(val) ? val.length > 0 : !!val;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip' + (has ? ' on' : '');
    b.style.fontSize = '11.5px';
    b.textContent = has ? `${cat.label}: ${Array.isArray(val) ? val[0] : val}` : `+ ${cat.label}`;
    b.onclick = () => {
      $('bioLayer2Body').hidden = false;
      activeBioDomain = cat.domain;
      openBioCatId = cat.id;
      renderBioLayer2(checkin, cyInfo);
    };
    sugWrap.appendChild(b);
  });

  // Domain tabs
  const domWrap = $('bioDomainTabs');
  domWrap.innerHTML = '';
  BIOPSYCHO_DOMAINS.forEach(d => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'bio-domain-tab' + (d.id === activeBioDomain ? ' on' : '');
    b.textContent = d.label;
    b.onclick = () => {
      activeBioDomain = d.id;
      openBioCatId = '';
      renderBioLayer2(checkin, cyInfo);
    };
    domWrap.appendChild(b);
  });

  // Categories in active domain
  const grid = $('bioCatGrid');
  grid.innerHTML = '';
  BIOPSYCHO_CATEGORIES.filter(c => c.domain === activeBioDomain).forEach(cat => {
    const val = checkin.bio[cat.id];
    const has = Array.isArray(val) ? val.length > 0 : !!val;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'bio-cat-btn' + (has ? ' filled' : '');
    btn.innerHTML = `<strong>${esc(cat.label)}</strong><small>${has ? esc(Array.isArray(val) ? val.join(', ') : val) : 'Elegir opción'}</small>`;
    btn.onclick = () => {
      openBioCatId = (openBioCatId === cat.id) ? '' : cat.id;
      renderBioLayer2(checkin, cyInfo);
    };
    grid.appendChild(btn);
  });

  // Inline option drawer
  const drawer = $('bioActiveDrawer');
  if (openBioCatId) {
    const cat = BIOPSYCHO_CATEGORIES.find(x => x.id === openBioCatId);
    if (cat) {
      drawer.hidden = false;
      const cur = checkin.bio[cat.id];
      drawer.innerHTML = `<div class="eyebrow" style="margin-bottom:8px">${esc(cat.label)}</div><div style="display:flex;gap:6px;flex-wrap:wrap" id="bioOptChips"></div>`;
      const chips = drawer.querySelector('#bioOptChips');
      cat.opts.forEach(opt => {
        const isOn = cat.multi ? (Array.isArray(cur) && cur.includes(opt)) : (cur === opt);
        const ob = document.createElement('button');
        ob.type = 'button';
        ob.className = 'chip' + (isOn ? ' on' : '');
        ob.textContent = opt;
        ob.onclick = () => {
          if (cat.multi) {
            const arr = Array.isArray(checkin.bio[cat.id]) ? checkin.bio[cat.id] : [];
            const idx = arr.indexOf(opt);
            if (idx >= 0) arr.splice(idx, 1);
            else arr.push(opt);
            if (arr.length) checkin.bio[cat.id] = arr;
            else delete checkin.bio[cat.id];
          } else {
            if (checkin.bio[cat.id] === opt) delete checkin.bio[cat.id];
            else checkin.bio[cat.id] = opt;
            openBioCatId = '';
          }
          saveState(S);
          markPillar(S, 'care');
          renderBioLayer2(checkin, cyInfo);
        };
        chips.appendChild(ob);
      });
    }
  } else {
    drawer.hidden = true;
  }

  $('bioNoteInp').value = checkin.note || '';
}

/* ── FEMALE CYCLE MODULE ── */
function renderFemaleCycleModule(cy) {
  $('cycleGoalSelect').value = S.cycle.goal || 'menstrual';
  $('cyclePhaseTitle').textContent = cy.phaseLabel;
  $('cycleGuidance').textContent = cy.guidance;

  const isTodayBleed = (S.cycle.periodDays || []).includes(todayISO());
  $('logPeriodTodayBtn').textContent = isTodayBleed ? 'Sangrado hoy ✓ (quitar)' : 'Marcar sangrado hoy';
  $('logPeriodTodayBtn').hidden = S.cycle.goal === 'no_bleed';

  // Phase SVG Ring
  const prog = cy.dayOfCycle ? Math.min(1, cy.dayOfCycle / cy.avgLen) : 0.12;
  const circ = 2 * Math.PI * 34;
  $('cycleRingSvg').innerHTML = `
    <circle cx="42" cy="42" r="34" fill="none" stroke="var(--rule)" stroke-width="4.5"/>
    <circle cx="42" cy="42" r="34" fill="none" stroke="#E5ADA6" stroke-width="4.5"
      stroke-dasharray="${(circ * (cy.periodLen / cy.avgLen)).toFixed(1)} ${circ.toFixed(1)}" transform="rotate(-90 42 42)" stroke-linecap="round"/>
    <circle cx="42" cy="42" r="34" fill="none" stroke="var(--crimson)" stroke-width="4.5"
      stroke-dasharray="${(circ * prog).toFixed(1)} ${circ.toFixed(1)}" transform="rotate(-90 42 42)" stroke-linecap="round"/>
    <text x="42" y="46" text-anchor="middle" font-family="EB Garamond, serif" font-size="19" fill="currentColor">${cy.dayOfCycle ? `D${cy.dayOfCycle}` : '—'}</text>
  `;

  if (!$('cycleCalBody').hidden) renderCycleMonthlyGrid(cy);
}

function renderCycleMonthlyGrid(cy) {
  const base = new Date();
  base.setDate(1);
  base.setMonth(base.getMonth() + calMonthOffset);
  const yr = base.getFullYear(), mo = base.getMonth();
  $('calMonthLbl').textContent = base.toLocaleDateString('es-MX', { month: 'long', year: 'numeric' });

  const grid = $('cycleCalGrid');
  grid.innerHTML = ['L', 'M', 'X', 'J', 'V', 'S', 'D'].map(d => `<span class="cal-dow">${d}</span>`).join('');
  const firstDow = (new Date(yr, mo, 1).getDay() + 6) % 7;
  const daysInMo = new Date(yr, mo + 1, 0).getDate();
  for (let e = 0; e < firstDow; e++) grid.insertAdjacentHTML('beforeend', '<span></span>');

  const today = todayISO();
  const bleedSet = new Set(S.cycle.periodDays || []);
  for (let d = 1; d <= daysInMo; d++) {
    const iso = `${yr}-${String(mo + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const cls = ['cal-cell'];
    if (bleedSet.has(iso)) cls.push('period');
    else if (cy.predictedDays.has(iso)) cls.push('pred');
    else if (cy.ovulationDays.has(iso)) cls.push('ovul');
    else if (cy.fertileDays.has(iso)) cls.push('fert');
    if (iso === today) cls.push('today-ring');

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = cls.join(' ');
    btn.textContent = d;
    btn.onclick = () => {
      if (iso > today) { showToast('Solo puedes marcar días pasados o de hoy'); return; }
      const idx = S.cycle.periodDays.indexOf(iso);
      if (idx >= 0) S.cycle.periodDays.splice(idx, 1);
      else S.cycle.periodDays.push(iso);
      S.cycle.periodDays.sort();
      saveState(S);
      renderFemaleCycleModule(computeCycleInfo(S));
    };
    grid.appendChild(btn);
  }
}

/* ── MALE SOMATIC CALISTHENICS MODULE ── */
function renderMaleCalisthenicsModule() {
  $('maleGoalSelect').value = S.maleGoal || 'calm';
  const plan = CALISTHENICS_PLAN.find(p => p.day === selectedCaliDay) || CALISTHENICS_PLAN[0];
  $('caliTodayTitle').textContent = `Día ${plan.day} · ${plan.title}`;
  $('caliTodayFocus').textContent = plan.focus;

  const tabs = $('caliDayTabs');
  tabs.innerHTML = '';
  CALISTHENICS_PLAN.forEach(p => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip' + (p.day === selectedCaliDay ? ' on' : '');
    b.textContent = `D${p.day}`;
    b.onclick = () => { selectedCaliDay = p.day; renderMaleCalisthenicsModule(); };
    tabs.appendChild(b);
  });

  const iso = todayISO();
  const doneToday = (S.caliDone && S.caliDone[iso]) || [];
  const list = $('caliTodayList');
  list.innerHTML = '';
  plan.exercises.forEach(ex => {
    const isDone = doneToday.includes(ex.id);
    const row = document.createElement('div');
    row.className = 'ex-row';
    row.innerHTML = `
      <div class="ex-main">
        <div class="ex-ic">${getCalisthenicsSVG(ex.kind)}</div>
        <div>
          <div style="font-size:14px;font-weight:500">${esc(ex.name)}</div>
          <div style="font-size:11.5px;color:var(--muted)">${esc(ex.reps)}</div>
        </div>
        <div style="display:flex;gap:6px;align-items:center">
          <button type="button" class="mast-btn ex-info-btn" title="Por qué regula tu sistema nervioso">i</button>
          <button type="button" class="chip ${isDone ? 'on' : ''} ex-check-btn">${isDone ? 'Hecho ✓' : 'Marcar'}</button>
        </div>
      </div>
      <div class="ex-howto" hidden>${esc(ex.howto)}</div>
    `;
    row.querySelector('.ex-info-btn').onclick = () => {
      const box = row.querySelector('.ex-howto');
      box.hidden = !box.hidden;
    };
    row.querySelector('.ex-check-btn').onclick = () => {
      if (!S.caliDone[iso]) S.caliDone[iso] = [];
      const idx = S.caliDone[iso].indexOf(ex.id);
      if (idx >= 0) S.caliDone[iso].splice(idx, 1);
      else S.caliDone[iso].push(ex.id);
      saveState(S);
      if (S.caliDone[iso].length > 0 && markPillar(S, 'care')) {
        showToast('Entrenamiento somático sumado a tu Sol ✦');
      }
      renderMaleCalisthenicsModule();
    };
    list.appendChild(row);
  });

  if (!$('caliCalBody').hidden) {
    const grid = $('caliMonthGrid');
    const now = new Date();
    const yr = now.getFullYear(), mo = now.getMonth();
    grid.innerHTML = ['L', 'M', 'X', 'J', 'V', 'S', 'D'].map(d => `<span class="cal-dow">${d}</span>`).join('');
    const firstDow = (new Date(yr, mo, 1).getDay() + 6) % 7;
    const daysInMo = new Date(yr, mo + 1, 0).getDate();
    for (let e = 0; e < firstDow; e++) grid.insertAdjacentHTML('beforeend', '<span></span>');
    for (let d = 1; d <= daysInMo; d++) {
      const dIso = `${yr}-${String(mo + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const hasW = S.caliDone[dIso] && S.caliDone[dIso].length > 0;
      grid.insertAdjacentHTML('beforeend', `<span class="cal-cell ${hasW ? 'workout-done' : ''} ${dIso === iso ? 'today-ring' : ''}">${d}</span>`);
    }
  }
}

/* ── SUB-TAB 1B: HÁBITO 90 DÍAS ── */
function renderHabito() {
  const hab = getActiveHabit(S);
  const dayCount = computeHabitDayCount(S);
  const pct = Math.min(100, (dayCount / 90) * 100);

  $('activeHabitTitle').textContent = hab.label;
  $('habitPrivZone').classList.toggle('habit-priv-blur', !!S.habitPrivacyBlur);
  $('activeHabitTitle').classList.toggle('habit-priv-blur', !!S.habitPrivacyBlur);

  // Habit Picker Grid
  const hGrid = $('habitOptionsGrid');
  hGrid.innerHTML = '';
  [...HABITS, ...(S.customHabits || [])].forEach(h => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip' + (h.id === S.habitId ? ' on' : '');
    b.innerHTML = `${HABIT_SVGS[h.icon] || HABIT_SVGS.sprout}<span style="overflow:hidden;text-overflow:ellipsis">${esc(h.label)}</span>`;
    b.onclick = () => {
      S.habitId = h.id;
      selectedMilestoneDay = null;
      saveState(S);
      $('habitPickerDrawer').hidden = true;
      renderHabito();
    };
    hGrid.appendChild(b);
  });

  // Why Anchors (#loss)
  const wGrid = $('whyChipsGrid');
  wGrid.innerHTML = '';
  WHY_REASONS.forEach(r => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'why-chip' + (S.whyAnchors.includes(r) ? ' on' : '');
    b.textContent = r;
    b.onclick = () => {
      const i = S.whyAnchors.indexOf(r);
      if (i >= 0) S.whyAnchors.splice(i, 1);
      else S.whyAnchors.push(r);
      saveState(S);
      renderHabito();
    };
    wGrid.appendChild(b);
  });

  // 90-Day Bar & Staggered Milestones
  $('habitPctLbl').textContent = `${pct.toFixed(1)}%`;
  $('habitDayLbl').textContent = `Día ${dayCount} / 90`;
  $('habitFillBar').style.width = `${pct}%`;

  const mWrap = $('habitMarksWrap');
  mWrap.innerHTML = '';
  const nextMilestone = HABIT_MILESTONES_DAYS.find(d => d > dayCount) || 90;
  HABIT_MILESTONES_DAYS.forEach(mDay => {
    const btn = document.createElement('button');
    btn.type = 'button';
    const cls = ['mk'];
    if (dayCount >= mDay) cls.push('done');
    else if (mDay === nextMilestone) cls.push('next-up');
    if (selectedMilestoneDay === mDay) cls.push('sel');
    btn.className = cls.join(' ');
    btn.style.left = `${(mDay / 90) * 100}%`;
    btn.textContent = mDay;
    btn.onclick = () => {
      selectedMilestoneDay = selectedMilestoneDay === mDay ? null : mDay;
      renderHabitWisdom(hab, dayCount);
    };
    mWrap.appendChild(btn);
  });

  renderHabitWisdom(hab, dayCount);

  // Honesty Check
  const curCheck = S.habitChecks[todayISO()] || '';
  document.querySelectorAll('[data-hh]').forEach(btn => {
    btn.classList.toggle('on', btn.dataset.hh === curCheck);
    btn.onclick = () => {
      S.habitChecks[todayISO()] = btn.dataset.hh;
      saveState(S);
      if (markPillar(S, 'habit')) {
        showToast('Honestidad registrada · Tu Sol suma luz ✦');
      }
      renderHabito();
    };
  });

  const fb = $('habitHonestyFeedback');
  if (curCheck === 'fluyo') fb.textContent = 'Qué paz sostener tu acuerdo hoy. Tu corteza prefrontal se fortalece.';
  else if (curCheck === 'costo') fb.textContent = 'Los días donde cuesta y aun así sostienes valen el doble neurológicamente.';
  else if (curCheck === 'nopude') fb.textContent = 'Gracias por no esconderte. Tu Sol nunca cae a cero por ser honesto; mañana seguimos.';
  else fb.textContent = 'Registrar con verdad —incluso si hoy costó— protege tu constancia.';
}

function renderHabitWisdom(hab, dayCount) {
  if (selectedMilestoneDay && hab.stages && hab.stages[selectedMilestoneDay]) {
    $('sigQuote').textContent = `Día ${selectedMilestoneDay}: ${hab.stages[selectedMilestoneDay]}`;
    $('sigSource').textContent = `Etapa neuroconductual · ${hab.label}`;
    return;
  }
  const pool = [];
  (S.spiritLines || ['estoicismo']).forEach(k => {
    if (SPIRIT_LINES[k]) SPIRIT_LINES[k].quotes.forEach(q => pool.push(q));
  });
  if (!pool.length) SPIRIT_LINES.estoicismo.quotes.forEach(q => pool.push(q));
  const [txt, src] = pool[((quoteIndex % pool.length) + pool.length) % pool.length];
  $('sigQuote').textContent = `«${txt}»`;
  $('sigSource').textContent = `${src} · Desliza ← →`;
}

function updateLive24hClock() {
  const el = $('habitCountdownVal');
  const strip = $('habitClockStrip');
  if (!el || !strip) return;
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const remSec = Math.max(0, Math.floor((midnight - now) / 1000));
  const hh = String(Math.floor(remSec / 3600)).padStart(2, '0');
  const mm = String(Math.floor((remSec % 3600) / 60)).padStart(2, '0');
  const ss = String(remSec % 60).padStart(2, '0');
  el.textContent = `${hh}:${mm}:${ss}`;
  strip.classList.toggle('urgent', remSec < 7200);
}

/* ============================================================================
   VIEW 2 · CALMA (COSTA + LOS 6 SOLES PICTÓRICOS)
   ============================================================================ */
function renderCalma() {
  document.querySelectorAll('[data-calma-sub]').forEach(t => {
    t.classList.toggle('on', t.dataset.calmaSub === activeCalmaSub);
  });
  $('sub-costa').hidden = activeCalmaSub !== 'costa';
  $('sub-sol').hidden = activeCalmaSub !== 'sol';

  if (activeCalmaSub === 'costa') {
    if (sunArt) sunArt.stop();
    renderCostaView();
  } else {
    if (oceanArt) oceanArt.stop();
    renderSunView();
  }
}

function renderCostaView() {
  if (!oceanArt) {
    oceanArt = new WavyOceanRenderer($('oceanCanvas'), { tension: S.seaTension });
  }
  oceanArt.setTension(S.seaTension);
  oceanArt.start();

  const pat = BREATH_PATTERNS.find(p => p.id === S.breathPattern) || BREATH_PATTERNS[0];
  if (!audio.running) {
    $('coastTimerLbl').textContent = pat.label;
    $('coastPeriodLbl').textContent = `${S.breathMinutes} min · ${VOICES.find(v => v.id === S.voiceId)?.label || 'Voz'}`;
  }
  $('coastModeBadge').textContent = S.breathMode === 'tactile' ? 'Táctil (mantén)' : 'Automático';
  $('coastModeBadge').classList.toggle('on', S.breathMode === 'tactile');

  $('seaTensionRange').value = S.seaTension;
  $('seaTensionVal').textContent = `${S.seaTension}% · ${S.seaTension <= 25 ? 'Sereno' : (S.seaTension <= 60 ? 'Oleaje medio' : 'Agitado')}`;

  const eff = computeBreathEfficacy(S);
  $('coastAdaptiveTip').textContent = eff.bestPat && eff.avgRelief !== null
    ? `Aprendizaje personal: «${eff.bestPat}» te ha reducido en promedio −${eff.avgRelief} pts de tensión.`
    : pat.desc;
}

function renderSunView(pulseBirth = false) {
  if (!sunArt) {
    sunArt = new WavySunRenderer($('sunCanvas'));
  }
  const spec = SUN_COLLECTION.find(s => s.id === S.sunStyle) || SUN_COLLECTION[0];
  sunArt.setState({
    styleId: S.sunStyle,
    fuel: S.fuel,
    dayStartFuel: S.dayStartFuel,
    pulseBirth
  });
  sunArt.start();

  const shownFuel = sunArt.compareYesterday ? S.dayStartFuel : S.fuel;
  const pieceNum = Math.min(90, Math.max(1, Math.ceil(((shownFuel - 5) / 95) * 90 + 0.01)));
  $('sunPctBig').textContent = `${shownFuel.toFixed(1)}%`;
  $('sunPieceSub').textContent = `${sunArt.compareYesterday ? 'Ayer · ' : ''}Pieza ${pieceNum} de 90 · ${spec.name}`;

  // 5 Clickable Daily Pillars
  const doneMap = (S.dailyPillars && S.dailyPillars.done) || {};
  const doneCount = SUN_PILLARS.filter(p => doneMap[p.key]).length;
  $('sunPillarsCount').textContent = `${doneCount} / 5 cumplidos`;

  const shieldEl = $('sunShieldStatus');
  if (S.sunShieldDate === todayISO()) {
    shieldEl.hidden = false;
    shieldEl.textContent = `✦ Tu Sol está protegido hoy por ${S.sunShieldBy || 'tu círculo'}`;
  } else {
    shieldEl.hidden = true;
  }

  const pGrid = $('sunPillarsGrid');
  pGrid.innerHTML = '';
  SUN_PILLARS.forEach(p => {
    const isDone = !!doneMap[p.key];
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'sun-pillar-btn' + (isDone ? ' on' : '');
    b.textContent = isDone ? `${p.label} ✓` : p.label;
    b.onclick = () => {
      if (!isDone) switchView(p.targetView, p.targetSub);
      else showToast(`Ya cumpliste ${p.label} hoy ✦`);
    };
    pGrid.appendChild(b);
  });

  // 6 Human Pictorial Suns Gallery
  const gGrid = $('sunGalleryGrid');
  gGrid.innerHTML = '';
  SUN_COLLECTION.forEach(sun => {
    const locked = sun.pro && !isProActive();
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'sun-vessel-card' + (sun.id === S.sunStyle ? ' on' : '');
    card.innerHTML = `
      <span class="sun-swatch" style="background:radial-gradient(circle, ${sun.disc} 36%, ${sun.paper} 100%)"></span>
      <strong>${esc(sun.name)}</strong>
      <small>${locked ? 'Colección Pro' : esc(sun.medium)}</small>
    `;
    card.onclick = () => {
      if (locked) { $('paywallModal').hidden = false; return; }
      S.sunStyle = sun.id;
      saveState(S);
      renderSunView(true);
    };
    gGrid.appendChild(card);
  });

  $('devSunBar').hidden = !S.devUnlocked;
  if (S.devUnlocked) $('devFuelScrub').value = S.fuel;
}

/* ── BREATHING SESSION LAUNCH & POPOVER MENUS ── */
async function startOrToggleBreathing(fromSOS = false, overridePatId = '') {
  if (audio.running) {
    if (S.breathMode === 'tactile') {
      stopBreathingClean(true);
      return;
    }
    const paused = audio.togglePause();
    $('coastPlayIco').innerHTML = paused
      ? '<polygon points="8 5 19 12 8 19 8 5" fill="currentColor"/>'
      : '<rect x="7" y="5" width="3.5" height="14" fill="currentColor"/><rect x="13.5" y="5" width="3.5" height="14" fill="currentColor"/>';
    return;
  }

  if (overridePatId) S.breathPattern = overridePatId;
  const pat = BREATH_PATTERNS.find(p => p.id === S.breathPattern) || BREATH_PATTERNS[0];
  lastBreathSessionMeta = {
    startTs: Date.now(),
    pat: pat.label,
    pre: Math.round(S.seaTension / 10),
    fromSOS
  };

  $('coastGlassPopover').hidden = true;
  $('coastStopBtn').hidden = false;
  $('coastPlayIco').innerHTML = '<rect x="7" y="5" width="3.5" height="14" fill="currentColor"/><rect x="13.5" y="5" width="3.5" height="14" fill="currentColor"/>';

  const onFrame = (f) => {
    if (oceanArt) oceanArt.setBreathFrame(f);
    const mm = Math.floor(f.remTotal / 60);
    const ss = String(f.remTotal % 60).padStart(2, '0');
    $('coastTimerLbl').textContent = `${mm}:${ss}`;
    $('coastPeriodLbl').textContent = `${pat.label} · ${f.label}`;
  };

  const onComplete = ({ totalSec }) => {
    finishBreathingSession(totalSec);
  };

  if (S.breathMode === 'tactile') {
    audio.startTactileSession({
      minutes: S.breathMinutes,
      soundscape: S.soundscape,
      onFrame,
      onComplete
    });
  } else {
    await audio.startSession({
      pattern: pat,
      minutes: S.breathMinutes,
      countdown: S.breathCountdown,
      voiceId: S.voiceId,
      soundscape: S.soundscape,
      impulse: fromSOS,
      devUnlocked: S.devUnlocked,
      onFrame,
      onComplete
    });
  }
}

function stopBreathingClean(promptRelief = false) {
  const elapsedSec = lastBreathSessionMeta ? Math.round((Date.now() - lastBreathSessionMeta.startTs) / 1000) : 0;
  audio.stopSession();
  if (oceanArt) oceanArt.setBreathFrame(null);
  $('coastStopBtn').hidden = true;
  $('sosActiveBanner').hidden = true;
  $('coastPlayIco').innerHTML = '<polygon points="8 5 19 12 8 19 8 5" fill="currentColor"/>';
  renderCostaView();
  if (promptRelief && elapsedSec >= 2) {
    finishBreathingSession(elapsedSec);
  }
}

function finishBreathingSession(totalSec) {
  audio.stopSession();
  if (oceanArt) oceanArt.setBreathFrame(null);
  $('coastStopBtn').hidden = true;
  $('coastPlayIco').innerHTML = '<polygon points="8 5 19 12 8 19 8 5" fill="currentColor"/>';
  if (markPillar(S, 'breath')) {
    showToast('Práctica de Calma sumada a tu Sol ✦');
  }
  lastBreathSessionMeta = { ...(lastBreathSessionMeta || { pat: 'Calma 4·6', pre: 5 }), sec: Math.round(totalSec) };
  postOriginPicked = '';
  document.querySelectorAll('#postOriginChips .chip').forEach(c => c.classList.remove('on'));
  $('postTensionRange').value = Math.max(1, (lastBreathSessionMeta.pre || 5) - 2);
  $('postTensionVal').textContent = $('postTensionRange').value;
  $('postBreathModal').hidden = false;
}

function openCoastPopover(kind) {
  const pop = $('coastGlassPopover');
  if (!pop.hidden && pop.dataset.kind === kind) {
    pop.hidden = true;
    return;
  }
  pop.dataset.kind = kind;
  pop.hidden = false;

  if (kind === 'pattern') {
    pop.innerHTML = `<div class="eyebrow" style="color:rgba(255,255,255,0.7);margin-bottom:8px">Ritmo respiratorio</div><div style="display:flex;gap:6px;flex-wrap:wrap" id="popPatWrap"></div>`;
    const w = pop.querySelector('#popPatWrap');
    BREATH_PATTERNS.forEach(p => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pop-chip' + (p.id === S.breathPattern ? ' on' : '');
      b.textContent = p.label;
      b.onclick = () => {
        S.breathPattern = p.id;
        saveState(S);
        pop.hidden = true;
        renderCostaView();
      };
      w.appendChild(b);
    });
  } else if (kind === 'sound') {
    pop.innerHTML = `
      <div class="eyebrow" style="color:rgba(255,255,255,0.7);margin-bottom:6px">Voz guía de estudio</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px" id="popVoiceWrap"></div>
      <div class="eyebrow" style="color:rgba(255,255,255,0.7);margin-bottom:6px">Paisaje acústico</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap" id="popAmbWrap"></div>
    `;
    const vw = pop.querySelector('#popVoiceWrap');
    VOICES.forEach(v => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pop-chip' + (v.id === S.voiceId ? ' on' : '');
      b.textContent = v.label;
      b.onclick = () => {
        S.voiceId = v.id;
        saveState(S);
        if (v.id !== 'off') audio.previewVoiceGreeting(v.id, S.devUnlocked);
        openCoastPopover('sound');
        renderCostaView();
      };
      vw.appendChild(b);
    });
    const aw = pop.querySelector('#popAmbWrap');
    SOUNDSCAPES.forEach(sc => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pop-chip' + (sc.id === S.soundscape ? ' on' : '');
      b.textContent = sc.label;
      b.onclick = () => {
        S.soundscape = sc.id;
        saveState(S);
        openCoastPopover('sound');
      };
      aw.appendChild(b);
    });
  } else if (kind === 'dur') {
    pop.innerHTML = `
      <div class="eyebrow" style="color:rgba(255,255,255,0.7);margin-bottom:8px">Duración de la práctica</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center" id="popDurWrap"></div>
      <label style="display:flex;align-items:center;gap:8px;font-size:12px;margin-top:10px;cursor:pointer">
        <input type="checkbox" id="popCdChk" ${S.breathCountdown ? 'checked' : ''}> Cuenta regresiva suave de 10 s para soltar el teléfono
      </label>
    `;
    const dw = pop.querySelector('#popDurWrap');
    [2, 5, 10, 15, 20].forEach(m => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pop-chip' + (S.breathMinutes === m ? ' on' : '');
      b.textContent = `${m} min`;
      b.onclick = () => { S.breathMinutes = m; saveState(S); pop.hidden = true; renderCostaView(); };
      dw.appendChild(b);
    });
    pop.querySelector('#popCdChk').onchange = (e) => {
      S.breathCountdown = e.target.checked;
      saveState(S);
    };
  }
}

/* ============================================================================
   VIEW 3 · COMPAÑÍA (NOTAS · ESCRITOS · PERSONAS)
   ============================================================================ */
function renderCompania() {
  document.querySelectorAll('[data-comp-sub]').forEach(t => {
    t.classList.toggle('on', t.dataset.compSub === activeCompSub);
  });
  $('sub-notas').hidden = activeCompSub !== 'notas';
  $('sub-escritos').hidden = activeCompSub !== 'escritos';
  $('sub-personas').hidden = activeCompSub !== 'personas';

  if (activeCompSub === 'notas') renderNotas();
  else if (activeCompSub === 'escritos') renderEscritos();
  else renderPersonas();
}

/* ── LIVE ITUNES / APPLE MUSIC + CATALOG SONG SEARCH ── */
async function searchSongs(query) {
  const q = (query || '').trim();
  if (q.length < 2) return [];
  const localMatches = CURATED_MUSIC_CATALOG.filter(s =>
    `${s.trackName} ${s.artistName}`.toLowerCase().includes(q.toLowerCase())
  );
  try {
    const res = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(q)}&entity=song&limit=5&country=MX`);
    if (res.ok) {
      const data = await res.json();
      if (data && Array.isArray(data.results) && data.results.length) return data.results;
    }
  } catch {}
  return localMatches;
}

function renderSoundCapsuleHTML(song) {
  if (!song || !song.title) return '';
  const full = `${song.title} — ${song.artist || ''}`;
  const appleUrl = song.url || `https://music.apple.com/mx/search?term=${encodeURIComponent(full)}`;
  const spotUrl = `https://open.spotify.com/search/${encodeURIComponent(full)}`;
  return `
    <div class="sound-capsule">
      ${song.artwork ? `<img class="sc-art" src="${esc(song.artwork)}" alt="">` : `<span style="font-size:15px;color:var(--gold)">♪</span>`}
      <div class="sc-text">
        ${song.question ? `<span class="sc-q">${esc(song.question)}</span>` : ''}
        <span class="sc-title-track ${full.length > 34 ? 'long' : ''}">${esc(full)}</span>
      </div>
      <div style="display:flex;gap:6px;font-size:11px;flex-shrink:0">
        <a href="${esc(appleUrl)}" target="_blank" rel="noopener" style="color:var(--crimson);text-decoration:none;font-weight:600">Apple</a>
        <a href="${esc(spotUrl)}" target="_blank" rel="noopener" style="color:var(--ok);text-decoration:none;font-weight:600">Spotify</a>
      </div>
    </div>
  `;
}

function renderNotas() {
  // Stories Bar
  const sBar = $('storiesBar');
  sBar.innerHTML = '';
  (S.circle || []).forEach(ally => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'story-item';
    btn.innerHTML = `
      <div class="story-ring ${ally.sea <= 30 ? 'calm' : ''}">
        <div class="story-av">${renderAvatarHTML(ally)}</div>
        <span class="pact-badge">${ally.pactDays || 1}d</span>
      </div>
      <span class="story-name">${esc(ally.name)}</span>
    `;
    btn.onclick = () => openExternalAllyProfile(ally.id);
    sBar.appendChild(btn);
  });

  // Soft Notification Banner
  const nb = $('notifBanner');
  if (S.notifications && S.notifications.length) {
    nb.hidden = false;
    nb.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;font-size:13px"><span>✦ ${esc(S.notifications[0].txt)}</span><button type="button" class="link-toggle" id="dismissNotifBtn">Gracias</button></div>`;
    nb.querySelector('#dismissNotifBtn').onclick = () => { S.notifications.shift(); saveState(S); renderNotas(); };
  } else {
    nb.hidden = true;
  }

  // BeReal Reciprocity Check
  const unlocked = isDailyPracticeDone(S);
  $('berealBanner').hidden = unlocked;

  // Merge user's own echoes + circle echoes in clean 2-column X/Threads feed
  const feed = $('circleFeedList');
  feed.innerHTML = '';

  const allPosts = [
    ...(S.myEchoes || []).map(e => ({
      isMe: true,
      id: e.id,
      name: S.me.name || 'Tú',
      handle: S.me.handle || 'yo',
      avObj: S.me,
      echo: e.echo,
      time: e.time || 'hoy',
      song: e.song,
      openSync: e.openSync,
      reactions: e.reactions || {}
    })),
    ...(S.circle || []).map(a => ({
      isMe: false,
      allyId: a.id,
      id: 'ally_' + a.id,
      name: a.name,
      handle: a.handle,
      avObj: a,
      echo: a.echo,
      time: a.time || 'hoy',
      song: a.song,
      openSync: a.openSync,
      reactions: a.reactions || {}
    }))
  ];

  allPosts.forEach(post => {
    const blurCls = (!post.isMe && !unlocked) ? ' bereal-blur' : '';
    const card = document.createElement('article');
    card.className = 'wavy-card';
    card.innerHTML = `
      <div class="wavy-av">${renderAvatarHTML(post.avObj)}</div>
      <div>
        <div class="wavy-top">
          <div>
            <span class="wavy-author">${esc(post.name)}</span>
            <span class="wavy-handle">@${esc(post.handle)}</span>
          </div>
          <span class="wavy-handle">${esc(post.time)}</span>
        </div>
        <div class="wavy-echo${blurCls}">${esc(post.echo)}</div>
        ${(!blurCls && post.song) ? renderSoundCapsuleHTML(post.song) : ''}
        ${post.openSync ? `<button type="button" class="chip join-sync-btn" style="margin-top:6px;font-size:11.5px;border-color:var(--gold)">✦ En sintonía abierta · Unirme a respirar</button>` : ''}
        <div class="react-bar">
          <button type="button" class="react-btn ${post.reactions.acompano ? 'on' : ''}" data-r="acompano">${REACTION_SVGS.acompano}<span>Te acompaño</span></button>
          <button type="button" class="react-btn ${post.reactions.celebro ? 'on' : ''}" data-r="celebro">${REACTION_SVGS.celebro}<span>Te celebro</span></button>
          <button type="button" class="react-btn ${post.reactions.siento ? 'on' : ''}" data-r="siento">${REACTION_SVGS.siento}<span>Te siento</span></button>
        </div>
      </div>
    `;
    if (!post.isMe) {
      card.querySelector('.wavy-av').onclick = () => openExternalAllyProfile(post.allyId);
      card.querySelector('.wavy-author').onclick = () => openExternalAllyProfile(post.allyId);
    }
    const syncBtn = card.querySelector('.join-sync-btn');
    if (syncBtn) syncBtn.onclick = () => { $('coBreathModal').hidden = false; };

    card.querySelectorAll('.react-btn').forEach(rb => {
      rb.onclick = () => {
        const key = rb.dataset.r;
        post.reactions[key] = !post.reactions[key];
        rb.classList.toggle('on', post.reactions[key]);
        rb.classList.add('peek');
        setTimeout(() => rb.classList.remove('peek'), 1100);
        saveState(S);
      };
    });
    feed.appendChild(card);
  });
}

/* ── SUB-TAB 3B: ESCRITOS (41 Lecturas + 2+2 Algorithm + Hoja en Blanco) ── */
async function ensureLecturasLoaded() {
  if (lecturasData.length) return lecturasData;
  try {
    const res = await fetch(`./lecturas.json?v=${AUDIO_VER}`);
    if (res.ok) lecturasData = await res.json();
  } catch {}
  return lecturasData;
}

const TOPIC_FILTERS = {
  'Todos': () => true,
  'Con audio (25)': (l) => !!l.audioUrl,
  'Filosofía': (l) => l.mood === 'Filosofía',
  'Religión': (l) => l.mood === 'Religión',
  'Atención': (l) => ['Enfoque', 'Claridad', 'Presencia', 'Tiempo', 'Quietud'].includes(l.mood),
  'Emociones': (l) => ['Ira', 'Vacío', 'Ambivalencia', 'Impulso', 'Inquietud', 'Sensibilidad', 'Agotamiento', 'Autoestima', 'Energía'].includes(l.mood),
  'Vínculos': (l) => ['Ternura', 'Compasión', 'Vulnerabilidad', 'Desconexión', 'Nostalgia', 'Plenitud', 'Gratitud', 'Alivio', 'Asombro', 'Descanso'].includes(l.mood),
  'Sabiduría China': (l) => l.mood === 'Sabiduría China'
};

async function renderEscritos() {
  await ensureLecturasLoaded();
  document.querySelectorAll('[data-esc-mode]').forEach(b => b.classList.toggle('on', b.dataset.escMode === escritosMode));
  $('lecturaTopicRow').hidden = escritosMode !== 'all';
  $('rotateRecBtnWrap').hidden = escritosMode !== 'rec';

  const list = $('escritosList');
  list.innerHTML = '';

  if (escritosMode === 'journal') {
    if (!S.essays || !S.essays.length) {
      list.innerHTML = `<p style="font-family:var(--serif);font-size:19px;color:var(--muted);padding:20px 0">Tu cuaderno está en blanco. Toca «Hoja en blanco» arriba para escribir sin distracciones.</p>`;
      return;
    }
    S.essays.slice().reverse().forEach(es => {
      const art = document.createElement('article');
      art.className = 'med-card';
      art.innerHTML = `
        <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--muted)">
          <span>${fmtAncientDate(es.d)} · ${es.draft ? 'Borrador' : (es.pub ? 'Público en tu blog' : 'Solo para mí')}</span>
          ${es.pub && !es.draft ? `<span style="color:var(--crimson)">#/${esc(S.me.handle || 'yo')}/${esc(es.id)}</span>` : ''}
        </div>
        <h3>${esc(es.title || 'Borrador sin título')}</h3>
        <p class="has-cap">${esc(es.body)}</p>
      `;
      art.onclick = () => openBlankSheet(es.id);
      list.appendChild(art);
    });
    return;
  }

  if (escritosMode === 'all') {
    const tRow = $('lecturaTopicRow');
    tRow.innerHTML = '';
    Object.keys(TOPIC_FILTERS).forEach(t => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip' + (t === activeLecturaTopic ? ' on' : '');
      b.textContent = t;
      b.onclick = () => { activeLecturaTopic = t; renderEscritos(); };
      tRow.appendChild(b);
    });
  }

  let items = lecturasData;
  if (escritosMode === 'rec') {
    // 2+2 Curated Stay + Lift Selection tailored to user's emotions
    const ck = ensureTodayCheckin(S);
    const activeLabels = ck.emotions.map(id => (EMOTIONS.find(e => e.id === id) || {}).label);
    const matching = lecturasData.filter(l => activeLabels.includes(l.mood));
    const others = lecturasData.filter(l => !activeLabels.includes(l.mood));
    const offset = (recSeed * 4) % Math.max(1, others.length);
    items = [...matching.slice(0, 2), ...others.slice(offset, offset + 4)].slice(0, 4);
  } else {
    items = lecturasData.filter(TOPIC_FILTERS[activeLecturaTopic] || TOPIC_FILTERS.Todos);
  }

  items.forEach(l => {
    const card = document.createElement('article');
    card.className = 'med-card';
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--muted)">
        <span>${esc(l.author || 'Wavy Editorial')} · ${l.readMinutes || 4} min</span>
        <span>${l.audioUrl ? '♪ Narrado · ' : ''}${esc(l.mood || '')}</span>
      </div>
      <h3>${esc(l.title)}</h3>
      <p>${esc(l.excerpt || (l.paragraphs && l.paragraphs[0]) || '')}</p>
    `;
    card.onclick = () => openLecturaReader(l);
    list.appendChild(card);
  });
}

/* ── FULL-SCREEN LECTURA READER + 4-COLOR HIGHLIGHTER + ANTI-CHEAT CREDIT ── */
function openLecturaReader(l) {
  closeLecturaReader();
  currentReadingItem = l;
  readerOpenedAt = Date.now();
  readerMaxScroll = 0;
  readerCredited = false;

  $('readerMeta').textContent = `${l.author || 'Wavy Editorial'} · ${l.mood || 'Ensayo'} · ${l.readMinutes || 4} min`;
  $('readerTitle').textContent = l.title;

  const savedHtml = S.highlightsHtml && S.highlightsHtml[l.id];
  if (savedHtml) {
    $('readerBody').innerHTML = savedHtml;
  } else {
    $('readerBody').innerHTML = (l.paragraphs || []).map((p, idx) => {
      if (p.startsWith('## ')) return `<h2>${esc(p.slice(3))}</h2>`;
      return `<p class="${idx === 0 ? 'has-cap' : ''}">${esc(p)}</p>`;
    }).join('');
  }

  const bar = $('readerAudioBar');
  if (l.audioUrl) {
    bar.hidden = false;
    $('readerPlayBtn').textContent = '▶ Escuchar';
    $('readerAudioFill').style.width = '0%';
    $('readerAudioTime').textContent = '0:00';
    readerAudioEl = new Audio(`./${l.audioUrl}?v=${AUDIO_VER}`);
    readerAudioEl.playsInline = true;
    readerAudioEl.ontimeupdate = () => {
      if (!readerAudioEl || !readerAudioEl.duration) return;
      $('readerAudioFill').style.width = `${(readerAudioEl.currentTime / readerAudioEl.duration) * 100}%`;
      const m = Math.floor(readerAudioEl.currentTime / 60);
      const s = String(Math.floor(readerAudioEl.currentTime % 60)).padStart(2, '0');
      $('readerAudioTime').textContent = `${m}:${s}`;
    };
    readerAudioEl.onended = () => {
      $('readerPlayBtn').textContent = '▶ Escuchar';
      grantNaturalReadingCredit();
    };
  } else {
    bar.hidden = true;
  }

  $('lecturaReader').hidden = false;
}

function grantNaturalReadingCredit() {
  if (readerCredited) return;
  readerCredited = true;
  if (markPillar(S, 'reflect')) {
    showToast('Pilar Lectura sumado a tu Sol ✦');
  }
}

function checkNaturalReadingCredit(hasHighlighted = false) {
  if (readerCredited || $('lecturaReader').hidden) return;
  const sec = (Date.now() - readerOpenedAt) / 1000;
  if ((sec >= 40 && readerMaxScroll >= 0.70) || (sec >= 15 && hasHighlighted)) {
    grantNaturalReadingCredit();
  }
}

function closeLecturaReader() {
  if (readerAudioEl) {
    try { readerAudioEl.pause(); } catch {}
    readerAudioEl = null;
  }
  $('lecturaHlMenu').hidden = true;
  $('lecturaReader').hidden = true;
}

/* ── HOJA EN BLANCO (Ancient Date + Auto-Draft + Immutable Errata) ── */
function openBlankSheet(essayId = null) {
  editingEssayId = essayId;
  const existing = essayId ? (S.essays || []).find(e => e.id === essayId) : null;
  $('blankAncientDate').textContent = fmtAncientDate(existing ? existing.d : todayISO());
  $('blankTitleInp').value = existing ? existing.title : '';
  $('blankBodyInp').value = existing ? existing.body : '';
  blankIsPublic = existing ? !!existing.pub : false;
  $('blankVisBtn').textContent = blankIsPublic ? 'Público en mi blog' : 'Solo para mí';
  $('blankVisBtn').classList.toggle('on', blankIsPublic);

  const isPublishedImmutable = !!(existing && !existing.draft);
  $('blankTitleInp').readOnly = isPublishedImmutable;
  $('blankBodyInp').readOnly = isPublishedImmutable;
  $('publishBlankBtn').hidden = isPublishedImmutable;
  $('blankErrataBox').hidden = !isPublishedImmutable;
  if (isPublishedImmutable) $('blankErrataInp').value = existing.errata || '';

  $('blankSheetModal').hidden = false;
}

function closeBlankSheetWithAutoDraft() {
  const title = $('blankTitleInp').value.trim();
  const body = $('blankBodyInp').value.trim();
  const existing = editingEssayId ? S.essays.find(e => e.id === editingEssayId) : null;
  if (!existing && body.length > 3) {
    S.essays.push({
      id: 'es_' + Date.now().toString(36),
      d: todayISO(),
      title: title || 'Borrador sin título',
      body,
      errata: '',
      pub: blankIsPublic,
      draft: true
    });
    saveState(S);
    showToast('Borrador guardado automáticamente');
  } else if (existing && existing.draft) {
    existing.title = title || 'Borrador sin título';
    existing.body = body;
    existing.pub = blankIsPublic;
    saveState(S);
  }
  $('blankSheetModal').hidden = true;
  if (activeView === 'v-compania' && activeCompSub === 'escritos') renderEscritos();
}

/* ── SUB-TAB 3C: PERSONAS & LIVE DIPTYCH EXTERNAL PROFILE ── */
function renderPersonas() {
  const wrap = $('personasList');
  wrap.innerHTML = '';
  (S.circle || []).forEach(ally => {
    const row = document.createElement('div');
    row.className = 'wavy-card';
    row.style.cursor = 'pointer';
    row.innerHTML = `
      <div class="wavy-av">${renderAvatarHTML(ally)}</div>
      <div style="display:flex;justify-content:space-between;align-items:center">
        <div>
          <div class="wavy-author">${esc(ally.name)}</div>
          <div class="wavy-handle">@${esc(ally.handle)} · Pacto ${ally.pactDays || 1}d</div>
        </div>
        <span class="chip" style="font-size:11.5px">Marea ${ally.sea}% · Sol ${ally.fuel}%</span>
      </div>
    `;
    row.onclick = () => openExternalAllyProfile(ally.id);
    wrap.appendChild(row);
  });
}

function openExternalAllyProfile(allyId) {
  const ally = (S.circle || []).find(a => a.id === allyId);
  if (!ally) return;
  selectedAllyId = ally.id;
  $('extNameTitle').textContent = `${ally.name} (@${ally.handle})`;
  $('extEchoText').textContent = `«${ally.echo || 'En silencio consciente hoy.'}»`;
  $('extSongBox').innerHTML = ally.song ? renderSoundCapsuleHTML(ally.song) : '';
  $('extSeaLbl').textContent = `Marea ${ally.sea}% · ${ally.sea <= 25 ? 'Cielo despejado' : 'En regulación'}`;
  $('extSunLbl').textContent = `Sol ${ally.fuel}% · Constancia`;
  $('extProfileModal').hidden = false;

  // Live Mini-Sea + Live Mini-Sun Diptych!
  requestAnimationFrame(() => {
    if (extSeaArt) extSeaArt.stop();
    extSeaArt = new WavyOceanRenderer($('extSeaCanvas'), { mini: true, tension: ally.sea });
    extSeaArt.start();

    const sc = $('extSunCanvas');
    const rect = sc.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    sc.width = Math.round((rect.width || 160) * dpr);
    sc.height = Math.round((rect.height || 130) * dpr);
    const sctx = sc.getContext('2d');
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    paintHumanSun(sctx, rect.width || 160, rect.height || 130, {
      styleId: ally.id === 'mateo' ? 'lithograph_sun' : (ally.id === 'elena' ? 'summer_gouache' : 'aurea_gouache'),
      fuel: ally.fuel || 65,
      dayStartFuel: ally.fuel || 65,
      time: 1.8
    });
  });
}

/* ============================================================================
   VIEW 4 · CLARIDAD (ORGANIC BEZIER RIVER + MULTIDISCIPLINARY DOSSIER)
   ============================================================================ */
function renderClaridad() {
  document.querySelectorAll('[data-cwin]').forEach(b => b.classList.toggle('on', Number(b.dataset.cwin) === claridadWin));
  const an = computeNof1Analytics(S, claridadWin);
  const br = computeBreathEfficacy(S);

  $('clarityNarrative').textContent = an.narrative;
  $('kpiCalm').textContent = an.avgCalm !== null ? `${an.avgCalm}` : '—';
  $('kpiSleep').textContent = an.avgSleep !== null ? `${an.avgSleep}` : '—';
  $('kpiRhythm').textContent = an.rhythmStability !== null ? `${an.rhythmStability}%` : '—';
  $('kpiRelief').textContent = br.avgRelief !== null ? `−${br.avgRelief}` : '—';

  // Organic Single-Plane Bezier River SVG (Zero fake defaults!)
  const svg = $('clarityRiverSvg');
  const W = 540, H = 185, padX = 28, padY = 22;
  const plotW = W - padX * 2, plotH = H - padY * 2;
  const n = an.series.length;
  const xAt = (i) => padX + (n > 1 ? (i / (n - 1)) * plotW : plotW / 2);
  const yAt = (v) => padY + plotH - (Math.max(0, Math.min(10, v)) / 10) * plotH;

  const buildSmoothPath = (pts) => {
    if (pts.length < 2) return '';
    let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const xc = (pts[i][0] + pts[i + 1][0]) / 2;
      const yc = (pts[i][1] + pts[i + 1][1]) / 2;
      d += ` Q ${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)}, ${xc.toFixed(1)} ${yc.toFixed(1)}`;
    }
    const last = pts[pts.length - 1];
    d += ` T ${last[0].toFixed(1)} ${last[1].toFixed(1)}`;
    return d;
  };

  const calmPts = [];
  const sleepPts = [];
  let markersSvg = '';

  an.series.forEach((d, idx) => {
    const x = xAt(idx);
    if (d.sig && d.sig.calmScore !== null) {
      const y = yAt(d.sig.calmScore);
      calmPts.push([x, y]);
      markersSvg += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.4" fill="var(--ink)"/>`;
    }
    if (d.sig && d.sig.sleepSqs !== null) {
      const ys = yAt(d.sig.sleepSqs);
      sleepPts.push([x, ys]);
      markersSvg += `<circle cx="${x.toFixed(1)}" cy="${ys.toFixed(1)}" r="2.8" fill="var(--gold)"/>`;
    }
    if (d.sig && (d.sig.isPeriod || d.sig.workoutCount > 0)) {
      markersSvg += `<circle cx="${x.toFixed(1)}" cy="${H - 6}" r="3" fill="${d.sig.isPeriod ? 'var(--crimson)' : 'var(--ok)'}"/>`;
    }
  });

  const gridLines = [2, 5, 8].map(v => `<line x1="${padX}" y1="${yAt(v).toFixed(1)}" x2="${W - padX}" y2="${yAt(v).toFixed(1)}" stroke="var(--rule)" stroke-dasharray="2 4"/>`).join('');
  const calmPath = buildSmoothPath(calmPts);
  const sleepPath = buildSmoothPath(sleepPts);

  svg.innerHTML = `
    ${gridLines}
    ${sleepPath ? `<path d="${sleepPath}" fill="none" stroke="var(--gold)" stroke-width="2" stroke-dasharray="4 4"/>` : ''}
    ${calmPath ? `<path d="${calmPath}" fill="none" stroke="var(--ink)" stroke-width="2.4" stroke-linecap="round"/>` : ''}
    ${markersSvg}
    ${!calmPts.length && !sleepPts.length ? `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" font-family="EB Garamond, serif" font-size="16" fill="var(--muted)">Tus puntos reales aparecerán conforme registres tus días</text>` : ''}
  `;

  // Chromatic Emotion Ribbon
  const rib = $('clarityEmotionRibbon');
  rib.innerHTML = an.series.map(d => {
    const emId = d.sig && d.sig.emotions && d.sig.emotions[0];
    const em = emId ? EMOTIONS.find(e => e.id === emId) : null;
    return `<span style="flex:1;background:${em ? em.a1 : 'var(--wash)'}" title="${d.iso}"></span>`;
  }).join('');

  // 1-Tap Actionable Cross-Counterattack Plan
  const cList = $('clarityCounterList');
  cList.innerHTML = '';
  buildCrossCounterAttackPlan(S).forEach(item => {
    const row = document.createElement('div');
    row.className = 'counter-row';
    row.innerHTML = `
      <div>
        <div style="font-family:var(--serif);font-size:18px">${esc(item.title)}</div>
        <div style="font-size:12px;color:var(--muted)">${esc(item.detail)}</div>
      </div>
      <button type="button" class="btn soft sm">${esc(item.cta)}</button>
    `;
    row.querySelector('button').onclick = () => {
      if (item.action.startsWith('breath:')) {
        S.breathPattern = item.action.split(':')[1];
        saveState(S);
        switchView('v-calma', 'costa');
      } else if (item.action === 'bio:nutricion') {
        activeBioDomain = 'nutricion';
        switchView('v-cuidado', 'bienestar');
        $('bioLayer2Body').hidden = false;
        renderBienestar();
      } else if (item.action.startsWith('view:')) {
        const [, v, sub] = item.action.split(':');
        switchView(v, sub);
      }
    };
    cList.appendChild(row);
  });

  // Protector vs Drain
  $('clarityBalanceRow').innerHTML = `
    <div style="border-top:1px solid var(--rule);padding-top:8px">
      <span class="eyebrow" style="color:var(--ok)">Factor protector frecuente</span>
      <div style="margin-top:3px">${an.topProtector ? esc(an.topProtector[0]) : 'En observación'}</div>
    </div>
    <div style="border-top:1px solid var(--rule);padding-top:8px">
      <span class="eyebrow" style="color:var(--crimson)">Fuga frecuente</span>
      <div style="margin-top:3px">${an.topDrain ? esc(an.topDrain[0]) : 'Sin desgaste dominante'}</div>
    </div>
  `;

  // 24h Impulse Rhythm Bins
  $('clarityBreathMeta').textContent = `${br.count} sesiones · ${br.totalMin} min`;
  $('clarityImpulseBins').innerHTML = br.bins.map(b => `
    <div style="border-right:1px solid var(--rule);padding:4px">
      <div style="font-family:var(--serif);font-size:22px">${b.count}</div>
      <div style="font-size:10.5px;color:var(--muted)">${b.label}<br>${b.range}</div>
    </div>
  `).join('');

  $('therapistCodeInp').value = S.therapistCode || '';
}

/* ============================================================================
   YO · PUBLIC PROFILE, SOUND CAPSULE & 3D TILT PRESENCE SEALS
   ============================================================================ */
function renderPubConfigSheet() {
  $('meNameInp').value = S.me.name || '';
  $('meHandleInp').value = S.me.handle || '';
  $('meBioInp').value = S.me.bio || '';
  $('myAvatarPreview').innerHTML = renderAvatarHTML(S.me);

  // 8 Engraved Avatars
  const avGrid = $('avatarSvgGrid');
  avGrid.innerHTML = '';
  AVATARS.forEach(a => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'wavy-av' + (!S.me.customAvatar && S.me.av === a.id ? ' on' : '');
    b.style.borderColor = (!S.me.customAvatar && S.me.av === a.id) ? 'var(--ink)' : 'var(--rule)';
    b.innerHTML = a.svg;
    b.title = a.label;
    b.onclick = () => {
      S.me.customAvatar = '';
      S.me.av = a.id;
      saveState(S);
      renderPubConfigSheet();
    };
    avGrid.appendChild(b);
  });

  // 10 Soundscape Questions
  const qSel = $('scQuestionSelect');
  qSel.innerHTML = SOUND_QUESTIONS.map(q => `<option value="${esc(q)}">${esc(q)}</option>`).join('');
  if (S.soundCapsule && S.soundCapsule.question) qSel.value = S.soundCapsule.question;
  $('mySoundCapsuleBox').innerHTML = S.soundCapsule ? renderSoundCapsuleHTML(S.soundCapsule) : '';

  renderSeal3DPreview();
}

function renderSeal3DPreview() {
  const pal = SEAL_PALETTES.find(p => p.id === S.sealPalette) || SEAL_PALETTES[0];
  const card = $('sealCard3D');
  card.className = `seal-card-3d ${S.sealFormat === 'lyrics' ? 'lyrics' : 'exlibris'}`;
  card.style.background = `linear-gradient(145deg, ${pal.bg1}, ${pal.bg2})`;
  card.style.color = pal.ink;

  $('sealEditionLbl').textContent = pal.id === 'platinum' ? 'Edición Fundador No. 001' : pal.label;
  $('sealQuotePreview').textContent = `«${S.me.bio || 'Cuidando mi calma un día a la vez.'}»`;
  $('sealAuthorPreview').textContent = `${S.me.name || 'Wavy'}${S.me.handle ? ` · @${S.me.handle}` : ''}`;
  $('sealAuthorPreview').style.color = pal.acc;

  const hDay = computeHabitDayCount(S);
  $('sealStatsPreview').innerHTML = `<span>Sol ${S.fuel.toFixed(1)}%</span><span>Día ${hDay}/90</span><span>${S.soundCapsule ? `♪ ${esc(S.soundCapsule.title.slice(0, 14))}` : 'Calma'}</span>`;

  document.querySelectorAll('[data-seal-fmt]').forEach(b => b.classList.toggle('on', b.dataset.sealFmt === S.sealFormat));

  const sw = $('sealPaletteSwatches');
  sw.innerHTML = '';
  SEAL_PALETTES.forEach(p => {
    const locked = p.founder && !isProActive();
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'pal-swatch' + (p.id === S.sealPalette ? ' on' : '');
    b.style.background = `linear-gradient(135deg, ${p.bg1}, ${p.bg2})`;
    b.title = locked ? `${p.label} (Pro)` : p.label;
    b.onclick = () => {
      if (locked) { $('paywallModal').hidden = false; return; }
      S.sealPalette = p.id;
      saveState(S);
      renderSeal3DPreview();
    };
    sw.appendChild(b);
  });

  // Paint real miniature Human Sun on the 3D Seal!
  const sc = $('sealMiniSunCanvas');
  if (sc) {
    paintHumanSun(sc.getContext('2d'), 140, 140, {
      styleId: S.sunStyle,
      fuel: S.fuel,
      dayStartFuel: S.dayStartFuel,
      time: 2.2
    });
  }
}

/* ============================================================================
   PUBLIC SUBSTACK / MEDIUM HASH ROUTER (#/username & #/username/postId)
   ============================================================================ */
function checkPublicHashRoute() {
  const hash = window.location.hash || '';
  if (!hash.startsWith('#/')) {
    document.body.classList.remove('public-mode');
    $('publicReaderOverlay').hidden = true;
    return;
  }
  const parts = hash.slice(2).split('/').filter(Boolean);
  const handle = parts[0] || S.me.handle || 'espacio';
  const postId = parts[1] || '';

  document.body.classList.add('public-mode');
  $('publicReaderOverlay').hidden = false;
  const pubEssays = (S.essays || []).filter(e => e.pub && !e.draft);
  const box = $('pubContent');

  if (postId) {
    const post = pubEssays.find(e => e.id === postId) || S.essays.find(e => e.id === postId);
    if (!post) {
      box.innerHTML = `<p>Esta publicación no existe o es privada.</p>`;
      return;
    }
    box.innerHTML = `
      <div class="eyebrow">${fmtAncientDate(post.d)} · @${esc(handle)}</div>
      <h1 style="font-family:var(--serif);font-size:36px;font-weight:400;margin:8px 0 18px">${esc(post.title)}</h1>
      <div class="reader-body">${post.body.split('\n').filter(Boolean).map((p, i) => `<p class="${i === 0 ? 'has-cap' : ''}">${esc(p)}</p>`).join('')}</div>
      ${post.errata ? `<div style="margin-top:24px;padding-top:12px;border-top:1px solid var(--rule);font-size:13px;color:var(--muted)"><strong>Nota posterior:</strong> ${esc(post.errata)}</div>` : ''}
    `;
  } else {
    box.innerHTML = `
      <div style="display:flex;align-items:center;gap:12px;padding-bottom:18px;border-bottom:1px solid var(--rule);margin-bottom:18px">
        <div class="wavy-av" style="width:52px;height:52px">${renderAvatarHTML(S.me)}</div>
        <div>
          <h2 style="font-family:var(--serif);font-size:26px;font-weight:400;margin:0">${esc(S.me.name || handle)}</h2>
          <div style="font-size:13px;color:var(--muted)">@${esc(handle)} · ${esc(S.me.bio || '')}</div>
        </div>
      </div>
      ${S.soundCapsule ? renderSoundCapsuleHTML(S.soundCapsule) : ''}
      <div style="margin-top:16px">
        ${pubEssays.length ? pubEssays.map(e => `
          <article class="med-card" onclick="window.location.hash='#/${esc(handle)}/${esc(e.id)}'">
            <div class="eyebrow">${fmtAncientDate(e.d)}</div>
            <h3>${esc(e.title)}</h3>
            <p>${esc(e.body)}</p>
          </article>
        `).join('') : `<p style="font-family:var(--serif);font-size:18px;color:var(--muted)">Aún no hay ensayos marcados como públicos.</p>`}
      </div>
    `;
  }
}

/* ============================================================================
   DAY-1 SPLASH & DEEP-LINK PACT HANDLER (?pact=usuario)
   ============================================================================ */
function runWelcomeSplash(force = false) {
  if (S.splashSeen && !force) {
    if (!S.onboardingDone) openOnboardingSheet();
    return;
  }
  const ov = $('wavySplashOverlay');
  const sea = $('wavySplashSea');
  ov.hidden = false;

  let holding = false;
  let expand = 0.2;
  let breaths = 0;
  let reachedPeak = false;
  let running = true;
  const t0 = performance.now();

  const finishSplash = () => {
    if (!running) return;
    running = false;
    ov.hidden = true;
    S.splashSeen = true;
    saveState(S);
    if (!S.onboardingDone) openOnboardingSheet();
  };

  $('splashSkipBtn').onclick = finishSplash;
  ov.onpointerdown = (e) => {
    if (e.target.id === 'splashSkipBtn') return;
    holding = true;
    $('splashCue').textContent = 'Inhala lento…';
  };
  ov.onpointerup = () => {
    holding = false;
    if (reachedPeak) {
      breaths++;
      reachedPeak = false;
      $('splashDots').textContent = breaths === 1 ? '● ○' : '● ●';
      if (breaths >= 2) {
        $('splashCue').textContent = 'Bienvenido a tu calma';
        setTimeout(finishSplash, 650);
        return;
      }
    }
    $('splashCue').textContent = 'Suelta suave…';
  };

  let prev = t0;
  const loop = (now) => {
    if (!running) return;
    const dt = Math.min(0.05, (now - prev) / 1000);
    prev = now;
    expand = holding ? Math.min(1, expand + dt * 0.45) : Math.max(0.18, expand - dt * 0.35);
    if (expand > 0.78) reachedPeak = true;
    renderSplashSeaRings(sea, expand, (now - t0) / 1000);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

function openOnboardingSheet() {
  $('obNameInp').value = S.me.name || '';
  $('obHandleInp').value = S.me.handle || '';
  const grid = $('obHabitGrid');
  grid.innerHTML = '';
  HABITS.slice(0, 6).forEach(h => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip' + (h.id === S.habitId ? ' on' : '');
    b.textContent = h.label;
    b.onclick = () => { S.habitId = h.id; openOnboardingSheet(); };
    grid.appendChild(b);
  });
  $('onboardingSheet').hidden = false;
}

function checkDeepLinkPact() {
  try {
    const params = new URLSearchParams(window.location.search);
    const pactHandle = (params.get('pact') || '').trim().replace(/^@/, '');
    if (pactHandle && !S.circle.some(a => a.handle === pactHandle)) {
      S.circle.unshift({
        id: 'pact_' + pactHandle,
        name: pactHandle.charAt(0).toUpperCase() + pactHandle.slice(1),
        handle: pactHandle,
        av: 'paloma',
        sea: Number(params.get('sea')) || 22,
        fuel: 62,
        pactDays: 1,
        calm: true,
        openSync: false,
        echo: 'Vinculados en calma a través de Pacto Wavy.',
        time: 'ahora',
        song: null,
        reactions: {}
      });
      saveState(S);
      showToast(`Pacto vinculado con @${pactHandle} ✦`);
    }
  } catch {}
}

/* ============================================================================
   WIRE ALL INTERACTIVE EVENTS (100% Verified, Zero Dead Listeners)
   ============================================================================ */
function bindAllEvents() {
  // Bottom Nav + Re-tap scroll to top
  document.querySelectorAll('#bnav .bnav-btn').forEach(btn => {
    btn.onclick = () => {
      if (activeView === btn.dataset.view) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        switchView(btn.dataset.view);
      }
    };
  });

  // Sub-tabs
  document.querySelectorAll('[data-cuidado-sub]').forEach(t => {
    t.onclick = () => { activeCuidadoSub = t.dataset.cuidadoSub; renderCuidado(); };
  });
  document.querySelectorAll('[data-calma-sub]').forEach(t => {
    t.onclick = () => { activeCalmaSub = t.dataset.calmaSub; renderCalma(); };
  });
  document.querySelectorAll('[data-comp-sub]').forEach(t => {
    t.onclick = () => { activeCompSub = t.dataset.compSub; renderCompania(); };
  });

  // Masthead actions
  $('mastheadHelpBtn').onclick = () => {
    const subKey = activeView === 'v-cuidado' ? activeCuidadoSub : (activeView === 'v-calma' ? activeCalmaSub : (activeView === 'v-compania' ? activeCompSub : 'main'));
    const g = HELP_GUIDES[`${activeView}:${subKey}`] || HELP_GUIDES['v-cuidado:bienestar'];
    $('helpModalTitle').textContent = g.title;
    $('helpModalBody').innerHTML = g.items.map(([h, p]) => `
      <div style="padding-bottom:10px;border-bottom:1px solid var(--rule)">
        <div style="font-weight:600;margin-bottom:3px">${esc(h)}</div>
        <div style="font-size:13px;color:var(--muted)">${esc(p)}</div>
      </div>
    `).join('');
    $('helpModal').hidden = false;
  };
  $('mastheadMeBtn').onclick = () => { renderPubConfigSheet(); $('pubConfigSheet').hidden = false; };
  $('mastheadSettingsBtn').onclick = () => { applyAtmosphere(); $('settingsSheet').hidden = false; };
  $('mastheadBrand').onclick = () => { applyAtmosphere(); $('settingsSheet').hidden = false; };

  // Onboarding
  $('obBioFemaleBtn').onclick = () => { S.bioMode = 'female'; $('obBioFemaleBtn').classList.add('on'); $('obBioMaleBtn').classList.remove('on'); };
  $('obBioMaleBtn').onclick = () => { S.bioMode = 'male'; $('obBioMaleBtn').classList.add('on'); $('obBioFemaleBtn').classList.remove('on'); };
  $('obStartBtn').onclick = () => {
    if (!$('obConsentChk').checked) { showToast('Acepta el aviso de privacidad local para continuar'); return; }
    S.me.name = $('obNameInp').value.trim() || 'Mi espacio';
    S.me.handle = ($('obHandleInp').value.trim() || S.me.name).toLowerCase().replace(/[^a-z0-9._-]/g, '');
    S.onboardingDone = true;
    S.splashSeen = true;
    saveState(S);
    if (S.me.handle) p2p.initPeer(S.me.handle);
    $('onboardingSheet').hidden = true;
    renderCuidado();
    showToast(`Bienvenido, ${S.me.name}`);
  };

  // Bienestar: 19 Emotions + 3D Flip + Gems + Stories
  $('moodMoreToggle').onclick = () => {
    const more = $('moodMoreGrid');
    more.hidden = !more.hidden;
    $('moodMoreToggle').textContent = more.hidden ? 'Más matices (13) ▾' : 'Menos matices ▴';
  };
  $('moodFlipToBackBtn').onclick = () => {
    $('moodFlipInner').classList.add('flipped');
    const c = ensureTodayCheckin(S);
    requestAnimationFrame(() => {
      renderMoodAuraPoster($('moodMapCanvas'), c.emotions);
      renderMoodStickers(c);
    });
  };
  $('moodFlipToFrontBtn').onclick = () => $('moodFlipInner').classList.remove('flipped');

  $('openGemTrayBtn').onclick = () => {
    const gGrid = $('gemCatalogGrid');
    gGrid.innerHTML = '';
    GEM_STICKERS.forEach(g => {
      const b = document.createElement('button');
      b.type = 'button';
      b.style.cssText = 'border:1px solid var(--rule);background:transparent;border-radius:12px;padding:8px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px';
      b.innerHTML = `<div style="width:32px;height:32px">${g.svg}</div><span style="font-size:9.5px;color:var(--muted)">${esc(g.label)}</span>`;
      b.onclick = () => {
        const c = ensureTodayCheckin(S);
        c.stickers.push({ id: g.id, x: 0.3 + Math.random() * 0.4, y: 0.3 + Math.random() * 0.35 });
        saveState(S);
        $('gemTrayModal').hidden = true;
        renderMoodStickers(c);
      };
      gGrid.appendChild(b);
    });
    $('gemTrayModal').hidden = false;
  };
  $('shareMoodStoriesBtn').onclick = async () => {
    showToast('Generando lámina Stories 1080×1920…');
    await exportMoodStoriesPNG(S, ensureTodayCheckin(S), GEM_STICKERS);
  };

  // Sleep & Wake & Layer 2 Biopsychosocial
  $('sleepSqsRange').oninput = (e) => {
    const c = ensureTodayCheckin(S);
    c.sleepSqs = Number(e.target.value);
    $('sleepSqsVal').textContent = `${c.sleepSqs} / 10`;
    saveState(S);
    markPillar(S, 'care');
  };
  $('wakeTimeInp').onchange = (e) => {
    const [h, m] = (e.target.value || '07:30').split(':').map(Number);
    const c = ensureTodayCheckin(S);
    c.wakeMin = h * 60 + m;
    saveState(S);
  };
  $('bioLayer2Toggle').onclick = () => {
    $('bioLayer2Body').hidden = !$('bioLayer2Body').hidden;
  };
  $('bioNoteInp').onchange = (e) => {
    const c = ensureTodayCheckin(S);
    c.note = e.target.value.trim();
    saveState(S);
    showToast('Nota del día guardada');
  };

  // Female Cycle & Male Calisthenics
  $('cycleGoalSelect').onchange = (e) => {
    S.cycle.goal = e.target.value;
    saveState(S);
    renderFemaleCycleModule(computeCycleInfo(S));
  };
  $('logPeriodTodayBtn').onclick = () => {
    const iso = todayISO();
    const idx = S.cycle.periodDays.indexOf(iso);
    if (idx >= 0) S.cycle.periodDays.splice(idx, 1);
    else S.cycle.periodDays.push(iso);
    S.cycle.periodDays.sort();
    saveState(S);
    renderFemaleCycleModule(computeCycleInfo(S));
  };
  $('cycleCalToggle').onclick = () => {
    $('cycleCalBody').hidden = !$('cycleCalBody').hidden;
    if (!$('cycleCalBody').hidden) renderCycleMonthlyGrid(computeCycleInfo(S));
  };
  $('calPrevBtn').onclick = () => { calMonthOffset--; renderCycleMonthlyGrid(computeCycleInfo(S)); };
  $('calNextBtn').onclick = () => { calMonthOffset++; renderCycleMonthlyGrid(computeCycleInfo(S)); };

  $('maleGoalSelect').onchange = (e) => { S.maleGoal = e.target.value; saveState(S); };
  $('caliPlanToggle').onclick = () => {
    const open = $('caliDayTabs').hidden;
    $('caliDayTabs').hidden = !open;
    $('caliCalBody').hidden = !open;
    renderMaleCalisthenicsModule();
  };

  // Hábito: Privacy Eye, Custom Habit, Quote Swipe, Spirit Modal, ICS & SOS
  $('habitEyeBtn').onclick = () => {
    S.habitPrivacyBlur = !S.habitPrivacyBlur;
    saveState(S);
    renderHabito();
  };
  $('habitPickerToggle').onclick = () => {
    $('habitPickerDrawer').hidden = !$('habitPickerDrawer').hidden;
  };
  $('addCustomHabitBtn').onclick = () => {
    const lbl = $('customHabitInp').value.trim();
    if (!lbl) return;
    const id = 'cust_' + Date.now().toString(36);
    S.customHabits.push({ id, label: lbl, icon: 'sprout', stages: HABITS[0].stages });
    S.habitId = id;
    $('customHabitInp').value = '';
    saveState(S);
    $('habitPickerDrawer').hidden = true;
    renderHabito();
  };

  // Horizontal touch swipe on #sigBox
  let sigStartX = 0;
  $('sigBox').addEventListener('pointerdown', (e) => { sigStartX = e.clientX; });
  $('sigBox').addEventListener('pointerup', (e) => {
    const dx = e.clientX - sigStartX;
    if (Math.abs(dx) > 36) {
      selectedMilestoneDay = null;
      quoteIndex += dx < 0 ? 1 : -1;
      renderHabitWisdom(getActiveHabit(S), computeHabitDayCount(S));
    }
  });

  $('openSpiritModalBtn').onclick = () => {
    const grid = $('spiritLinesGrid');
    grid.innerHTML = '';
    Object.entries(SPIRIT_LINES).forEach(([k, obj]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip' + (S.spiritLines.includes(k) ? ' on' : '');
      b.textContent = obj.label;
      b.onclick = () => {
        const i = S.spiritLines.indexOf(k);
        if (i >= 0 && S.spiritLines.length > 1) S.spiritLines.splice(i, 1);
        else if (i < 0) S.spiritLines.push(k);
        saveState(S);
        $('openSpiritModalBtn').click();
        renderHabito();
      };
      grid.appendChild(b);
    });
    $('spiritModal').hidden = false;
  };

  $('exportIcsBtn').onclick = () => {
    const br = computeBreathEfficacy(S);
    const alertH = (br.peakBin && br.peakBin.count > 0) ? br.peakBin.hourAlert : 21;
    const dt = new Date();
    dt.setHours(alertH, 0, 0, 0);
    const pad = (n) => String(n).padStart(2, '0');
    const stamp = `${dt.getFullYear()}${pad(dt.getMonth() + 1)}${pad(dt.getDate())}T${pad(alertH)}0000`;
    const ics = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Wavy//Calma//ES',
      'BEGIN:VEVENT', `DTSTART:${stamp}`, 'RRULE:FREQ=DAILY',
      `SUMMARY:Pausa de calma Wavy · ${getActiveHabit(S).label}`,
      'DESCRIPTION:Un minuto de respiración protege tu acuerdo de hoy.',
      'END:VEVENT', 'END:VCALENDAR'
    ].join('\r\n');
    const blob = new Blob([ics], { type: 'text/calendar' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'wavy-pausa-diaria.ics';
    a.click();
  };

  $('resetHabitStreakBtn').onclick = () => {
    if (Date.now() < resetArmedUntil) {
      S.habitStartDate = todayISO();
      S.habitDaysOffset = 0;
      resetArmedUntil = 0;
      $('resetHabitStreakBtn').textContent = 'Reiniciar conteo';
      saveState(S);
      renderHabito();
      showToast('Conteo reiniciado sin juicio · Día 1');
    } else {
      resetArmedUntil = Date.now() + 3500;
      $('resetHabitStreakBtn').textContent = '¿Seguro? Toca otra vez';
      setTimeout(() => { if ($('resetHabitStreakBtn')) $('resetHabitStreakBtn').textContent = 'Reiniciar conteo'; }, 3600);
    }
  };

  // SOS Rescue: 2nd-Person Care Synthesis + User's Own Last Diary Quote + Instant 4-2-8!
  $('sosLaunchBtn').onclick = () => {
    const reasons = (S.whyAnchors && S.whyAnchors.length) ? S.whyAnchors.slice(0, 2).join(' y ').toLowerCase() : 'tu paz interior';
    const lastEssay = (S.essays || []).slice(-1)[0];
    const diaryQuote = lastEssay && lastEssay.body ? ` Recuerda lo que escribiste: «${lastEssay.body.slice(0, 75)}${lastEssay.body.length > 75 ? '…' : ''}»` : '';
    $('sosPersonalText').textContent = `Pausa conmigo${S.me.name ? `, ${S.me.name}` : ''}: sostener este momento protege directamente ${reasons}.${diaryQuote}`;
    $('sosActiveBanner').hidden = false;

    // Emotion-aware smart pattern routing
    const ck = ensureTodayCheckin(S);
    const routedPat = ck.emotions.includes('ira') ? '4-4-4-4' : '4-2-8';
    S.seaTension = Math.max(S.seaTension, 68);
    S.triggers.push({ ts: Date.now(), d: todayISO(), hour: new Date().getHours(), intensity: 7 });
    saveState(S);

    switchView('v-calma', 'costa');
    startOrToggleBreathing(true, routedPat);
  };

  // Coast Controls, Tactile Hold, Wim Hof Escape & Fullscreen
  $('coastPlayBtn').onclick = () => startOrToggleBreathing(false);
  $('coastStopBtn').onclick = () => stopBreathingClean(true);
  $('dockPatternBtn').onclick = () => openCoastPopover('pattern');
  $('dockSoundBtn').onclick = () => openCoastPopover('sound');
  $('dockDurBtn').onclick = () => openCoastPopover('dur');
  $('dockSyncBtn').onclick = () => { $('coBreathModal').hidden = false; };

  $('coastModeBadge').onclick = () => {
    S.breathMode = S.breathMode === 'tactile' ? 'auto' : 'tactile';
    saveState(S);
    renderCostaView();
  };

  const toggleStageFullscreen = (stageEl) => {
    const entering = !stageEl.classList.contains('is-fs');
    document.querySelectorAll('.art-stage').forEach(s => s.classList.remove('is-fs'));
    document.body.classList.toggle('art-fullscreen', entering);
    stageEl.classList.toggle('is-fs', entering);
    if (entering && stageEl.requestFullscreen) stageEl.requestFullscreen().catch(() => {});
    else if (!entering && document.fullscreenElement) document.exitFullscreen().catch(() => {});
  };
  $('coastFsBtn').onclick = () => toggleStageFullscreen($('coastStage'));
  $('sunFsBtn').onclick = () => toggleStageFullscreen($('sunStage'));

  // Ocean Canvas Pointer: Tactile Hold + Co-Breathing Sync + Wim Hof Early-Tap Escape!
  $('oceanCanvas').addEventListener('pointerdown', () => {
    if (audio.running && audio.skipHoldToRecovery()) {
      showToast('Inhalación de recuperación activada');
      return;
    }
    myFingerDown = true;
    audio.setTactileHold(true);
    p2p.send('finger', { down: true });
    updateCoBreathSyncUI();
  });
  const releaseOceanFinger = () => {
    if (!myFingerDown) return;
    myFingerDown = false;
    audio.setTactileHold(false);
    p2p.send('finger', { down: false });
    updateCoBreathSyncUI();
  };
  window.addEventListener('pointerup', releaseOceanFinger);
  window.addEventListener('pointercancel', releaseOceanFinger);

  $('seaTensionRange').oninput = (e) => {
    S.seaTension = Number(e.target.value);
    if (oceanArt) oceanArt.setTension(S.seaTension);
    $('seaTensionVal').textContent = `${S.seaTension}% · ${S.seaTension <= 25 ? 'Sereno' : (S.seaTension <= 60 ? 'Oleaje medio' : 'Agitado')}`;
    saveState(S);
  };

  // Post-Breath Relief Modal
  $('postTensionRange').oninput = (e) => { $('postTensionVal').textContent = e.target.value; };
  document.querySelectorAll('#postOriginChips .chip').forEach(c => {
    c.onclick = () => {
      postOriginPicked = c.dataset.orig;
      document.querySelectorAll('#postOriginChips .chip').forEach(x => x.classList.toggle('on', x === c));
    };
  });
  $('savePostBreathBtn').onclick = () => {
    const post = Number($('postTensionRange').value);
    S.seaTension = post * 10;
    if (oceanArt) oceanArt.setTension(S.seaTension);
    S.breathSessions.push({
      ts: Date.now(),
      d: todayISO(),
      pat: (lastBreathSessionMeta && lastBreathSessionMeta.pat) || 'Calma 4·6',
      sec: (lastBreathSessionMeta && lastBreathSessionMeta.sec) || 120,
      pre: (lastBreathSessionMeta && typeof lastBreathSessionMeta.pre === 'number') ? lastBreathSessionMeta.pre : 5,
      post,
      origin: postOriginPicked
    });
    saveState(S);
    $('postBreathModal').hidden = true;
    renderCostaView();
    showToast('Sesión guardada en tu Claridad');
  };

  // Constancia (6 Suns, Ayer <-> Hoy, 90d Trailer & Dev Scrubber)
  $('sunCompareBtn').onclick = () => {
    if (!sunArt) return;
    sunArt.compareYesterday = !sunArt.compareYesterday;
    $('sunCompareBtn').classList.toggle('on', sunArt.compareYesterday);
    renderSunView();
  };
  $('sunGalleryToggleBtn').onclick = () => {
    $('sunGalleryDrawer').hidden = !$('sunGalleryDrawer').hidden;
  };
  $('sunTrailerBtn').onclick = () => {
    if (!sunArt) return;
    cancelAnimationFrame(sunTrailerRaf);
    const savedFuel = S.fuel;
    const tStart = performance.now();
    const dur = 11500;
    const step = (now) => {
      const p = Math.min(1, (now - tStart) / dur);
      const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      const tempFuel = 5 + 95 * eased;
      sunArt.setState({ fuel: tempFuel });
      const piece = Math.min(90, Math.max(1, Math.ceil(eased * 90)));
      $('sunPctBig').textContent = `${tempFuel.toFixed(1)}%`;
      $('sunPieceSub').textContent = `Viaje 90d · Pieza ${piece} de 90`;
      if (p < 1) {
        sunTrailerRaf = requestAnimationFrame(step);
      } else {
        setTimeout(() => {
          sunArt.setState({ fuel: savedFuel });
          renderSunView();
        }, 2600);
      }
    };
    sunTrailerRaf = requestAnimationFrame(step);
  };

  document.querySelectorAll('[data-dev-fuel]').forEach(b => {
    b.onclick = () => { S.fuel = Number(b.dataset.devFuel); saveState(S); renderSunView(true); };
  });
  $('devFuelScrub').oninput = (e) => {
    S.fuel = Number(e.target.value);
    saveState(S);
    renderSunView();
  };

  // Compañía -> Notas (Curtain + Song Search + Echo Publish)
  $('feedCurtainPull').onclick = () => {
    $('feedCurtainDrawer').hidden = !$('feedCurtainDrawer').hidden;
  };
  let songTimer = 0;
  $('noteSongSearchInp').oninput = (e) => {
    clearTimeout(songTimer);
    const q = e.target.value;
    songTimer = setTimeout(async () => {
      const box = $('noteSongResults');
      if (q.trim().length < 2) { box.innerHTML = ''; return; }
      const list = await searchSongs(q);
      box.innerHTML = '';
      list.forEach(s => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'chip';
        b.style.justifyContent = 'flex-start';
        b.textContent = `♪ ${s.trackName} — ${s.artistName}`;
        b.onclick = () => {
          pickedNoteSong = { title: s.trackName, artist: s.artistName, artwork: s.artworkUrl100 || '', url: s.trackViewUrl || '' };
          box.innerHTML = '';
          $('noteSongSearchInp').value = '';
          $('noteSongPicked').hidden = false;
          $('noteSongPicked').textContent = `Canción adjunta: ${pickedNoteSong.title} — ${pickedNoteSong.artist}`;
        };
        box.appendChild(b);
      });
    }, 260);
  };

  $('publishEchoBtn').onclick = () => {
    const txt = $('echoInp').value.trim();
    if (!txt && !pickedNoteSong) { showToast('Escribe una línea o elige una canción'); return; }
    S.myEchoes.unshift({
      id: 'ec_' + Date.now().toString(36),
      echo: txt || 'Compartió una melodía en calma.',
      time: 'ahora',
      song: pickedNoteSong,
      openSync: $('echoOpenSyncChk').checked,
      reactions: {}
    });
    $('echoInp').value = '';
    pickedNoteSong = null;
    $('noteSongPicked').hidden = true;
    $('echoOpenSyncChk').checked = false;
    $('feedCurtainDrawer').hidden = true;
    saveState(S);
    if (markPillar(S, 'note')) showToast('Nota compartida · Tu Sol suma luz ✦');
    renderNotas();
  };

  // Escritos, Hoja en Blanco & 4-Color Highlighter
  document.querySelectorAll('[data-esc-mode]').forEach(b => {
    b.onclick = () => { escritosMode = b.dataset.escMode; renderEscritos(); };
  });
  $('rotateLecturasBtn').onclick = () => { recSeed++; renderEscritos(); };
  $('openBlankSheetBtn').onclick = () => openBlankSheet(null);
  $('closeBlankSheetBtn').onclick = closeBlankSheetWithAutoDraft;
  $('blankVisBtn').onclick = () => {
    blankIsPublic = !blankIsPublic;
    $('blankVisBtn').textContent = blankIsPublic ? 'Público en mi blog' : 'Solo para mí';
    $('blankVisBtn').classList.toggle('on', blankIsPublic);
  };
  $('publishBlankBtn').onclick = () => {
    const title = $('blankTitleInp').value.trim();
    const body = $('blankBodyInp').value.trim();
    if (!title) {
      $('blankTitleInp').classList.remove('pulse-alert');
      void $('blankTitleInp').offsetWidth;
      $('blankTitleInp').classList.add('pulse-alert');
      $('blankTitleInp').focus();
      return;
    }
    if (body.length < 5) { showToast('Escribe unas líneas antes de publicar'); return; }
    if (editingEssayId) {
      const ex = S.essays.find(e => e.id === editingEssayId);
      if (ex) { ex.title = title; ex.body = body; ex.pub = blankIsPublic; ex.draft = false; }
    } else {
      S.essays.push({ id: 'es_' + Date.now().toString(36), d: todayISO(), title, body, errata: '', pub: blankIsPublic, draft: false });
    }
    saveState(S);
    markPillar(S, 'reflect');
    $('blankSheetModal').hidden = true;
    escritosMode = 'journal';
    renderEscritos();
    showToast('Escrito publicado en tu cuaderno');
  };
  $('saveErrataBtn').onclick = () => {
    const ex = S.essays.find(e => e.id === editingEssayId);
    if (ex) {
      ex.errata = $('blankErrataInp').value.trim();
      saveState(S);
      showToast('Nota de corrección guardada');
    }
  };

  // Lectura Reader Events + 4-Color Liquid-Glass Highlighter
  $('readerBackBtn').onclick = closeLecturaReader;
  $('readerPlayBtn').onclick = () => {
    if (!readerAudioEl) return;
    if (readerAudioEl.paused) {
      if (audio.running) stopBreathingClean(false);
      readerAudioEl.play().catch(() => {});
      $('readerPlayBtn').textContent = '❚❚ Pausar';
    } else {
      readerAudioEl.pause();
      $('readerPlayBtn').textContent = '▶ Escuchar';
    }
  };
  $('readerShareCircleBtn').onclick = () => {
    if (!currentReadingItem) return;
    closeLecturaReader();
    switchView('v-compania', 'notas');
    $('feedCurtainDrawer').hidden = false;
    $('echoInp').value = `Leyendo «${currentReadingItem.title}» en Wavy.`;
  };

  $('lecturaReader').addEventListener('scroll', (e) => {
    const el = e.target;
    const max = Math.max(1, el.scrollHeight - el.clientHeight);
    readerMaxScroll = Math.max(readerMaxScroll, el.scrollTop / max);
    checkNaturalReadingCredit(false);
  });

  document.addEventListener('selectionchange', () => {
    if ($('lecturaReader').hidden) return;
    const sel = window.getSelection();
    const hasText = sel && !sel.isCollapsed && sel.toString().trim().length > 2 && $('readerBody').contains(sel.anchorNode);
    $('lecturaHlMenu').hidden = !hasText;
  });

  document.querySelectorAll('#lecturaHlMenu .hl-dot').forEach(dot => {
    dot.onclick = () => {
      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return;
      const range = sel.getRangeAt(0);
      if (!$('readerBody').contains(range.commonAncestorContainer)) return;
      const mark = document.createElement('mark');
      mark.className = 'wavy-hl';
      mark.style.background = dot.dataset.hl;
      try {
        range.surroundContents(mark);
        sel.removeAllRanges();
        $('lecturaHlMenu').hidden = true;
        if (currentReadingItem) {
          S.highlightsHtml[currentReadingItem.id] = $('readerBody').innerHTML;
          saveState(S);
          checkNaturalReadingCredit(true);
        }
      } catch {
        showToast('Selecciona dentro de un mismo párrafo para subrayar');
      }
    };
  });

  $('clearHlBtn').onclick = () => {
    if (!currentReadingItem) return;
    delete S.highlightsHtml[currentReadingItem.id];
    saveState(S);
    openLecturaReader(currentReadingItem);
  };

  // Personas, External Diptych & Directory
  $('openDirectoryBtn').onclick = () => { $('directoryModal').hidden = false; };
  $('dirAddAllyBtn').onclick = () => {
    const nm = $('dirAllyNameInp').value.trim();
    const hd = $('dirAllyHandleInp').value.trim().replace(/^@/, '').toLowerCase();
    if (!nm) { showToast('Escribe el nombre de tu aliado'); return; }
    S.circle.unshift({
      id: 'ally_' + Date.now().toString(36),
      name: nm,
      handle: hd || nm.toLowerCase().replace(/\s+/g, '.'),
      av: 'colinas',
      sea: 24,
      fuel: 56,
      pactDays: 1,
      calm: true,
      openSync: false,
      echo: 'Recién vinculado a tu círculo de calma.',
      time: 'hoy',
      song: null,
      reactions: {}
    });
    if (hd) p2p.connectToAlly(hd);
    $('dirAllyNameInp').value = '';
    $('dirAllyHandleInp').value = '';
    saveState(S);
    $('directoryModal').hidden = true;
    renderCompania();
    showToast(`${nm} vinculado a tu círculo`);
  };

  const buildPactInviteUrl = () => {
    const base = window.location.origin + window.location.pathname;
    return `${base}?pact=${encodeURIComponent(S.me.handle || S.me.name || 'aliado')}&sea=${S.seaTension}`;
  };
  $('shareWhatsappPactBtn').onclick = () => {
    const txt = `Te invito a mi círculo silencioso en Wavy para cuidar nuestra calma juntos: ${buildPactInviteUrl()}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(txt)}`, '_blank', 'noopener');
  };
  $('copyPactLinkBtn').onclick = () => {
    navigator.clipboard?.writeText(buildPactInviteUrl());
    showToast('Enlace de Pacto copiado');
  };

  $('extShieldSunBtn').onclick = () => {
    const ally = S.circle.find(a => a.id === selectedAllyId);
    if (!ally) return;
    p2p.send('shield', { fromName: S.me.name || 'Tu aliado' });
    showToast(`Sostuviste el Sol de ${ally.name} hoy ✦`);
    $('extProfileModal').hidden = true;
  };
  $('extClearSkyBtn').onclick = () => {
    const ally = S.circle.find(a => a.id === selectedAllyId);
    if (!ally) return;
    ally.sea = Math.max(8, ally.sea - 14);
    p2p.send('clearsky', { fromName: S.me.name || 'Tu aliado' });
    saveState(S);
    openExternalAllyProfile(ally.id);
    showToast(`Enviaste calma al cielo de ${ally.name}`);
  };
  $('extCoBreathBtn').onclick = () => {
    $('extProfileModal').hidden = true;
    switchView('v-calma', 'costa');
    $('coBreathModal').hidden = false;
  };

  // Co-Breathing Modal
  $('startCoBreathNowBtn').onclick = () => {
    $('coBreathModal').hidden = true;
    S.breathMode = 'tactile';
    saveState(S);
    switchView('v-calma', 'costa');
    startOrToggleBreathing(false);
    showToast('Mantengan presionado el mar al inhalar juntos');
  };
  $('sendVigilGiftBtn').onclick = () => {
    p2p.send('vigil', { fromName: S.me.name || 'Tu aliado' });
    S.vigilHaloUntil = Date.now() + 86400000;
    S.sunShieldDate = todayISO();
    S.sunShieldBy = 'Vigilia compartida';
    saveState(S);
    $('coBreathModal').hidden = true;
    showToast('Vela de Vigilia ofrendada · Escudo activo 24h sin alterar tus 90 días');
  };

  // Claridad & Clinical Bridges
  document.querySelectorAll('[data-cwin]').forEach(b => {
    b.onclick = () => { claridadWin = Number(b.dataset.cwin); renderClaridad(); };
  });
  $('copyClinicalSummaryBtn').onclick = () => {
    const txt = buildSessionSummaryText(S);
    navigator.clipboard?.writeText(txt);
    showToast('Síntesis copiada al portapapeles para tu especialista');
  };
  $('printSpecialistReportBtn').onclick = () => {
    const html = buildSpecialistReportHTML(S);
    const w = window.open('', '_blank');
    if (w) {
      w.document.open();
      w.document.write(html);
      w.document.close();
      setTimeout(() => w.print(), 350);
    }
  };
  $('saveTherapistCodeBtn').onclick = () => {
    S.therapistCode = $('therapistCodeInp').value.trim().toUpperCase();
    saveState(S);
    showToast(S.therapistCode ? `Vinculado con código ${S.therapistCode}` : 'Código eliminado');
  };

  // WHO-5 Modal
  $('openWho5Btn').onclick = () => {
    const wrap = $('who5FormList');
    wrap.innerHTML = '';
    WHO5_ITEMS.forEach((item, idx) => {
      const div = document.createElement('div');
      div.innerHTML = `
        <div style="font-size:14px;margin-bottom:6px">${idx + 1}. ${esc(item)}</div>
        <select class="line-input who5-sel" style="font-size:13.5px">
          ${WHO5_SCALE.map(s => `<option value="${s.v}" ${s.v === 3 ? 'selected' : ''}>${s.v} — ${esc(s.l)}</option>`).join('')}
        </select>
      `;
      wrap.appendChild(div);
    });
    $('who5Modal').hidden = false;
  };
  $('saveWho5Btn').onclick = () => {
    const vals = Array.from(document.querySelectorAll('.who5-sel')).map(s => Number(s.value));
    const res = computeWho5Score(vals);
    if (res) {
      S.who5Logs.push({ d: todayISO(), raw: res.raw, pct: res.pct });
      saveState(S);
      $('who5Modal').hidden = true;
      renderClaridad();
      showToast(`Índice OMS WHO-5 registrado: ${res.pct}/100`);
    }
  };

  // Yo / Public Config / 3D Tilt Seal
  $('meNameInp').oninput = (e) => { S.me.name = e.target.value; saveState(S); renderSeal3DPreview(); };
  $('meHandleInp').oninput = (e) => { S.me.handle = e.target.value.toLowerCase().replace(/[^a-z0-9._-]/g, ''); saveState(S); renderSeal3DPreview(); };
  $('meBioInp').oninput = (e) => { S.me.bio = e.target.value; saveState(S); renderSeal3DPreview(); };

  $('avatarFileInp').onchange = (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 256;
      const side = Math.min(img.width, img.height);
      c.getContext('2d').drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 256, 256);
      S.me.customAvatar = c.toDataURL('image/jpeg', 0.86);
      saveState(S);
      renderPubConfigSheet();
    };
    img.src = URL.createObjectURL(f);
  };
  $('clearCustomAvatarBtn').onclick = () => { S.me.customAvatar = ''; saveState(S); renderPubConfigSheet(); };
  $('openMyPublicBlogBtn').onclick = () => {
    $('pubConfigSheet').hidden = true;
    window.location.hash = `#/${S.me.handle || 'yo'}`;
  };
  $('pubBackAppBtn').onclick = () => { window.location.hash = ''; };

  $('profSongSearchInp').oninput = (e) => {
    clearTimeout(songTimer);
    const q = e.target.value;
    songTimer = setTimeout(async () => {
      const box = $('profSongResults');
      if (q.trim().length < 2) { box.innerHTML = ''; return; }
      const list = await searchSongs(q);
      box.innerHTML = '';
      list.forEach(s => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'chip';
        b.textContent = `♪ ${s.trackName} — ${s.artistName}`;
        b.onclick = () => {
          S.soundCapsule = {
            question: $('scQuestionSelect').value,
            title: s.trackName,
            artist: s.artistName,
            artwork: s.artworkUrl100 || '',
            url: s.trackViewUrl || ''
          };
          box.innerHTML = '';
          $('profSongSearchInp').value = '';
          saveState(S);
          renderPubConfigSheet();
        };
        box.appendChild(b);
      });
    }, 260);
  };

  document.querySelectorAll('[data-seal-fmt]').forEach(b => {
    b.onclick = () => { S.sealFormat = b.dataset.sealFmt; saveState(S); renderSeal3DPreview(); };
  });

  // Interactive 3D Tilt Physics on #tiltStage
  const stage3d = $('tiltStage');
  const card3d = $('sealCard3D');
  stage3d.addEventListener('pointermove', (e) => {
    const r = card3d.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
    card3d.style.transform = `rotateY(${(nx * 11).toFixed(1)}deg) rotateX(${(-ny * 11).toFixed(1)}deg)`;
  });
  stage3d.addEventListener('pointerleave', () => { card3d.style.transform = 'rotateY(0deg) rotateX(0deg)'; });

  $('exportSeal916Btn').onclick = () => exportPresenceSealPNG(S, '9:16', computeHabitDayCount(S));
  $('exportSeal45Btn').onclick = () => exportPresenceSealPNG(S, '4:5', computeHabitDayCount(S));

  // Settings, Themes, Finish, BioMode, Paywall, Backup & Dev Unlock
  document.querySelectorAll('[data-theme-pick]').forEach(b => {
    b.onclick = () => { S.theme = b.dataset.themePick; saveState(S); applyAtmosphere(); };
  });
  document.querySelectorAll('[data-finish-pick]').forEach(b => {
    b.onclick = () => { S.finish = b.dataset.finishPick; saveState(S); applyAtmosphere(); };
  });
  document.querySelectorAll('[data-bm]').forEach(b => {
    b.onclick = () => {
      S.bioMode = b.dataset.bm;
      saveState(S);
      applyAtmosphere();
      if (activeView === 'v-cuidado') renderCuidado();
      showToast(`Modo ${S.bioMode === 'female' ? 'Mujer · Ciclo' : 'Hombre · Fuerza somática'} activo`);
    };
  });

  $('replaySplashBtn').onclick = () => { $('settingsSheet').hidden = true; runWelcomeSplash(true); };
  $('openPaywallBtn').onclick = () => { $('paywallModal').hidden = false; };
  $('startFreeTrialBtn').onclick = () => {
    S.trialStart = Date.now();
    saveState(S);
    $('paywallModal').hidden = true;
    showToast('7 días de Wavy Colección & Pacto activados ✦');
    if (activeView === 'v-calma') renderSunView();
  };

  $('exportJsonBtn').onclick = () => {
    const blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `wavy-respaldo-${todayISO()}.json`;
    a.click();
  };
  $('importJsonInp').onchange = (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const parsed = JSON.parse(String(r.result || '{}'));
        S = { ...createDefaultState(), ...parsed };
        saveState(S);
        applyAtmosphere();
        renderCuidado();
        showToast('Respaldo restaurado');
      } catch {
        showToast('Archivo JSON inválido');
      }
    };
    r.readAsText(f);
  };

  $('wipeAllDataBtn').onclick = () => {
    if (Date.now() < wipeArmedUntil) {
      localStorage.clear();
      S = createDefaultState();
      saveState(S);
      applyAtmosphere();
      $('settingsSheet').hidden = true;
      switchView('v-cuidado', 'bienestar');
      showToast('Todos los datos locales fueron eliminados');
    } else {
      wipeArmedUntil = Date.now() + 3500;
      $('wipeAllDataBtn').textContent = '¿Confirmar borrado total? Toca de nuevo';
    }
  };

  $('saveSepBtn').onclick = () => {
    S.specialistLicense = $('sepCedulaInp').value.trim();
    saveState(S);
    showToast('Cédula profesional registrada localmente');
  };
  $('unlockDevBtn').onclick = () => {
    if ($('devPassInp').value.trim() === DEV_PASS) {
      S.devUnlocked = true;
      saveState(S);
      $('devPassInp').value = '';
      showToast('Modo Desarrollador (milena01) activo ✦');
      if (activeView === 'v-calma') renderSunView();
    } else {
      showToast('Clave incorrecta');
    }
  };

  // Universal [data-close] & Escape key
  document.querySelectorAll('[data-close]').forEach(btn => {
    btn.onclick = () => {
      const id = btn.dataset.close;
      if (id === 'extProfileModal' && extSeaArt) extSeaArt.stop();
      if ($(id)) $(id).hidden = true;
    };
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (document.body.classList.contains('art-fullscreen')) {
        document.body.classList.remove('art-fullscreen');
        document.querySelectorAll('.art-stage').forEach(s => s.classList.remove('is-fs'));
      }
      ['gemTrayModal', 'spiritModal', 'who5Modal', 'helpModal', 'paywallModal', 'settingsSheet', 'pubConfigSheet', 'extProfileModal', 'directoryModal', 'coBreathModal', 'postBreathModal'].forEach(id => {
        if ($(id)) $(id).hidden = true;
      });
    }
  });

  window.addEventListener('hashchange', checkPublicHashRoute);
}

/* ── BOOT SEQUENCE ── */
applyAtmosphere();
initScrollPhysics();
bindAllEvents();
checkDeepLinkPact();
if (S.me.handle) p2p.initPeer(S.me.handle);
renderCuidado();
checkPublicHashRoute();
runWelcomeSplash(false);
setInterval(updateLive24hClock, 1000);
updateLive24hClock();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js?v=43').catch(() => {});
}

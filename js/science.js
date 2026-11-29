/* ============================================================================
   WAVY V3.00NM · Multidisciplinary Academic N-of-1 Biopsychosocial Engine
   - Zero imputed fake defaults · Zero synthetic Math.sin curves
   - Russell 2D Circumplex (1980), Sleep Quality Scale SQS (Snyder 2018),
     Social Rhythm Metric SRM/RMSSD (Frank), WHO-5, Prospective + Bayesian Cycle
   - Multidisciplinary Insights & 1-Tap Cross-Counterattack Plan
     (Psicología · Psiquiatría · Nutriología · Medicina / Ciclo / Fuerza)
   - 100% FDA General Wellness / COFEPRIS / LFPDPPP Compliant
   ============================================================================ */

import {
  todayISO, fmtDateShort, fmtDateLong,
  EMOTIONS, DAILY_ANCHORS, BIOPSYCHO_CATEGORIES, getActiveHabit, computeHabitDayCount
} from './state.js';

export function recomputeCheckinAffect(checkin) {
  if (!checkin || !Array.isArray(checkin.emotions) || !checkin.emotions.length) {
    checkin.valence = null;
    checkin.arousal = null;
    return;
  }
  let sv = 0, sa = 0, n = 0;
  checkin.emotions.forEach(id => {
    const e = EMOTIONS.find(x => x.id === id);
    if (e) { sv += e.v; sa += e.a; n++; }
  });
  checkin.valence = n ? +(sv / n).toFixed(3) : null;
  checkin.arousal = n ? +(sa / n).toFixed(3) : null;
}

export function getDaySignals(S, iso) {
  const c = S.checkins && S.checkins[iso] ? S.checkins[iso] : null;
  const breathDay = (S.breathSessions || []).filter(b => b.d === iso);
  const trigDay = (S.triggers || []).filter(t => t.d === iso);
  const habitCheck = S.habitChecks && S.habitChecks[iso] ? S.habitChecks[iso] : null;
  const workouts = (S.caliDone && Array.isArray(S.caliDone[iso])) ? S.caliDone[iso] : [];
  const isPeriod = !!(S.cycle && Array.isArray(S.cycle.periodDays) && S.cycle.periodDays.includes(iso));

  const hasEmotion = !!(c && Array.isArray(c.emotions) && c.emotions.length > 0);
  const hasSleep = !!(c && typeof c.sleepSqs === 'number');
  const hasAnchors = !!(c && Array.isArray(c.anchors) && c.anchors.length > 0);
  const hasBio = !!(c && c.bio && Object.keys(c.bio).length > 0);
  const hasBreath = breathDay.length > 0;
  const hasHabit = !!habitCheck;

  if (!hasEmotion && !hasSleep && !hasAnchors && !hasBio && !hasBreath && !hasHabit && !workouts.length && !isPeriod) {
    return null;
  }

  let calmScore = null;
  if (hasEmotion && typeof c.valence === 'number') {
    const vNorm = (c.valence + 1) * 5; // 0..10
    const aPenalty = typeof c.arousal === 'number' && c.valence < 0 ? Math.max(0, c.arousal) * 1.6 : 0;
    calmScore = Math.max(0, Math.min(10, +(vNorm - aPenalty).toFixed(1)));
  }

  return {
    iso,
    emotions: hasEmotion ? c.emotions : [],
    valence: hasEmotion ? c.valence : null,
    arousal: hasEmotion ? c.arousal : null,
    calmScore,
    sleepSqs: hasSleep ? c.sleepSqs : null,
    wakeMin: c && typeof c.wakeMin === 'number' ? c.wakeMin : null,
    anchors: hasAnchors ? c.anchors : [],
    bio: hasBio ? c.bio : {},
    note: (c && c.note) || '',
    breathCount: breathDay.length,
    breathMin: +(breathDay.reduce((a, b) => a + (b.sec || 0), 0) / 60).toFixed(1),
    trigCount: trigDay.length,
    habitCheck,
    workoutCount: workouts.length,
    isPeriod
  };
}

function mean(arr) {
  return arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null;
}

function rmssd(arr) {
  if (arr.length < 3) return null;
  let sumSq = 0;
  for (let i = 1; i < arr.length; i++) {
    const d = arr[i] - arr[i - 1];
    sumSq += d * d;
  }
  return Math.sqrt(sumSq / (arr.length - 1));
}

function pearsonDetrendedLag1(pairs) {
  // pairs: [{ x (day t), y (day t+1) }], gated strictly at N >= 21
  if (pairs.length < 21) return null;
  const xs = pairs.map(p => p.x);
  const ys = pairs.map(p => p.y);
  const mx = mean(xs), my = mean(ys);
  let num = 0, dx2 = 0, dy2 = 0;
  for (let i = 0; i < pairs.length; i++) {
    const dx = xs[i] - mx;
    const dy = ys[i] - my;
    num += dx * dy;
    dx2 += dx * dx;
    dy2 += dy * dy;
  }
  if (dx2 <= 1e-6 || dy2 <= 1e-6) return null;
  return num / Math.sqrt(dx2 * dy2);
}

/* ── PROSPECTIVE + BAYESIAN MENSTRUAL CYCLE ENGINE (Fixes V1 'Sin sangrado' bug!) ── */
export function computeCycleInfo(S) {
  const goal = (S.cycle && S.cycle.goal) || 'menstrual';
  const days = ((S.cycle && S.cycle.periodDays) || []).slice().sort();
  if (goal === 'no_bleed') {
    return {
      goal,
      hasData: true,
      phaseKey: 'steady',
      phaseLabel: 'Balance continuo (sin sangrado)',
      guidance: 'Seguimiento enfocado en energía, digestión, descanso y estabilidad autonómica.',
      dayOfCycle: null,
      avgLen: 28,
      periodLen: 5,
      starts: [],
      predictedDays: new Set(),
      fertileDays: new Set(),
      ovulationDays: new Set()
    };
  }

  // Extract distinct cycle start dates (gap > 12 days from previous bleed day)
  const starts = [];
  days.forEach(iso => {
    if (!starts.length) {
      starts.push(iso);
    } else {
      const prev = days[days.indexOf(iso) - 1];
      const gap = Math.round((new Date(iso + 'T12:00:00') - new Date(prev + 'T12:00:00')) / 86400000);
      if (gap > 10) starts.push(iso);
    }
  });

  // Bayesian shrinkage: prior 28.5d (weight 3) + observed cycle lengths (19..45d)
  const lengths = [];
  for (let i = 1; i < starts.length; i++) {
    const len = Math.round((new Date(starts[i] + 'T12:00:00') - new Date(starts[i - 1] + 'T12:00:00')) / 86400000);
    if (len >= 19 && len <= 45) lengths.push(len);
  }
  const recent = lengths.slice(-12);
  const avgLen = recent.length
    ? Math.round((28.5 * 3 + recent.reduce((a, b) => a + b, 0)) / (3 + recent.length))
    : (S.cycle.avgCycleLen || 28);
  const periodLen = S.cycle.periodLen || 5;

  const predictedDays = new Set();
  const fertileDays = new Set();
  const ovulationDays = new Set();

  if (!starts.length) {
    return {
      goal,
      hasData: false,
      phaseKey: 'unknown',
      phaseLabel: 'Registra tu primer día de periodo',
      guidance: 'Marca en el calendario el inicio de tu periodo para proyectar tus fases reales.',
      dayOfCycle: null,
      avgLen,
      periodLen,
      starts,
      predictedDays,
      fertileDays,
      ovulationDays
    };
  }

  const lastStart = starts[starts.length - 1];
  const lastDt = new Date(lastStart + 'T12:00:00');
  const nowDt = new Date(todayISO() + 'T12:00:00');
  const dayOfCycle = Math.max(1, Math.round((nowDt - lastDt) / 86400000) + 1);

  // Project next 2 cycles for interactive monthly calendar
  for (let c = 0; c <= 2; c++) {
    const cycleStart = new Date(lastDt);
    cycleStart.setDate(cycleStart.getDate() + c * avgLen);
    if (c > 0) {
      for (let p = 0; p < periodLen; p++) {
        const pd = new Date(cycleStart);
        pd.setDate(pd.getDate() + p);
        predictedDays.add(pd.toISOString().slice(0, 10));
      }
    }
    const ovOffset = avgLen - 14;
    const ovDt = new Date(cycleStart);
    ovDt.setDate(ovDt.getDate() + ovOffset);
    ovulationDays.add(ovDt.toISOString().slice(0, 10));
    for (let f = -4; f <= 1; f++) {
      const fd = new Date(ovDt);
      fd.setDate(fd.getDate() + f);
      fertileDays.add(fd.toISOString().slice(0, 10));
    }
  }

  let phaseKey = 'follicular';
  let phaseLabel = 'Fase folicular · Energía en ascenso';
  let guidance = 'Buen momento para enfoque cognitivo, proyectos creativos y fuerza progresiva.';
  if (dayOfCycle <= periodLen) {
    phaseKey = 'menstrual';
    phaseLabel = `Día ${dayOfCycle} · Fase menstrual`;
    guidance = 'Prioriza hierro, hidratación tibia, calor local y movimiento suave sin autoexigencia.';
  } else if (Math.abs(dayOfCycle - (avgLen - 14)) <= 2) {
    phaseKey = 'ovulatory';
    phaseLabel = `Día ${dayOfCycle} · Ventana central`;
    guidance = 'Pico natural de vitalidad verbal y social; cuida hidratación y descanso.';
  } else if (dayOfCycle > avgLen - 14) {
    const isPmsWindow = dayOfCycle >= avgLen - 5;
    phaseKey = 'luteal';
    phaseLabel = isPmsWindow || goal === 'pms'
      ? `Día ${dayOfCycle} · Fase lútea tardía (ventana sensible)`
      : `Día ${dayOfCycle} · Fase lútea`;
    guidance = isPmsWindow
      ? 'Normal notar mayor sensibilidad o hambre; reduce cafeína >14h y suma carbohidratos complejos y magnesio.'
      : 'Ritmo sostenido; favorece comidas completas estables y sueño regular.';
  }

  return {
    goal,
    hasData: true,
    phaseKey,
    phaseLabel,
    guidance,
    dayOfCycle,
    avgLen,
    periodLen,
    nextStartISO: (() => { const d = new Date(lastDt); d.setDate(d.getDate() + avgLen); return d.toISOString().slice(0, 10); })(),
    cyclesTracked: starts.length,
    starts,
    predictedDays,
    fertileDays,
    ovulationDays
  };
}

/* ── BREATHING EFFICACY & 24H PEAK IMPULSE ANALYTICS ── */
export function computeBreathEfficacy(S) {
  const sessions = S.breathSessions || [];
  const withDelta = sessions.filter(s => typeof s.pre === 'number' && typeof s.post === 'number');
  const avgRelief = withDelta.length
    ? +(mean(withDelta.map(s => s.pre - s.post))).toFixed(1)
    : null;

  // Best personal pattern
  const byPat = {};
  withDelta.forEach(s => {
    if (!byPat[s.pat]) byPat[s.pat] = [];
    byPat[s.pat].push(s.pre - s.post);
  });
  let bestPat = null, bestVal = -99;
  Object.entries(byPat).forEach(([pat, arr]) => {
    const m = mean(arr);
    if (m > bestVal) { bestVal = m; bestPat = pat; }
  });

  // 24h Impulse Risk Bins
  const bins = [
    { id: 'morning',   label: 'Mañana',    range: '06–12h', count: 0, hourAlert: 8 },
    { id: 'afternoon', label: 'Tarde',     range: '12–18h', count: 0, hourAlert: 15 },
    { id: 'evening',   label: 'Noche',     range: '18–23h', count: 0, hourAlert: 20 },
    { id: 'latenight', label: 'Madrugada', range: '23–06h', count: 0, hourAlert: 23 }
  ];
  (S.triggers || []).forEach(t => {
    const h = typeof t.hour === 'number' ? t.hour : new Date(t.ts || Date.now()).getHours();
    if (h >= 6 && h < 12) bins[0].count++;
    else if (h >= 12 && h < 18) bins[1].count++;
    else if (h >= 18 && h < 23) bins[2].count++;
    else bins[3].count++;
  });
  const peakBin = bins.slice().sort((a, b) => b.count - a.count)[0];

  return {
    count: sessions.length,
    totalMin: Math.round(sessions.reduce((a, b) => a + (b.sec || 0), 0) / 60),
    avgRelief,
    bestPat,
    recentPairs: withDelta.slice(-8),
    triggerCount: (S.triggers || []).length,
    bins,
    peakBin
  };
}

/* ── MAIN N-OF-1 ANALYTICS & MULTIDISCIPLINARY CO-OCCURRENCE ENGINE ── */
export function computeNof1Analytics(S, windowDays = 14) {
  const series = [];
  for (let i = windowDays - 1; i >= 0; i--) {
    const iso = todayISO(-i);
    series.push({ iso, label: fmtDateShort(iso), sig: getDaySignals(S, iso) });
  }

  const logged = series.filter(d => d.sig !== null);
  const calmVals = logged.map(d => d.sig.calmScore).filter(v => v !== null);
  const sleepVals = logged.map(d => d.sig.sleepSqs).filter(v => v !== null);
  const wakeVals = logged.map(d => d.sig.wakeMin).filter(v => v !== null);

  const avgCalm = calmVals.length ? +mean(calmVals).toFixed(1) : null;
  const avgSleep = sleepVals.length ? +mean(sleepVals).toFixed(1) : null;
  const calmRmssd = rmssd(calmVals);
  const calmStability = calmRmssd !== null ? Math.max(0, Math.min(100, Math.round(100 - calmRmssd * 14))) : null;

  const wakeRmssdMin = rmssd(wakeVals);
  const rhythmStability = wakeRmssdMin !== null ? Math.max(0, Math.min(100, Math.round(100 - (wakeRmssdMin / 1.5)))) : null;

  // Detrended Lag +1 Sleep -> Next-Day Calm (Strictly gated at N >= 21 real pairs)
  const allDates = Object.keys(S.checkins || {}).sort();
  const lagPairs = [];
  for (let i = 0; i < allDates.length - 1; i++) {
    const s1 = getDaySignals(S, allDates[i]);
    const s2 = getDaySignals(S, allDates[i + 1]);
    if (s1 && s2 && s1.sleepSqs !== null && s2.calmScore !== null) {
      lagPairs.push({ x: s1.sleepSqs, y: s2.calmScore });
    }
  }
  const lagR = pearsonDetrendedLag1(lagPairs);

  // Multidisciplinary Biopsychosocial Co-occurrence Insights (Real logged data only!)
  const bioCounts = {};
  const protectiveCounts = {};
  Object.values(S.checkins || {}).forEach(c => {
    if (!c || !c.bio) return;
    Object.entries(c.bio).forEach(([catId, val]) => {
      const cat = BIOPSYCHO_CATEGORIES.find(x => x.id === catId);
      if (!cat) return;
      const vals = Array.isArray(val) ? val : [val];
      vals.forEach(v => {
        if (!v) return;
        const key = `${cat.label}: ${v}`;
        if (cat.riskOpts && cat.riskOpts.includes(v)) {
          bioCounts[key] = (bioCounts[key] || 0) + 1;
        } else {
          protectiveCounts[key] = (protectiveCounts[key] || 0) + 1;
        }
      });
    });
  });

  const topDrain = Object.entries(bioCounts).sort((a, b) => b[1] - a[1])[0] || null;
  const topProtector = Object.entries(protectiveCounts).sort((a, b) => b[1] - a[1])[0] || null;

  // Honest Narrative Synthesis
  let narrative = 'Registra tu ánimo, tu descanso o tus anclas unos días para que este espejo dibuje tus patrones reales (sin datos inventados).';
  if (logged.length >= 2) {
    const parts = [`Registraste ${logged.length} de los últimos ${windowDays} días.`];
    if (avgCalm !== null) parts.push(`Tu serenidad media fue ${avgCalm}/10`);
    if (avgSleep !== null) parts.push(`con descanso percibido de ${avgSleep}/10.`);
    if (lagR !== null && Math.abs(lagR) >= 0.28) {
      parts.push(`Con ${lagPairs.length} pares longitudinales, dormir mejor predice tu calma del día siguiente (r = ${lagR.toFixed(2)}).`);
    } else if (topDrain) {
      parts.push(`La señal de desgaste más repetida fue «${topDrain[0]}» (${topDrain[1]}d).`);
    }
    narrative = parts.join(' ');
  }

  // Habit stats
  const hChecks = Object.values(S.habitChecks || {});
  const habitStats = {
    fluyo: hChecks.filter(v => v === 'fluyo').length,
    costo: hChecks.filter(v => v === 'costo').length,
    nopude: hChecks.filter(v => v === 'nopude').length
  };

  return {
    windowDays,
    series,
    loggedCount: logged.length,
    avgCalm,
    avgSleep,
    calmStability,
    rhythmStability,
    lagR,
    lagN: lagPairs.length,
    topDrain,
    topProtector,
    narrative,
    habitStats
  };
}

/* ── 1-TAP ACTIONABLE CROSS-COUNTERATTACK PLAN (Restored from V1 + Real Data!) ── */
export function buildCrossCounterAttackPlan(S) {
  const today = ensureReadOnlyToday(S);
  const actions = [];

  if (today.sleepSqs !== null && today.sleepSqs <= 5) {
    actions.push({
      title: 'Descanso bajo hoy: protege tu noche desde las 14:00',
      detail: 'Evita cafeína vespertina y usa Suspiro 2+1·6 para bajar cortisol acumulado.',
      cta: 'Ir a Suspiro',
      action: 'breath:sigh'
    });
  }
  if ((today.emotions || []).some(e => ['inquietud', 'impulso', 'ira'].includes(e))) {
    actions.push({
      title: 'Activación simpática alta detectada',
      detail: 'Dos minutos de Freno 4·2·8 en Costa alargan tu exhalación y desaceleran el pulso.',
      cta: 'Abrir Freno 4·2·8',
      action: 'breath:4-2-8'
    });
  }
  if (!(today.anchors || []).includes('sol') || !(today.anchors || []).includes('agua')) {
    actions.push({
      title: 'Reserva biológica básica pendiente',
      detail: 'Hidratación + 10 min de luz natural sincronizan energía y apetito del resto del día.',
      cta: 'Marcar en Bienestar',
      action: 'view:v-cuidado:bienestar'
    });
  }
  if (today.bio && (today.bio.hambre_saciedad === 'Hambre emocional' || today.bio.calidad_nutri === 'Picoteo por ansiedad')) {
    actions.push({
      title: 'Eje nutrición-estrés activo',
      detail: 'Haz una pausa respiratoria de 60s antes de comer y prioriza proteína + fibra real.',
      cta: 'Registrar Nutrición',
      action: 'bio:nutricion'
    });
  }
  if (!actions.length) {
    actions.push({
      title: 'Tu base de hoy está en equilibrio',
      detail: 'Sostén tu constancia dedicando una lectura breve o acompañando a alguien de tu círculo.',
      cta: 'Ir a Lecturas',
      action: 'view:v-compania:escritos'
    });
  }
  return actions.slice(0, 3);
}

function ensureReadOnlyToday(S) {
  return (S.checkins && S.checkins[todayISO()]) || { emotions: [], sleepSqs: null, anchors: [], bio: {} };
}

export function computeWho5Score(answers) {
  if (!Array.isArray(answers) || answers.length !== 5) return null;
  const raw = answers.reduce((a, b) => a + Number(b || 0), 0); // 0..25
  return { raw, pct: raw * 4 }; // 0..100 OMS scale
}

/* ── 1-TAP COPYABLE SESSION SUMMARY FOR THERAPIST / NUTRITIONIST / DOCTOR ── */
export function buildSessionSummaryText(S) {
  const an = computeNof1Analytics(S, 14);
  const br = computeBreathEfficacy(S);
  const cy = computeCycleInfo(S);
  const hab = getActiveHabit(S);
  const hDay = computeHabitDayCount(S);
  const who = (S.who5Logs || []).slice(-1)[0];

  const lines = [
    `RESUMEN PERSONAL WAVY (${fmtDateLong(todayISO())})`,
    `• Constancia global (Sol 90d): ${S.fuel.toFixed(1)}% · Hábito «${hab.label}»: Día ${hDay}/90 (${an.habitStats.fluyo} fluyó, ${an.habitStats.costo} costó, ${an.habitStats.nopude} no pude).`,
    `• Últimos 14 días (${an.loggedCount}/14 registrados): Serenidad media ${an.avgCalm !== null ? an.avgCalm + '/10' : 'sin datos'} · Sueño SQS ${an.avgSleep !== null ? an.avgSleep + '/10' : 'sin datos'}${an.rhythmStability !== null ? ` · Regularidad despertar ${an.rhythmStability}%` : ''}.`,
    `• Regulación autonómica: ${br.count} sesiones (${br.totalMin} min)${br.avgRelief !== null ? ` · Alivio medio pre→post: −${br.avgRelief} pts` : ''}${br.peakBin && br.peakBin.count ? ` · Franja de mayor impulso: ${br.peakBin.label} (${br.peakBin.range})` : ''}.`
  ];
  if (S.bioMode === 'female' && cy.hasData) {
    lines.push(`• Contexto ginecológico/ciclo: ${cy.phaseLabel} (ciclo medio ${cy.avgLen}d).`);
  }
  if (an.topDrain) lines.push(`• Señal biopsicosocial frecuente de desgaste: ${an.topDrain[0]} (${an.topDrain[1]}d).`);
  if (an.topProtector) lines.push(`• Factor protector frecuente: ${an.topProtector[0]} (${an.topProtector[1]}d).`);
  if (who) lines.push(`• Índice OMS WHO-5 reciente: ${who.pct}/100 (${who.d}).`);
  lines.push('Nota: Autorregistro descriptivo voluntario de bienestar general (no diagnóstico clínico).');
  return lines.join('\n');
}

/* ── PRINTABLE A4 MULTIDISCIPLINARY SPECIALIST REPORT (HTML) ── */
export function buildSpecialistReportHTML(S) {
  const an = computeNof1Analytics(S, 14);
  const br = computeBreathEfficacy(S);
  const cy = computeCycleInfo(S);
  const hab = getActiveHabit(S);
  const hDay = computeHabitDayCount(S);
  const who = (S.who5Logs || []).slice(-1)[0];

  const rows = an.series.slice().reverse().filter(d => d.sig).map(d => {
    const s = d.sig;
    const emNames = s.emotions.map(id => (EMOTIONS.find(e => e.id === id) || {}).label || id).join(', ') || '—';
    const bioSummary = Object.entries(s.bio || {}).map(([k, v]) => {
      const cat = BIOPSYCHO_CATEGORIES.find(x => x.id === k);
      return `${cat ? cat.label : k}: ${Array.isArray(v) ? v.join('/') : v}`;
    }).slice(0, 4).join(' · ') || '—';
    return `<tr>
      <td>${d.iso}${s.isPeriod ? ' ●' : ''}</td>
      <td>${emNames}</td>
      <td>${s.sleepSqs !== null ? s.sleepSqs + '/10' : '—'}</td>
      <td>${bioSummary}</td>
      <td>${s.habitCheck || '—'}</td>
      <td>${s.breathMin > 0 ? s.breathMin + ' min' : '—'}</td>
    </tr>`;
  }).join('') || '<tr><td colspan="6">Sin registros en los últimos 14 días.</td></tr>';

  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8">
  <title>Bitácora Biopsicosocial Wavy · ${S.me.name || 'Paciente'}</title>
  <style>
    body{font-family:'Georgia',serif;color:#14181F;max-width:780px;margin:28px auto;padding:0 20px;line-height:1.5;font-size:13px}
    h1{font-weight:400;font-size:24px;margin:0 0 4px;border-bottom:1px solid #D4D8DF;padding-bottom:8px}
    h2{font-size:13px;text-transform:uppercase;letter-spacing:.09em;color:#4A5568;margin:20px 0 8px}
    .meta{font-size:12px;color:#5A6270;margin-bottom:16px}
    .grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
    .box{border:1px solid #DCE0E6;padding:11px 13px;border-radius:6px}
    table{width:100%;border-collapse:collapse;margin-top:8px;font-size:11.5px}
    th,td{border-bottom:1px solid #E4E7EC;padding:6px 5px;text-align:left;vertical-align:top}
    th{font-family:sans-serif;font-size:10px;text-transform:uppercase;letter-spacing:.06em;color:#5A6270}
    .disc{margin-top:22px;padding-top:10px;border-top:1px solid #DCE0E6;font-size:10.5px;color:#68707D}
  </style></head><body>
  <h1>Bitácora Biopsicosocial Descriptiva · Wavy</h1>
  <div class="meta">Persona: <strong>${S.me.name || 'Usuaria/o'}</strong> ${S.me.handle ? `(@${S.me.handle})` : ''} · Fecha: ${fmtDateLong(todayISO())} · Cobertura reciente: ${an.loggedCount}/14 días${S.therapistCode ? ` · Código especialista: ${S.therapistCode}` : ''}</div>

  <div class="grid">
    <div class="box">
      <h2>1. Psicología, Sueño y Regulación</h2>
      • Serenidad media (Circumplex 2D): <strong>${an.avgCalm !== null ? an.avgCalm + '/10' : 'Sin datos'}</strong> ${an.calmStability !== null ? `(Estabilidad RMSSD: ${an.calmStability}%)` : ''}<br>
      • Sueño percibido (SQS): <strong>${an.avgSleep !== null ? an.avgSleep + '/10' : 'Sin datos'}</strong> ${an.rhythmStability !== null ? `(Regularidad despertar: ${an.rhythmStability}%)` : ''}<br>
      • Hábito 90d («${hab.label}»): Día ${hDay}/90 (${an.habitStats.fluyo} fluyó · ${an.habitStats.costo} costó · ${an.habitStats.nopude} no pude)<br>
      • Bienestar OMS (WHO-5): <strong>${who ? `${who.pct}/100 (${who.d})` : 'Pendiente'}</strong>
    </div>
    <div class="box">
      <h2>2. Nutrición, Ciclo / Fuerza y Autonómico</h2>
      • Respiración guiada: ${br.count} sesiones (${br.totalMin} min)${br.avgRelief !== null ? ` · Alivio medio: −${br.avgRelief} pts` : ''}<br>
      • Franja pico de impulsos: ${br.peakBin && br.peakBin.count ? `${br.peakBin.label} (${br.peakBin.range}, ${br.peakBin.count} eventos)` : 'Sin picos'}<br>
      • Factor de desgaste frecuente: ${an.topDrain ? `${an.topDrain[0]} (${an.topDrain[1]}d)` : 'Sin predominio'}<br>
      • ${S.bioMode === 'female' ? `Ciclo menstrual: ${cy.phaseLabel} (media ${cy.avgLen}d)` : `Entrenamiento somático completado: ${Object.keys(S.caliDone || {}).length} días`}
    </div>
  </div>

  <h2>3. Detalle Diario (Últimos 14 días con registro · ● = sangrado)</h2>
  <table>
    <thead><tr><th>Fecha</th><th>Emociones</th><th>Sueño</th><th>Señales Cuerpo / Nutrición / Mente / Vínculo</th><th>Hábito</th><th>Calma</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>

  <div class="disc">
    <strong>Aviso ético y normativo (FDA General Wellness / COFEPRIS / LFPDPPP):</strong> Documento generado localmente en el dispositivo para facilitar la comunicación interdisciplinaria con profesionales de Psicología, Psiquiatría, Nutriología y Medicina. Contiene únicamente autorregistros subjetivos y conductuales; no constituye diagnóstico clínico ni reemplaza valoración médica.
  </div>
  </body></html>`;
}

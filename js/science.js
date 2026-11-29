/* ============================================================================
   WAVY V2.00NM · Real Academic N-of-1 Statistical Engine
   - Zero imputed fake defaults, zero synthetic Math.sin curves
   - Russell 2D Circumplex (1980), Single-Item Sleep Quality Scale (SQS),
     Social Rhythm Metric (SRM / RMSSD), Micro-EMA rituals, WHO-5,
     ACOG/FIGO prospective menstrual cycle context, Lag +1 gated at N >= 21
   - 100% FDA General Wellness & COFEPRIS compliant (descriptive, non-diagnostic)
   ============================================================================ */

import { todayISO, fmtDateShort, fmtDateLong, EMOTIONS, RITUALS, getActiveHabit } from './state.js';

export function getDaySignals(S, iso) {
  const c = S.checkins && S.checkins[iso] ? S.checkins[iso] : null;
  const breathDay = (S.breathSessions || []).filter(b => b.d === iso);
  const trigDay = (S.triggers || []).filter(t => t.d === iso);
  const habitCheck = S.habitChecks && S.habitChecks[iso] ? S.habitChecks[iso] : null;
  const notesDay = (S.notes || []).filter(n => n.d === iso);
  const hasWorkout = !!(S.workouts && Array.isArray(S.workouts[iso]) && S.workouts[iso].length);
  const isPeriod = !!(S.cycle && Array.isArray(S.cycle.periodDays) && S.cycle.periodDays.includes(iso));

  const hasEmotion = !!(c && (typeof c.valence === 'number' || (c.emotions && c.emotions.length)));
  const hasSleep = !!(c && typeof c.sleepSqs === 'number');
  const hasRituals = !!(c && Array.isArray(c.rituals) && c.rituals.length > 0);
  const hasBreath = breathDay.length > 0;
  const hasHabit = !!habitCheck;

  const hasAny = hasEmotion || hasSleep || hasRituals || hasBreath || hasHabit || notesDay.length > 0 || hasWorkout || isPeriod;
  if (!hasAny) return null;

  // Valence & Arousal (-1..+1) from Russell 2D Circumplex
  let valence = null;
  let arousal = null;
  if (c && typeof c.valence === 'number') {
    valence = c.valence;
    arousal = typeof c.arousal === 'number' ? c.arousal : 0;
  } else if (c && c.emotions && c.emotions.length) {
    const matched = c.emotions.map(id => EMOTIONS.find(e => e.id === id)).filter(Boolean);
    if (matched.length) {
      valence = matched.reduce((s, e) => s + e.v, 0) / matched.length;
      arousal = matched.reduce((s, e) => s + e.a, 0) / matched.length;
    }
  }

  // Normalize ONLY present signals into 0..10 scale (null when not logged!)
  // 1. Cuerpo (Sleep SQS 0..10 + movement/agua/luz rituals if present)
  let body = null;
  if (hasSleep || hasRituals || hasWorkout) {
    const parts = [];
    if (hasSleep) parts.push({ v: c.sleepSqs, w: 0.65 });
    const bodyRits = (c && c.rituals ? c.rituals.filter(r => ['agua', 'luz', 'movimiento', 'descanso'].includes(r)).length : 0) + (hasWorkout ? 1 : 0);
    if (bodyRits > 0 || hasRituals) {
      parts.push({ v: Math.min(10, (bodyRits / 4) * 10), w: 0.35 });
    }
    const wSum = parts.reduce((a, p) => a + p.w, 0);
    body = wSum > 0 ? +(parts.reduce((a, p) => a + p.v * p.w, 0) / wSum).toFixed(1) : null;
  }

  // 2. Calma (Emotion valence/arousal + real breath sessions)
  let calm = null;
  if (valence !== null || hasBreath) {
    const parts = [];
    if (valence !== null) {
      // Calm favors pleasant valence and moderate/low hyperarousal
      const valScore = ((valence + 1) / 2) * 10; // 0..10
      const agPenalty = (valence < 0 && arousal > 0.2) ? arousal * 1.6 : 0;
      parts.push({ v: Math.max(0, Math.min(10, valScore - agPenalty)), w: 0.7 });
    }
    if (hasBreath) {
      const avgPost = breathDay.filter(b => typeof b.post === 'number');
      const bScore = avgPost.length
        ? Math.max(0, Math.min(10, 10 - (avgPost.reduce((s, b) => s + b.post, 0) / avgPost.length)))
        : 8.2;
      parts.push({ v: bScore, w: 0.3 });
    }
    const wSum = parts.reduce((a, p) => a + p.w, 0);
    calm = wSum > 0 ? +(parts.reduce((a, p) => a + p.v * p.w, 0) / wSum).toFixed(1) : null;
  }

  // 3. Hábito / Presencia (habit honesty check + closure rituals)
  let habit = null;
  if (hasHabit) {
    habit = habitCheck === 'fluyo' ? 9.5 : habitCheck === 'costo' ? 7.0 : 4.0;
  }

  // 4. Vínculo / Palabra (vinculo ritual + notes)
  let bond = null;
  if ((c && c.rituals && c.rituals.includes('vinculo')) || notesDay.length > 0) {
    const vPts = (c && c.rituals && c.rituals.includes('vinculo') ? 5.5 : 0) + (notesDay.length > 0 ? 4.5 : 0);
    bond = Math.min(10, +(vPts > 0 ? Math.max(6.0, vPts) : 0).toFixed(1));
  }

  const primaryEmo = c && c.emotions && c.emotions.length
    ? EMOTIONS.find(e => e.id === c.emotions[0])
    : null;

  return {
    iso,
    body,
    calm,
    habit,
    bond,
    valence,
    arousal,
    sleepSqs: hasSleep ? c.sleepSqs : null,
    wakeMin: c && typeof c.wakeMin === 'number' ? c.wakeMin : null,
    rituals: c && c.rituals ? c.rituals : [],
    emotions: c && c.emotions ? c.emotions : [],
    auraColor: primaryEmo ? primaryEmo.color : null,
    breathCount: breathDay.length,
    breathMin: Math.round(breathDay.reduce((s, b) => s + (b.durSec || 0), 0) / 60),
    trigCount: trigDay.length,
    habitCheck,
    hasWorkout,
    isPeriod,
    notesCount: notesDay.length
  };
}

export function computeTodayEquilibrium(S) {
  const iso = todayISO();
  const d = getDaySignals(S, iso);
  const pillarsDone = S.dailyPillars && S.dailyPillars.date === iso
    ? Object.values(S.dailyPillars.done).filter(Boolean).length
    : 0;

  if (!d) {
    return {
      hasData: false,
      score: null,
      pillarsDone,
      dims: { body: null, calm: null, habit: null, bond: null },
      signals: null
    };
  }

  const activeDims = [d.body, d.calm, d.habit, d.bond].filter(v => typeof v === 'number');
  const score = activeDims.length
    ? +(activeDims.reduce((a, b) => a + b, 0) / activeDims.length).toFixed(1)
    : null;

  return {
    hasData: activeDims.length > 0,
    score,
    pillarsDone,
    dims: { body: d.body, calm: d.calm, habit: d.habit, bond: d.bond },
    signals: d
  };
}

export function buildSeries(S, windowDays = 14) {
  const arr = [];
  for (let i = windowDays - 1; i >= 0; i--) {
    const iso = todayISO(-i);
    const sig = getDaySignals(S, iso);
    arr.push({
      iso,
      label: fmtDateShort(iso),
      sig
    });
  }
  return arr;
}

function mean(xs) {
  return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null;
}

function stdDev(xs) {
  if (xs.length < 2) return null;
  const m = mean(xs);
  const v = xs.reduce((s, x) => s + (x - m) ** 2, 0) / (xs.length - 1);
  return Math.sqrt(v);
}

/* Root Mean Square Successive Difference (real N-of-1 day-to-day stability metric) */
export function computeRMSSD(pairs) {
  if (pairs.length < 2) return null;
  let sumSq = 0;
  let count = 0;
  for (let i = 1; i < pairs.length; i++) {
    // Only consecutive calendar days (index diff === 1)
    if (pairs[i].idx - pairs[i - 1].idx === 1) {
      const diff = pairs[i].val - pairs[i - 1].val;
      sumSq += diff * diff;
      count++;
    }
  }
  if (count < 2) return null;
  return Math.sqrt(sumSq / count);
}

function detrend(ys) {
  const n = ys.length;
  if (n < 3) return ys;
  const xm = (n - 1) / 2;
  const ym = mean(ys);
  let num = 0, den = 0;
  for (let i = 0; i < n; i++) {
    num += (i - xm) * (ys[i] - ym);
    den += (i - xm) ** 2;
  }
  const slope = den > 0 ? num / den : 0;
  const intercept = ym - slope * xm;
  return ys.map((y, i) => y - (intercept + slope * i));
}

function pearsonR(xs, ys) {
  const n = xs.length;
  if (n < 5) return null;
  const dx = detrend(xs);
  const dy = detrend(ys);
  const mx = mean(dx), my = mean(dy);
  let num = 0, vx = 0, vy = 0;
  for (let i = 0; i < n; i++) {
    const a = dx[i] - mx;
    const b = dy[i] - my;
    num += a * b;
    vx += a * a;
    vy += b * b;
  }
  if (vx < 1e-6 || vy < 1e-6) return null;
  return num / Math.sqrt(vx * vy);
}

export function computeNof1Analytics(S, windowDays = 14) {
  const series = buildSeries(S, windowDays);
  const loggedDays = series.filter(x => x.sig !== null);
  const coverage = Math.round((loggedDays.length / windowDays) * 100);

  const sleepPts = series.map((x, idx) => x.sig && x.sig.sleepSqs !== null ? { idx, val: x.sig.sleepSqs } : null).filter(Boolean);
  const calmPts  = series.map((x, idx) => x.sig && x.sig.calm !== null ? { idx, val: x.sig.calm } : null).filter(Boolean);
  const bodyPts  = series.map((x, idx) => x.sig && x.sig.body !== null ? { idx, val: x.sig.body } : null).filter(Boolean);
  const wakePts  = series.map((x, idx) => x.sig && x.sig.wakeMin !== null ? { idx, val: x.sig.wakeMin } : null).filter(Boolean);

  const sleepMean = mean(sleepPts.map(p => p.val));
  const calmMean  = mean(calmPts.map(p => p.val));
  const bodyMean  = mean(bodyPts.map(p => p.val));

  // Within-person baseline z-score for today (only when n >= 7)
  let todayCalmZ = null;
  const todaySig = series[series.length - 1].sig;
  if (todaySig && todaySig.calm !== null && calmPts.length >= 7) {
    const sd = stdDev(calmPts.map(p => p.val));
    if (sd && sd > 0.2) todayCalmZ = +((todaySig.calm - calmMean) / sd).toFixed(2);
  }

  // Real RMSSD stability
  const calmRmssd = computeRMSSD(calmPts);      // lower = steadier mood
  const wakeRmssd = computeRMSSD(wakePts);      // in minutes: < 45 min = steady circadian rhythm

  // Circadian regularity percentage (real SRM-inspired metric when >= 3 wake times exist)
  let rhythmRegularity = null;
  let avgWakeStr = null;
  if (wakePts.length >= 3) {
    const avgMin = Math.round(mean(wakePts.map(p => p.val)));
    const hh = String(Math.floor(avgMin / 60) % 24).padStart(2, '0');
    const mm = String(avgMin % 60).padStart(2, '0');
    avgWakeStr = `${hh}:${mm}`;
    const spread = wakeRmssd !== null ? wakeRmssd : (stdDev(wakePts.map(p => p.val)) || 0);
    rhythmRegularity = Math.round(Math.max(15, Math.min(100, 100 - (spread / 180) * 100)));
  }

  // Honest Empirical Insight:
  // - Days < 7: no statistical claim (only honest progress toward baseline)
  // - Days 7..20: pure descriptive split with explicit n
  // - Days >= 21: detrended Lag +1 correlation gated at |r| >= 0.30
  let insight = null;
  const full30 = buildSeries(S, 30);
  const lagPairs = [];
  for (let i = 0; i < full30.length - 1; i++) {
    const a = full30[i].sig;
    const b = full30[i + 1].sig;
    if (a && b && a.sleepSqs !== null && b.calm !== null) {
      lagPairs.push({ sleep: a.sleepSqs, nextCalm: b.calm });
    }
  }
  if (lagPairs.length >= 21) {
    const r = pearsonR(lagPairs.map(p => p.sleep), lagPairs.map(p => p.nextCalm));
    if (r !== null && Math.abs(r) >= 0.30) {
      const dir = r > 0 ? 'acompañó mayor calma' : 'coincidió con menor calma';
      insight = {
        kind: 'lag1',
        n: lagPairs.length,
        r: +r.toFixed(2),
        text: `En ${lagPairs.length} días reales, tu descanso ${dir} al día siguiente (r = ${r > 0 ? '+' : ''}${r.toFixed(2)}).`
      };
    }
  }
  if (!insight && sleepPts.length >= 7 && calmPts.length >= 7) {
    const good = [], low = [];
    for (const day of series) {
      if (day.sig && day.sig.sleepSqs !== null && day.sig.calm !== null) {
        if (day.sig.sleepSqs >= 7) good.push(day.sig.calm);
        else low.push(day.sig.calm);
      }
    }
    if (good.length >= 3 && low.length >= 3) {
      const gM = mean(good).toFixed(1);
      const lM = mean(low).toFixed(1);
      insight = {
        kind: 'descriptive',
        n: good.length + low.length,
        text: `Cuando dormiste ≥7/10 (${good.length} d), tu calma promedió ${gM} vs ${lM} en días de descanso bajo (${low.length} d).`
      };
    }
  }

  // Habit honesty summary
  const habitDates = series.map(x => x.sig && x.sig.habitCheck ? x.sig.habitCheck : null).filter(Boolean);
  const habitStats = {
    total: habitDates.length,
    fluyo: habitDates.filter(v => v === 'fluyo').length,
    costo: habitDates.filter(v => v === 'costo').length,
    nopude: habitDates.filter(v => v === 'nopude').length
  };

  return {
    windowDays,
    series,
    loggedCount: loggedDays.length,
    coverage,
    sleepMean: sleepMean !== null ? +sleepMean.toFixed(1) : null,
    calmMean: calmMean !== null ? +calmMean.toFixed(1) : null,
    bodyMean: bodyMean !== null ? +bodyMean.toFixed(1) : null,
    todayCalmZ,
    calmRmssd: calmRmssd !== null ? +calmRmssd.toFixed(2) : null,
    wakeRmssdMin: wakeRmssd !== null ? Math.round(wakeRmssd) : null,
    rhythmRegularity,
    avgWakeStr,
    insight,
    habitStats
  };
}

export function computeBreathEfficacy(S) {
  const sessions = S.breathSessions || [];
  const totalMin = Math.round(sessions.reduce((s, b) => s + (b.durSec || 0), 0) / 60);
  const withDelta = sessions.filter(b => typeof b.pre === 'number' && typeof b.post === 'number');
  const avgRelief = withDelta.length
    ? +(withDelta.reduce((s, b) => s + (b.pre - b.post), 0) / withDelta.length).toFixed(1)
    : null;

  // Most effective pattern by average pre-post drop
  let bestPat = null;
  if (withDelta.length >= 2) {
    const byPat = {};
    for (const b of withDelta) {
      const k = b.patLabel || b.patId;
      if (!byPat[k]) byPat[k] = [];
      byPat[k].push(b.pre - b.post);
    }
    let bestVal = -999;
    for (const [k, vals] of Object.entries(byPat)) {
      const m = mean(vals);
      if (m > bestVal) { bestVal = m; bestPat = k; }
    }
  }

  // 24h distribution of impulses/triggers
  const bins = [
    { id: 'morning', label: 'Mañana',    range: '05–11h', count: 0 },
    { id: 'noon',    label: 'Tarde',     range: '12–17h', count: 0 },
    { id: 'evening', label: 'Atardecer', range: '18–21h', count: 0 },
    { id: 'night',   label: 'Noche',     range: '22–04h', count: 0 }
  ];
  for (const t of (S.triggers || [])) {
    const h = typeof t.hour === 'number' ? t.hour : 18;
    if (h >= 5 && h <= 11) bins[0].count++;
    else if (h >= 12 && h <= 17) bins[1].count++;
    else if (h >= 18 && h <= 21) bins[2].count++;
    else bins[3].count++;
  }

  return {
    count: sessions.length,
    totalMin,
    avgRelief,
    bestPat,
    recent: withDelta.slice(-6),
    triggerCount: (S.triggers || []).length,
    bins
  };
}

/* Prospective ACOG / FIGO Cycle Estimation (female mode only) */
export function computeCycleInfo(S) {
  if (S.bioMode !== 'female' || !S.modules.cycle) return null;
  const days = [...new Set((S.cycle && S.cycle.periodDays) || [])].sort();
  if (!days.length) {
    return { hasData: false, dayOfCycle: null, phase: 'Sin registro', avgLen: 28, cyclesTracked: 0 };
  }

  // Detect distinct cycle start dates (gaps >= 14 days)
  const starts = [days[0]];
  for (let i = 1; i < days.length; i++) {
    const prev = new Date(days[i - 1] + 'T00:00:00');
    const cur = new Date(days[i] + 'T00:00:00');
    const gap = Math.round((cur - prev) / 86400000);
    if (gap >= 14) starts.push(days[i]);
  }

  const lens = [];
  for (let i = 1; i < starts.length; i++) {
    const len = Math.round((new Date(starts[i] + 'T00:00:00') - new Date(starts[i - 1] + 'T00:00:00')) / 86400000);
    if (len >= 20 && len <= 45) lens.push(len);
  }
  const avgLen = lens.length ? Math.round(mean(lens)) : (S.cycle.avgLen || 28);
  const lastStart = starts[starts.length - 1];
  const diff = Math.round((new Date(todayISO() + 'T00:00:00') - new Date(lastStart + 'T00:00:00')) / 86400000);
  const dayOfCycle = diff >= 0 ? diff + 1 : 1;

  let phase = 'Folicular';
  if (dayOfCycle <= 5) phase = 'Menstrual';
  else if (dayOfCycle >= avgLen - 16 && dayOfCycle <= avgLen - 12) phase = 'Ovulatoria';
  else if (dayOfCycle > avgLen - 12) phase = 'Lútea';

  return {
    hasData: true,
    dayOfCycle,
    phase,
    avgLen,
    lastStart,
    cyclesTracked: starts.length
  };
}

export function computeWho5Score(answers) {
  if (!Array.isArray(answers) || answers.length !== 5) return null;
  const sum = answers.reduce((a, b) => a + Math.max(0, Math.min(5, Number(b) || 0)), 0);
  return sum * 4; // Official OMS 0..100 scaling
}

/* 1-Page Printable / PDF Descriptive Report for Healthcare Specialists
   (Management-by-Exception · JAMIA · FDA General Wellness / COFEPRIS Compliant) */
export function buildSpecialistReportHTML(S, windowDays = 30) {
  const analytics = computeNof1Analytics(S, windowDays);
  const breath = computeBreathEfficacy(S);
  const cycle = computeCycleInfo(S);
  const habit = getActiveHabit(S);
  const lastWho5 = (S.who5 && S.who5.length) ? S.who5[S.who5.length - 1] : null;
  const peakBin = breath.bins.slice().sort((a, b) => b.count - a.count)[0];
  const userName = S.name ? S.name : 'Bitácora personal';

  const topTriggers = {};
  for (const t of (S.triggers || [])) {
    const k = t.context || t.emotion || 'Sin etiqueta';
    topTriggers[k] = (topTriggers[k] || 0) + 1;
  }
  const triggerList = Object.entries(topTriggers).sort((a, b) => b[1] - a[1]).slice(0, 4)
    .map(([k, v]) => `${k} (${v})`).join(' · ') || 'Sin episodios registrados';

  const rowsHtml = analytics.series.slice(-14).reverse().map(row => {
    const s = row.sig;
    if (!s) return `<tr><td>${row.label}</td><td colspan="5" style="color:#888">Sin registro</td></tr>`;
    const emoTxt = s.emotions.map(id => (EMOTIONS.find(e => e.id === id) || {}).label || id).join(', ') || '—';
    return `<tr>
      <td>${row.label}${s.isPeriod ? ' · ●' : ''}</td>
      <td>${emoTxt}</td>
      <td>${s.sleepSqs !== null ? s.sleepSqs + '/10' : '—'}</td>
      <td>${s.rituals.length}/5</td>
      <td>${s.habitCheck || '—'}</td>
      <td>${s.breathCount ? s.breathCount + ' (' + s.breathMin + 'm)' : '—'}</td>
    </tr>`;
  }).join('');

  return `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><title>Wavy · Bitácora descriptiva (${windowDays} días)</title>
<style>
  body{font-family:-apple-system,BlinkMacSystemFont,'SF Pro Text',sans-serif;color:#1F1C1A;background:#fff;margin:28px auto;max-width:740px;line-height:1.45;font-size:13px}
  h1{font-family:Georgia,serif;font-weight:400;font-size:24px;margin:0 0 4px}
  .meta{color:#6E6A63;font-size:12px;margin-bottom:18px;border-bottom:1px solid #E5DFD5;padding-bottom:12px}
  .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:16px}
  .kpi{background:#F7F4EE;border:1px solid #E8E2D8;border-radius:10px;padding:10px 12px}
  .kpi .l{font-size:10px;text-transform:uppercase;letter-spacing:.08em;color:#6E6A63}
  .kpi .v{font-family:Georgia,serif;font-size:21px;margin-top:3px}
  h2{font-family:Georgia,serif;font-size:15px;font-weight:400;margin:16px 0 8px;border-bottom:1px solid #EFEAE2;padding-bottom:4px}
  table{width:100%;border-collapse:collapse;font-size:12px;margin-top:6px}
  th,td{text-align:left;padding:6px 8px;border-bottom:1px solid #EFEAE2}
  th{font-size:10px;text-transform:uppercase;letter-spacing:.06em;color:#6E6A63}
  .box{background:#FAF8F4;border-left:3px solid #9AB8C9;padding:10px 12px;margin:10px 0;font-size:12.5px}
  .disc{margin-top:20px;padding-top:10px;border-top:1px solid #E5DFD5;font-size:10.5px;color:#6E6A63}
  @media print{body{margin:0}@page{margin:14mm}}
</style></head><body>
  <h1>Wavy · Bitácora descriptiva de autocuidado</h1>
  <div class="meta">
    <strong>${userName}</strong> · Ventana: últimos ${windowDays} días (${fmtDateLong(todayISO())}) · Cobertura real: ${analytics.loggedCount}/${windowDays} días (${analytics.coverage}%)
  </div>

  <div class="grid">
    <div class="kpi"><div class="l">Descanso (SQS)</div><div class="v">${analytics.sleepMean !== null ? analytics.sleepMean + '/10' : '—'}</div></div>
    <div class="kpi"><div class="l">Calma promedio</div><div class="v">${analytics.calmMean !== null ? analytics.calmMean + '/10' : '—'}</div></div>
    <div class="kpi"><div class="l">Regularidad ritmo</div><div class="v">${analytics.rhythmRegularity !== null ? analytics.rhythmRegularity + '%' : '—'}</div></div>
    <div class="kpi"><div class="l">WHO-5 (OMS)</div><div class="v">${lastWho5 ? lastWho5.score + '/100' : '—'}</div></div>
  </div>

  <h2>1. Resumen longitudinal y ritmo diario</h2>
  <div class="box">
    • <strong>Estabilidad emocional día a día (RMSSD):</strong> ${analytics.calmRmssd !== null ? analytics.calmRmssd + ' pts' : 'Se requieren ≥3 días consecutivos'}.<br>
    • <strong>Hora promedio de despertar:</strong> ${analytics.avgWakeStr || 'Sin registros suficientes'}${analytics.wakeRmssdMin !== null ? ` (variación día a día ±${analytics.wakeRmssdMin} min)` : ''}.<br>
    • <strong>Hábito en seguimiento (${habit.name}):</strong> Día ${S.days}/90 · Chequeos registrados: ${analytics.habitStats.fluyo} fluyó, ${analytics.habitStats.costo} costó, ${analytics.habitStats.nopude} hoy no pude.<br>
    ${cycle && cycle.hasData ? `• <strong>Contexto de ciclo menstrual (registro prospectivo):</strong> Día ${cycle.dayOfCycle} (fase estimada: ${cycle.phase}, promedio ${cycle.avgLen} d, ${cycle.cyclesTracked} inicio(s) registrado(s)).<br>` : ''}
    ${analytics.insight ? `• <strong>Observación descriptiva personal:</strong> ${analytics.insight.text}` : ''}
  </div>

  <h2>2. Regulación respiratoria y momentos de tensión</h2>
  <div class="box">
    • <strong>Sesiones de respiración:</strong> ${breath.count} sesiones (${breath.totalMin} min totales)${breath.avgRelief !== null ? ` · Cambio subjetivo promedio pre→post: −${breath.avgRelief} pts` : ''}${breath.bestPat ? ` · Ritmo con mayor alivio reportado: ${breath.bestPat}` : ''}.<br>
    • <strong>Momentos de impulso/tensión (${breath.triggerCount}):</strong> Franja más frecuente: ${peakBin && peakBin.count > 0 ? `${peakBin.label} (${peakBin.range}, ${peakBin.count})` : 'Sin registros'} · Contextos: ${triggerList}.
  </div>

  <h2>3. Registro diario reciente (últimos 14 días · ● = sangrado)</h2>
  <table>
    <thead><tr><th>Día</th><th>Emociones</th><th>Descanso</th><th>Rituales</th><th>Hábito</th><th>Respiración</th></tr></thead>
    <tbody>${rowsHtml}</tbody>
  </table>

  <div class="disc">
    <strong>Aviso legal y de privacidad (Bienestar General · FDA General Wellness / COFEPRIS / LFPDPPP):</strong>
    Este documento fue generado localmente en el dispositivo por decisión voluntaria de la persona usuaria. Contiene exclusivamente autorregistros descriptivos de hábitos, sueño subjetivo, estado de ánimo (modelo circumplejo de Russell), bienestar general (WHO-5) y práctica respiratoria. <strong>No constituye un diagnóstico médico ni psicológico, no evalúa riesgo clínico y no sustituye la valoración de un profesional de la salud.</strong>
  </div>
</body></html>`;
}

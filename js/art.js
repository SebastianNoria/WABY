/* ============================================================================
   WAVY V3.00NM · Human Pictorial Art Engine
   1. The 6 Human Medium Suns (Matte Vermilion Gouache, Saffron Summer Gouache,
      Burgundy Stone Lithograph, Cream Sienna Pen Sketch, Coral Áurea Gouache,
      Terracotta Alba Starburst) on Cotton Paper + 90 Distinct Daily Pieces!
   2. 15-Layer Gouache + Risograph Grain Ocean Coast (Continuous Phase, 4 Solar
      Periods, 44 Golden Fireflies, Silver Rain, Petal-Tide Breathing Orb)
   3. Day-1 Concentric Splash Sea + 1080×1920 / 1080×1350 Viral PNG Exporters
   ============================================================================ */

import { SUN_COLLECTION, EMOTIONS, SEAL_PALETTES } from './state.js';

function seeded(i, salt = 1) {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function hexToRgb(hex) {
  const h = (hex || '#FFFFFF').replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mixRgb(a, b, t) {
  const u = Math.max(0, Math.min(1, t));
  return [
    Math.round(a[0] + (b[0] - a[0]) * u),
    Math.round(a[1] + (b[1] - a[1]) * u),
    Math.round(a[2] + (b[2] - a[2]) * u)
  ];
}

let _sharedGrainPattern = null;
function getCottonGrainPattern(ctx) {
  if (_sharedGrainPattern) return _sharedGrainPattern;
  const off = document.createElement('canvas');
  off.width = 112;
  off.height = 112;
  const octx = off.getContext('2d');
  const img = octx.createImageData(112, 112);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const p = i / 4;
    const n = seeded(p, 7);
    const fiber = (p % 112) % 7 === 0 ? 6 : 0;
    const v = n > 0.5 ? 255 : 22;
    d[i] = v;
    d[i + 1] = Math.max(0, v - fiber);
    d[i + 2] = Math.max(0, v - 10);
    d[i + 3] = Math.round(7 + n * 11);
  }
  octx.putImageData(img, 0, 0);
  _sharedGrainPattern = ctx.createPattern(off, 'repeat');
  return _sharedGrainPattern;
}

/* ============================================================================
   CORE PICTORIAL SUN PAINTER (Shared by Full Stage, Mini Diptych & High-Res Seal)
   ============================================================================ */
export function paintHumanSun(ctx, w, h, opts = {}) {
  const {
    styleId = 'flat_vermilion',
    fuel = 5.0,
    dayStartFuel = 5.0,
    compareYesterday = false,
    time = 0,
    birthFlash = 0,
    holdVal = 0
  } = opts;

  const spec = SUN_COLLECTION.find(s => s.id === styleId) || SUN_COLLECTION[0];
  const shownFuel = compareYesterday ? dayStartFuel : fuel;
  const prog = Math.max(0, Math.min(1, (shownFuel - 5.0) / 95.0)); // Linear 0..1 across all 90 days!
  const prevProg = Math.max(0, Math.min(1, (dayStartFuel - 5.0) / 95.0));

  // 1. Homogeneous Matte Cotton Paper Awakening:
  // At 5.0% (Day 1) starts in intimate warm penumbra (#0B0908) with ember & sparks,
  // smoothly illuminating the true editorial paper pigment as constancy grows!
  const penumbra = styleId === 'lithograph_sun' ? [14, 5, 5] : [15, 12, 11];
  const paperRgb = hexToRgb(spec.paper);
  const paperAwake = Math.pow(prog, 0.58);
  const bgRgb = mixRgb(penumbra, paperRgb, 0.10 + 0.90 * paperAwake);

  ctx.save();
  ctx.fillStyle = `rgb(${bgRgb[0]},${bgRgb[1]},${bgRgb[2]})`;
  ctx.fillRect(0, 0, w, h);

  const cx = w * 0.5;
  const cy = h * 0.5;
  const minDim = Math.min(w, h);
  const maxR = minDim * 0.43;

  // Warm central atmospheric paper wash (illuminates paper fibers around the sun)
  const [dr, dg, db] = hexToRgb(spec.disc);
  const [rr, rg, rb] = hexToRgb(spec.ray2);
  const washRad = minDim * (0.24 + 0.46 * prog);
  const wash = ctx.createRadialGradient(cx, cy, minDim * 0.02, cx, cy, washRad);
  wash.addColorStop(0, `rgba(${rr},${rg},${rb},${0.22 + 0.24 * prog + birthFlash * 0.18})`);
  wash.addColorStop(0.52, `rgba(${dr},${dg},${db},${0.10 + 0.14 * prog})`);
  wash.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, w, h);

  // Day 1–18 Penumbra Fleeting Sparks (Sebas's poetic dark-room ember sparks!)
  if (prog < 0.35) {
    const sparkFade = 1 - prog / 0.35;
    for (let s = 0; s < 14; s++) {
      const cycle = (time * 0.55 + seeded(s, 3)) % 1;
      const pulse = Math.sin(cycle * Math.PI);
      if (pulse < 0.08) continue;
      const sa = seeded(s, 9) * Math.PI * 2 + cycle * 0.35;
      const sd = maxR * (0.22 + 0.68 * seeded(s, 15));
      const sx = cx + Math.cos(sa) * sd;
      const sy = cy + Math.sin(sa) * sd;
      const sr = minDim * (0.018 + 0.025 * seeded(s, 21));
      const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, sr * 2.4);
      sg.addColorStop(0, `rgba(255,243,205,${0.75 * pulse * sparkFade})`);
      sg.addColorStop(1, 'rgba(255,210,130,0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(sx, sy, sr * 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 2. Render the 90 Distinct Daily Physical Pieces (1..90)
  const totalPieces = 90;
  const exactPieces = prog * totalPieces;
  const prevPieces = prevProg * totalPieces;
  const visibleCount = Math.min(totalPieces, Math.max(1, Math.ceil(exactPieces + 0.02)));
  const baseR = minDim * (0.095 + 0.075 * prog) * (1 + 0.03 * Math.sin(time * 1.5) + 0.05 * holdVal);
  const slowRot = time * 0.032;

  ctx.save();
  ctx.translate(cx, cy);

  const goldenAngle = 2.39996323;

  for (let i = 0; i < visibleCount; i++) {
    // Fractional emergence so even +0.211% visibly elongates today's piece!
    const frac = i === 0
      ? Math.min(1, 0.45 + exactPieces * 0.55)
      : Math.max(0.08, Math.min(1, exactPieces - i + 0.38));

    const isTodayNew = !compareYesterday && (i + 1 > prevPieces) && (fuel > dayStartFuel + 0.01);
    const todayGlow = isTodayNew ? (0.55 + 0.45 * Math.sin(time * 3.6 + i) + birthFlash * 0.5) : 0;

    // Distribute 90 pieces across 3 harmonious concentric crowns (30 inner, 30 mid, 30 outer)
    const ringIdx = Math.floor(i / 30); // 0, 1, 2
    const slotInRing = i % 30;
    const crownAngle = (slotInRing / 30) * Math.PI * 2 + ringIdx * (Math.PI / 30) + slowRot * (ringIdx % 2 === 0 ? 1 : -0.6);

    if (styleId === 'flat_vermilion') {
      // 1. GOUACHE BERMELLÓN MATE + FACETAS LIMÓN
      const rIn = baseR * (0.78 + ringIdx * 0.32);
      const len = (maxR * (0.24 + ringIdx * 0.14 + 0.07 * seeded(i, 4))) * frac;
      const rOut = Math.min(maxR * 0.98, rIn + len);
      const halfW = baseR * (0.14 - ringIdx * 0.022) * frac;
      const sway = 0.03 * Math.sin(time * 1.4 + i * 0.7);

      ctx.save();
      ctx.rotate(crownAngle + sway);
      // Left facet (matte vermilion / burnt orange)
      ctx.fillStyle = ringIdx === 2 ? spec.ray2 : (i % 2 === 0 ? spec.disc : spec.ray);
      ctx.beginPath();
      ctx.moveTo(rIn, -halfW);
      ctx.quadraticCurveTo((rIn + rOut) * 0.52, -halfW * 0.55, rOut, 0);
      ctx.lineTo(rIn, 0);
      ctx.closePath();
      ctx.fill();

      // Right facet (contrasting lemon ochre / tangerine fold)
      ctx.fillStyle = ringIdx === 2 ? spec.ray : (i % 3 === 0 ? spec.ray2 : '#DF562C');
      ctx.beginPath();
      ctx.moveTo(rIn, halfW);
      ctx.quadraticCurveTo((rIn + rOut) * 0.52, halfW * 0.55, rOut, 0);
      ctx.lineTo(rIn, 0);
      ctx.closePath();
      ctx.fill();

      if (todayGlow > 0) {
        ctx.strokeStyle = `rgba(255,248,210,${0.65 * todayGlow})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
      ctx.restore();

    } else if (styleId === 'summer_gouache') {
      // 2. VERANO · GOUACHE AZAFRÁN Y PÉTALOS BOTÁNICOS TERRACOTA
      const a = i * goldenAngle + slowRot * 0.8;
      const rIn = baseR * (0.68 + 0.48 * (i / 90));
      const pLen = maxR * (0.26 + 0.16 * (i / 90)) * frac;
      const rOut = Math.min(maxR * 0.97, rIn + pLen);
      const pWid = baseR * (0.17 + 0.05 * seeded(i, 6)) * frac;

      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = i % 3 === 0 ? '#FFF1B8' : (i % 2 === 0 ? '#C94426' : '#E26A32');
      ctx.globalAlpha = 0.88;
      ctx.beginPath();
      ctx.moveTo(rIn, 0);
      ctx.bezierCurveTo(rIn + pLen * 0.35, -pWid, rIn + pLen * 0.78, -pWid * 0.55, rOut, 0);
      ctx.bezierCurveTo(rIn + pLen * 0.78, pWid * 0.55, rIn + pLen * 0.35, pWid, rIn, 0);
      ctx.closePath();
      ctx.fill();

      // Fine gouache central stamen vein + pollen bead
      ctx.strokeStyle = i % 3 === 0 ? '#C94426' : '#FFF3C4';
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.moveTo(rIn + pLen * 0.14, 0);
      ctx.lineTo(rIn + pLen * 0.72, 0);
      ctx.stroke();

      if (todayGlow > 0 || i % 4 === 0) {
        ctx.fillStyle = todayGlow > 0 ? '#FFFFFF' : '#FFF3C4';
        ctx.beginPath();
        ctx.arc(rOut + 3.5, 0, todayGlow > 0 ? 2.6 : 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

    } else if (styleId === 'lithograph_sun') {
      // 3. LITOGRAFÍA · GRABADO EN PIEDRA BURDEOS (180 agujas finísimas, CERO círculos que choquen)
      const a = (i / 90) * Math.PI * 2 + (seeded(i, 5) - 0.5) * 0.018;
      const petalWave = 0.82 + 0.18 * Math.sin(a * 12 + time * 1.1);
      const rStart = baseR * 0.72;
      const rEnd = Math.min(maxR * 0.98, baseR + (maxR - baseR) * (0.36 + 0.62 * (i / 90)) * petalWave * frac);
      const rInter = Math.min(maxR * 0.92, rStart + (rEnd - rStart) * 0.68);

      ctx.lineCap = 'round';
      ctx.strokeStyle = todayGlow > 0 ? '#FFFFFF' : (i % 3 === 0 ? '#D45222' : '#F4DFB0');
      ctx.lineWidth = todayGlow > 0 ? 1.8 : 1.15;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * rStart, Math.sin(a) * rStart);
      ctx.lineTo(Math.cos(a) * rEnd, Math.sin(a) * rEnd);
      ctx.stroke();

      // Secondary interstitial engraved brass needle
      const a2 = a + Math.PI / 90;
      ctx.strokeStyle = '#E8C57B';
      ctx.globalAlpha = 0.72 * frac;
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a2) * (baseR * 0.92), Math.sin(a2) * (baseR * 0.92));
      ctx.lineTo(Math.cos(a2) * rInter, Math.sin(a2) * rInter);
      ctx.stroke();
      ctx.globalAlpha = 1;

    } else if (styleId === 'cream_sketch') {
      // 4. SOL CREMA · PLUMA CALIGRÁFICA OCRE/SIENA Y ACHURADO A MANO
      const a = crownAngle + (seeded(i, 11) - 0.5) * 0.04;
      const rIn = baseR * 0.80;
      const rOut = Math.min(maxR * 0.96, rIn + maxR * (0.22 + ringIdx * 0.22 + 0.08 * seeded(i, 8)) * frac);
      const bend = (i % 2 === 0 ? 1 : -1) * baseR * 0.14;

      ctx.save();
      ctx.rotate(a);
      ctx.lineCap = 'round';
      ctx.strokeStyle = todayGlow > 0 ? '#7A290C' : (i % 2 === 0 ? '#9E431E' : '#C86B32');
      ctx.lineWidth = todayGlow > 0 ? 2.1 : (1.35 - ringIdx * 0.18);
      ctx.beginPath();
      ctx.moveTo(rIn, 0);
      ctx.quadraticCurveTo((rIn + rOut) * 0.52, bend, rOut, 0);
      ctx.stroke();

      // Parallel fine ink double-hairline + collar hatch tick
      ctx.strokeStyle = 'rgba(158,67,30,0.48)';
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.moveTo(rIn + 3, 2.4);
      ctx.quadraticCurveTo((rIn + rOut) * 0.5, bend + 2.6, rOut * 0.86, 1.4);
      ctx.moveTo(rIn * 1.04, -3.5);
      ctx.lineTo(rIn * 1.18, 3.5);
      ctx.stroke();
      ctx.restore();

    } else if (styleId === 'aurea_gouache') {
      // 5. ÁUREA · CORONAS ONDULADAS DE GOUACHE CORAL Y LÁGRIMAS FLOTANTES
      const a = crownAngle + Math.sin(time * 1.1 + i) * 0.025;
      const rIn = baseR * (0.72 + ringIdx * 0.28);
      const tLen = maxR * (0.28 + ringIdx * 0.15) * frac;
      const rOut = Math.min(maxR * 0.96, rIn + tLen);
      const w = baseR * 0.13 * frac;
      const wave = (i % 2 === 0 ? 1 : -1) * baseR * 0.16;

      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = ringIdx === 0 ? '#D65A47' : (ringIdx === 1 ? '#E8856A' : '#FCE4D6');
      ctx.globalAlpha = 0.86;
      ctx.beginPath();
      ctx.moveTo(rIn, -w);
      ctx.bezierCurveTo(rIn + tLen * 0.36, wave - w * 0.4, rIn + tLen * 0.74, -wave * 0.5, rOut, 0);
      ctx.bezierCurveTo(rIn + tLen * 0.74, -wave * 0.5 + w * 0.5, rIn + tLen * 0.36, wave + w * 0.4, rIn, w);
      ctx.closePath();
      ctx.fill();

      // Floating coral/cream teardrop at tip
      if (ringIdx >= 1 || todayGlow > 0) {
        const dropR = baseR * (todayGlow > 0 ? 0.075 : 0.048) * frac;
        ctx.fillStyle = todayGlow > 0 ? '#FFFFFF' : '#FFF3EA';
        ctx.beginPath();
        ctx.moveTo(rOut + 4, 0);
        ctx.quadraticCurveTo(rOut + 4 + dropR * 1.6, -dropR, rOut + 4 + dropR * 3, 0);
        ctx.quadraticCurveTo(rOut + 4 + dropR * 1.6, dropR, rOut + 4, 0);
        ctx.fill();
      }
      ctx.restore();

    } else {
      // 6. ALBA ESTELAR · AGUJAS CHAMPÁN, ESTRELLAS DE 4 PUNTAS Y POLVO DE ORO
      const a = crownAngle;
      const rIn = baseR * 0.74;
      const isCardinal = (i % 6 === 0);
      const rOut = Math.min(maxR * 0.97, rIn + maxR * ((isCardinal ? 0.68 : 0.34 + ringIdx * 0.16)) * frac);

      ctx.save();
      ctx.rotate(a);
      ctx.strokeStyle = todayGlow > 0 ? '#FFFFFF' : (i % 2 === 0 ? '#FFF4DC' : '#F0C987');
      ctx.lineWidth = isCardinal ? 1.65 : 1.05;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(rIn, 0);
      ctx.lineTo(rOut, 0);
      ctx.stroke();

      // Crisp 4-point celestial star at cardinal tips or today's new piece
      if (isCardinal || todayGlow > 0) {
        const sx = rOut + 5;
        const sr = baseR * (todayGlow > 0 ? 0.13 : 0.095) * frac;
        ctx.fillStyle = '#FFF8EA';
        ctx.beginPath();
        ctx.moveTo(sx - sr, 0);
        ctx.quadraticCurveTo(sx, -sr * 0.22, sx, -sr);
        ctx.quadraticCurveTo(sx, -sr * 0.22, sx + sr, 0);
        ctx.quadraticCurveTo(sx, sr * 0.22, sx, sr);
        ctx.quadraticCurveTo(sx, sr * 0.22, sx - sr, 0);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // 3. Hand-Crafted Organic Central Solar Disc (40-vertex slight artisanal wobble)
  ctx.fillStyle = spec.disc;
  ctx.beginPath();
  const steps = 44;
  for (let s = 0; s <= steps; s++) {
    const a = (s / steps) * Math.PI * 2;
    const wobble = 1 + 0.014 * Math.sin(a * 6 + 0.7) + 0.008 * Math.cos(a * 9);
    const r = baseR * 0.78 * wobble;
    if (s === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();

  if (styleId === 'cream_sketch') {
    ctx.strokeStyle = '#7A2E12';
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }

  // 98%–100% Exclusive Mastery Crown Star inside the Solar Disc!
  if (prog > 0.96) {
    const fiesta = (prog - 0.96) / 0.04;
    ctx.save();
    ctx.globalAlpha = 0.85 * fiesta;
    ctx.fillStyle = '#FFF8E6';
    ctx.beginPath();
    for (let k = 0; k < 20; k++) {
      const ka = (k / 20) * Math.PI * 2 + time * 0.2;
      const kr = k % 2 === 0 ? baseR * 0.46 : baseR * 0.20;
      if (k === 0) ctx.moveTo(Math.cos(ka) * kr, Math.sin(ka) * kr);
      else ctx.lineTo(Math.cos(ka) * kr, Math.sin(ka) * kr);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.restore(); // end translate(cx, cy)

  // 4. Tactile Cotton / Risograph Grain Overlay across entire sheet
  const pat = getCottonGrainPattern(ctx);
  if (pat) {
    ctx.fillStyle = pat;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.restore();
}

export class WavySunRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.styleId = 'flat_vermilion';
    this.fuel = 5.0;
    this.dayStartFuel = 5.0;
    this.compareYesterday = false;
    this.birthFlash = 0;
    this.holdVal = 0;
    this.holding = false;
    this.raf = 0;
    this.running = false;
    this.t0 = performance.now();
    this._bindTouch();
  }

  _bindTouch() {
    this.canvas.addEventListener('pointerdown', () => { this.holding = true; });
    window.addEventListener('pointerup', () => { this.holding = false; });
    window.addEventListener('pointercancel', () => { this.holding = false; });
  }

  setState({ styleId, fuel, dayStartFuel, compareYesterday, pulseBirth }) {
    if (styleId) this.styleId = styleId;
    if (typeof fuel === 'number') this.fuel = fuel;
    if (typeof dayStartFuel === 'number') this.dayStartFuel = dayStartFuel;
    if (typeof compareYesterday === 'boolean') this.compareYesterday = compareYesterday;
    if (pulseBirth) this.birthFlash = 1.0;
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = rect.width;
    this.h = rect.height;
    this.dpr = dpr;
    if (this.canvas.width !== Math.round(rect.width * dpr) || this.canvas.height !== Math.round(rect.height * dpr)) {
      this.canvas.width = Math.round(rect.width * dpr);
      this.canvas.height = Math.round(rect.height * dpr);
    }
  }

  start() {
    if (this.running) return;
    this.running = true;
    let prev = performance.now();
    const loop = (now) => {
      if (!this.running) return;
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      this.resize();
      if (this.w && this.h) {
        this.birthFlash = Math.max(0, this.birthFlash - dt * 0.9);
        this.holdVal += ((this.holding ? 1 : 0) - this.holdVal) * Math.min(1, dt * 5);
        this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
        paintHumanSun(this.ctx, this.w, this.h, {
          styleId: this.styleId,
          fuel: this.fuel,
          dayStartFuel: this.dayStartFuel,
          compareYesterday: this.compareYesterday,
          time: (now - this.t0) / 1000,
          birthFlash: this.birthFlash,
          holdVal: this.holdVal
        });
      }
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop() {
    this.running = false;
    if (this.raf) cancelAnimationFrame(this.raf);
  }
}

/* ============================================================================
   2. 15-LAYER GOUACHE + RISOGRAPH GRAIN OCEAN COAST (Continuous Wave Phase!)
   ============================================================================ */
function getSolarPalette() {
  const h = new Date().getHours() + new Date().getMinutes() / 60;
  if (h >= 5.5 && h < 9.5) {
    // Amanecer (Peach, lavender & soft gold)
    return {
      period: 'Amanecer',
      skyTop: '#D9CBE0', skyMid: '#F3D1C0', skyBot: '#FCE6C9',
      sunCol: '#FFF6DE', isNight: false,
      seaDeep: [46, 78, 102], seaShallow: [134, 174, 184], foam: 'rgba(255,248,238,0.62)'
    };
  }
  if (h >= 9.5 && h < 16.8) {
    // Mediodía (Alabaster sky & Mediterranean turquoise/slate)
    return {
      period: 'Luz de día',
      skyTop: '#C9DFEC', skyMid: '#E3EEF4', skyBot: '#F7F5EE',
      sunCol: '#FFFDF5', isNight: false,
      seaDeep: [34, 76, 102], seaShallow: [118, 170, 182], foam: 'rgba(255,255,255,0.66)'
    };
  }
  if (h >= 16.8 && h < 20.0) {
    // Golden Hour / Atardecer (Warm terracotta, amber & rose)
    return {
      period: 'Atardecer',
      skyTop: '#8E7D9B', skyMid: '#DF9B80', skyBot: '#F7D2A4',
      sunCol: '#FFE8B8', isNight: false,
      seaDeep: [42, 58, 84], seaShallow: [168, 134, 126], foam: 'rgba(255,238,214,0.58)'
    };
  }
  // Noche (Calm midnight indigo, crisp moon & 24 twinkling stars)
  return {
    period: 'Noche serena',
    skyTop: '#0E1624', skyMid: '#182538', skyBot: '#26384E',
    sunCol: '#F4F1E6', isNight: true,
    seaDeep: [13, 24, 38], seaShallow: [48, 72, 94], foam: 'rgba(226,236,248,0.36)'
  };
}

export function paintGouacheOceanFrame(ctx, w, h, state) {
  const {
    tension = 28,
    wavePhase = 0,
    time = 0,
    breathing = false,
    expand = 0.3,
    phaseProg = 0,
    phaseLabel = '',
    phaseSub = '',
    coSync = false,
    mini = false
  } = state;

  const pal = getSolarPalette();
  const uTen = Math.max(0, Math.min(1, tension / 100));

  // 1. Pictorial Sky Gradient
  const horizonY = h * 0.42;
  const sky = ctx.createLinearGradient(0, 0, 0, horizonY * 1.15);
  sky.addColorStop(0, pal.skyTop);
  sky.addColorStop(0.58, pal.skyMid);
  sky.addColorStop(1, pal.skyBot);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Stars at Night
  if (pal.isNight) {
    for (let s = 0; s < 24; s++) {
      const sx = seeded(s, 2) * w;
      const sy = seeded(s, 5) * horizonY * 0.85;
      const tw = 0.35 + 0.65 * Math.sin(time * 1.8 + s * 2.1) * 0.5 + 0.5;
      ctx.fillStyle = `rgba(248,245,235,${0.55 * tw * (1 - uTen * 0.5)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, (s % 4 === 0 ? 1.4 : 0.9), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Sun or Moon above horizon
  const bodyX = w * 0.5;
  const bodyY = horizonY * 0.62;
  const bodyR = Math.min(w, h) * (pal.isNight ? 0.055 : 0.075);
  const halo = ctx.createRadialGradient(bodyX, bodyY, bodyR * 0.2, bodyX, bodyY, bodyR * 3.6);
  halo.addColorStop(0, pal.sunCol);
  halo.addColorStop(0.35, pal.isNight ? 'rgba(244,241,230,0.22)' : 'rgba(255,236,195,0.42)');
  halo.addColorStop(1, 'rgba(255,236,195,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(bodyX, bodyY, bodyR * 3.6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = pal.sunCol;
  ctx.beginPath();
  ctx.arc(bodyX, bodyY, bodyR, 0, Math.PI * 2);
  ctx.fill();

  // 2. 15-Layer Multi-Harmonic Gouache Ocean Bands
  const layers = mini ? 9 : 15;
  for (let l = 0; l < layers; l++) {
    const depth = l / (layers - 1); // 0 = horizon, 1 = foreground shore
    const yBase = horizonY + Math.pow(depth, 1.32) * (h - horizonY) * 0.92;
    const amp = (2.2 + uTen * 16.5) * (0.25 + 0.95 * depth) * (breathing ? (0.75 + 0.28 * expand) : 1);
    const freq1 = 0.011 - depth * 0.004;
    const freq2 = 0.023 - depth * 0.006;
    const rgb = mixRgb(pal.seaDeep, pal.seaShallow, Math.pow(depth, 0.85));

    ctx.beginPath();
    const stepX = mini ? 10 : 7;
    const pts = [];
    for (let x = -stepX; x <= w + stepX; x += stepX) {
      const w1 = Math.sin(x * freq1 + wavePhase * (0.7 + depth * 0.6) + l * 0.85);
      const w2 = Math.cos(x * freq2 - wavePhase * 0.52 + l * 1.4) * 0.45;
      const wChop = uTen > 0.4 ? Math.sin(x * 0.048 + wavePhase * 1.4 + l) * (uTen - 0.4) * 0.5 : 0;
      const y = yBase + (w1 + w2 + wChop) * amp;
      pts.push([x, y]);
      if (x === -stepX) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.lineTo(w + stepX, h + 10);
    ctx.lineTo(-stepX, h + 10);
    ctx.closePath();
    ctx.fillStyle = `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
    ctx.fill();

    // Hand-painted Gouache Crest Brushstroke + Solar Specular Shimmer
    ctx.beginPath();
    for (let k = 0; k < pts.length; k++) {
      if (k === 0) ctx.moveTo(pts[k][0], pts[k][1]);
      else ctx.lineTo(pts[k][0], pts[k][1]);
    }
    ctx.strokeStyle = pal.foam;
    ctx.lineWidth = (mini ? 1.2 : 1.8) + depth * 3.2;
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  // 3. Atmospheric Biofeedback: Golden Fireflies (Calm / Co-Sync) or Silver Rain (Storm)
  if ((uTen <= 0.22 || coSync) && !mini) {
    const count = coSync ? 56 : 36;
    const alphaBoost = coSync ? 0.95 : (1 - uTen / 0.22) * 0.78;
    for (let f = 0; f < count; f++) {
      const fx = ((seeded(f, 31) * w) + Math.sin(time * 0.45 + f) * 26 + w) % w;
      const fy = h * (0.18 + 0.72 * seeded(f, 37)) - ((time * 12 + f * 17) % (h * 0.45)) * 0.25;
      const glow = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(time * 2.6 + f * 1.7));
      const fg = ctx.createRadialGradient(fx, fy, 0, fx, fy, 9);
      fg.addColorStop(0, `rgba(255,238,175,${alphaBoost * glow})`);
      fg.addColorStop(1, 'rgba(255,215,120,0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(fx, fy, 9, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (uTen >= 0.72 && !mini) {
    const storm = (uTen - 0.72) / 0.28;
    ctx.strokeStyle = `rgba(230,238,246,${0.28 * storm})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let r = 0; r < 85; r++) {
      const rx = ((seeded(r, 41) * w) - (time * 90) % w + w) % w;
      const ry = ((seeded(r, 43) * h) + (time * 340) % h) % h;
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 5, ry + 16);
    }
    ctx.stroke();
  }

  // 4. Subtle Risograph Grain
  const pat = getCottonGrainPattern(ctx);
  if (pat) {
    ctx.fillStyle = pat;
    ctx.fillRect(0, 0, w, h);
  }

  // 5. Breathing Petal-Tide Orb Overlay (Gentle 0.22 atmospheric mist — NEVER hides the sea!)
  if (breathing && !mini) {
    ctx.fillStyle = 'rgba(14, 20, 28, 0.22)';
    ctx.fillRect(0, 0, w, h);

    const ocx = w * 0.5;
    const ocy = h * 0.48;
    const minD = Math.min(w, h);
    const orbR = minD * (0.15 + 0.14 * expand);

    // Two counter-rotating organic tide-petal rings (Sebas's V1 signature!)
    for (let ring = 0; ring < 2; ring++) {
      const dir = ring === 0 ? 1 : -1;
      ctx.save();
      ctx.translate(ocx, ocy);
      ctx.rotate(time * 0.28 * dir);
      ctx.beginPath();
      for (let a = 0; a <= 72; a++) {
        const ang = (a / 72) * Math.PI * 2;
        const waveR = orbR * (1.04 + 0.045 * Math.sin(ang * 6 + time * 1.8 * dir));
        if (a === 0) ctx.moveTo(Math.cos(ang) * waveR, Math.sin(ang) * waveR);
        else ctx.lineTo(Math.cos(ang) * waveR, Math.sin(ang) * waveR);
      }
      ctx.closePath();
      ctx.strokeStyle = ring === 0 ? 'rgba(255,252,244,0.62)' : 'rgba(255,235,196,0.38)';
      ctx.lineWidth = ring === 0 ? 1.6 : 1.1;
      ctx.stroke();
      ctx.restore();
    }

    // Vitreous translucent inner core
    const core = ctx.createRadialGradient(ocx, ocy, 2, ocx, ocy, orbR);
    core.addColorStop(0, 'rgba(255,255,255,0.30)');
    core.addColorStop(1, 'rgba(255,255,255,0.06)');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(ocx, ocy, orbR, 0, Math.PI * 2);
    ctx.fill();

    // Smooth phase progress arc
    const arcR = orbR + 12;
    ctx.strokeStyle = 'rgba(255,255,255,0.92)';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(ocx, ocy, arcR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.01, phaseProg));
    ctx.stroke();

    // Single clean editorial cue inside the orb
    if (phaseLabel) {
      ctx.fillStyle = '#FFFDF9';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '400 24px "EB Garamond", Georgia, serif';
      ctx.fillText(phaseLabel, ocx, ocy - (phaseSub ? 8 : 0));
      if (phaseSub) {
        ctx.fillStyle = 'rgba(255,253,249,0.82)';
        ctx.font = '500 11px -apple-system, sans-serif';
        ctx.fillText(phaseSub, ocx, ocy + 15);
      }
    }
  }
}

export class WavyOceanRenderer {
  constructor(canvas, opts = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.mini = !!opts.mini;
    this.tension = opts.tension ?? 28;
    this.targetTension = this.tension;
    this.wavePhase = 0;
    this.breathing = false;
    this.expand = 0.3;
    this.phaseProg = 0;
    this.phaseLabel = '';
    this.phaseSub = '';
    this.coSync = false;
    this.running = false;
    this.raf = 0;
    this.t0 = performance.now();
  }

  setTension(v) {
    this.targetTension = Math.max(0, Math.min(100, Number(v) || 0));
  }

  setBreathFrame(frame) {
    if (!frame) {
      this.breathing = false;
      this.phaseLabel = '';
      this.phaseSub = '';
      return;
    }
    this.breathing = true;
    this.expand = frame.expand ?? 0.3;
    this.phaseProg = frame.phaseProg ?? 0;
    this.phaseLabel = frame.label || '';
    this.phaseSub = frame.sub || '';
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = rect.width;
    this.h = rect.height;
    this.dpr = dpr;
    if (this.canvas.width !== Math.round(rect.width * dpr) || this.canvas.height !== Math.round(rect.height * dpr)) {
      this.canvas.width = Math.round(rect.width * dpr);
      this.canvas.height = Math.round(rect.height * dpr);
    }
  }

  start() {
    if (this.running) return;
    this.running = true;
    let prev = performance.now();
    const loop = (now) => {
      if (!this.running) return;
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      this.resize();
      if (this.w && this.h) {
        this.tension += (this.targetTension - this.tension) * Math.min(1, dt * 4);
        // Continuous phase integration -> ZERO jump when sliding tension!
        const speed = 0.85 + (this.tension / 100) * 2.35;
        this.wavePhase += speed * dt;
        this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
        paintGouacheOceanFrame(this.ctx, this.w, this.h, {
          tension: this.tension,
          wavePhase: this.wavePhase,
          time: (now - this.t0) / 1000,
          breathing: this.breathing,
          expand: this.expand,
          phaseProg: this.phaseProg,
          phaseLabel: this.phaseLabel,
          phaseSub: this.phaseSub,
          coSync: this.coSync,
          mini: this.mini
        });
      }
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop() {
    this.running = false;
    if (this.raf) cancelAnimationFrame(this.raf);
  }
}

/* ============================================================================
   3. CONCENTRIC COAST RINGS FOR DAY-1 TACTILE SPLASH
   ============================================================================ */
export function renderSplashSeaRings(canvas, expand, time) {
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (canvas.width !== Math.round(rect.width * dpr)) {
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const w = rect.width, h = rect.height;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);

  const cx = w * 0.5, cy = h * 0.48;
  const base = Math.min(w, h) * (0.14 + 0.16 * expand);

  // Sunset warm halo
  const halo = ctx.createRadialGradient(cx, cy, base * 0.2, cx, cy, base * 2.5);
  halo.addColorStop(0, 'rgba(252,226,188,0.55)');
  halo.addColorStop(0.55, 'rgba(201,223,236,0.35)');
  halo.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, w, h);

  // 6 Concentric living Coast rings
  const cols = ['#7AA8BE', '#8FB8C9', '#A8C9D6', '#C6DCE4', '#E6D6BE', '#F2DFC4'];
  for (let r = 5; r >= 0; r--) {
    const rad = base * (0.55 + r * 0.24);
    ctx.beginPath();
    for (let k = 0; k <= 64; k++) {
      const a = (k / 64) * Math.PI * 2;
      const rr = rad + Math.sin(a * 5 + time * 1.8 + r) * (3 + expand * 5);
      if (k === 0) ctx.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
      else ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.strokeStyle = cols[r];
    ctx.lineWidth = 2.2;
    ctx.stroke();
  }
}

/* ============================================================================
   4. MOOD AURA POSTER + HIGH-RES VIRAL EXPORTERS (9:16 Stories & 4:5 Post)
   ============================================================================ */
export function renderMoodAuraPoster(canvas, emotionIds) {
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect();
  const w = rect.width || 340, h = rect.height || 330;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  paintAuraField(ctx, w, h, emotionIds);
}

function paintAuraField(ctx, w, h, emotionIds) {
  ctx.fillStyle = '#FAF7F2';
  ctx.fillRect(0, 0, w, h);
  const chosen = (emotionIds || []).map(id => EMOTIONS.find(e => e.id === id)).filter(Boolean);
  const spots = [
    [w * 0.32, h * 0.34],
    [w * 0.70, h * 0.42],
    [w * 0.48, h * 0.68]
  ];
  chosen.forEach((em, idx) => {
    const [sx, sy] = spots[idx % spots.length];
    const rad = Math.min(w, h) * 0.62;
    const g = ctx.createRadialGradient(sx, sy, 4, sx, sy, rad);
    g.addColorStop(0, em.a1);
    g.addColorStop(0.55, em.a2);
    g.addColorStop(1, 'rgba(250,247,242,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
  const pat = getCottonGrainPattern(ctx);
  if (pat) { ctx.fillStyle = pat; ctx.fillRect(0, 0, w, h); }
}

async function shareOrDownloadCanvas(canvas, filename, title) {
  return new Promise((resolve) => {
    canvas.toBlob(async (blob) => {
      if (!blob) { resolve(false); return; }
      const file = new File([blob], filename, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title });
          resolve(true);
          return;
        } catch {}
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 3000);
      resolve(true);
    }, 'image/png');
  });
}

export async function exportMoodStoriesPNG(S, checkin, gemLookup) {
  const c = document.createElement('canvas');
  c.width = 1080;
  c.height = 1920;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 1080, 1920);

  // Poster frame
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(84, 210, 912, 1320, 42);
  ctx.clip();
  paintAuraField(ctx, 1080, 1920, checkin.emotions);
  ctx.restore();

  ctx.strokeStyle = 'rgba(17,17,17,0.12)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(84, 210, 912, 1320, 42);
  ctx.stroke();

  // Draw placed vector crystal gems
  (checkin.stickers || []).forEach(st => {
    const gem = gemLookup.find(g => g.id === st.id);
    if (!gem) return;
    const gx = 84 + st.x * 912;
    const gy = 210 + st.y * 1320;
    ctx.save();
    ctx.translate(gx, gy);
    ctx.fillStyle = gem.c2;
    ctx.beginPath();
    ctx.arc(0, 0, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = gem.c1;
    ctx.beginPath();
    ctx.arc(-8, -8, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  const names = (checkin.emotions || []).map(id => (EMOTIONS.find(e => e.id === id) || {}).label).filter(Boolean).join(' · ');
  ctx.fillStyle = '#111111';
  ctx.textAlign = 'center';
  ctx.font = '400 72px "EB Garamond", Georgia, serif';
  ctx.fillText('Wavy', 540, 136);
  ctx.font = '400 50px "EB Garamond", Georgia, serif';
  ctx.fillText(names || 'Mapa emocional de hoy', 540, 1640);
  ctx.fillStyle = '#6E6E73';
  ctx.font = '500 26px -apple-system, sans-serif';
  ctx.fillText((S.me.name || 'Mi espacio') + (S.me.handle ? ` · @${S.me.handle}` : ''), 540, 1705);

  return shareOrDownloadCanvas(c, 'wavy-mapa-stories.png', 'Mi mapa en Wavy');
}

export async function exportPresenceSealPNG(S, ratio = '9:16', habitDay = 1) {
  const c = document.createElement('canvas');
  c.width = 1080;
  c.height = ratio === '4:5' ? 1350 : 1920;
  const ctx = c.getContext('2d');
  const pal = SEAL_PALETTES.find(p => p.id === S.sealPalette) || SEAL_PALETTES[0];

  const bg = ctx.createLinearGradient(0, 0, c.width, c.height);
  bg.addColorStop(0, pal.bg1);
  bg.addColorStop(1, pal.bg2);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, c.width, c.height);

  // Ex-Libris double border
  if (S.sealFormat === 'exlibris') {
    ctx.strokeStyle = pal.ink;
    ctx.globalAlpha = 0.22;
    ctx.lineWidth = 2;
    ctx.strokeRect(56, 56, c.width - 112, c.height - 112);
    ctx.strokeRect(72, 72, c.width - 144, c.height - 144);
    ctx.globalAlpha = 1;
  }

  // Stamp the user's real painted Sun in miniature!
  const sunSize = 360;
  const sunOff = document.createElement('canvas');
  sunOff.width = sunSize;
  sunOff.height = sunSize;
  paintHumanSun(sunOff.getContext('2d'), sunSize, sunSize, {
    styleId: S.sunStyle,
    fuel: S.fuel,
    dayStartFuel: S.dayStartFuel,
    time: 2.4
  });

  const sunY = ratio === '4:5' ? 190 : 340;
  ctx.save();
  ctx.beginPath();
  ctx.arc(540, sunY + sunSize / 2, sunSize / 2, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(sunOff, 540 - sunSize / 2, sunY);
  ctx.restore();

  ctx.fillStyle = pal.ink;
  ctx.textAlign = S.sealFormat === 'lyrics' ? 'left' : 'center';
  const tx = S.sealFormat === 'lyrics' ? 120 : 540;
  const quoteY = sunY + sunSize + 130;

  ctx.font = 'italic 54px "EB Garamond", Georgia, serif';
  const bio = `«${S.me.bio || 'Cuidando mi calma un día a la vez.'}»`;
  ctx.fillText(bio.slice(0, 46), tx, quoteY);
  if (bio.length > 46) ctx.fillText(bio.slice(46, 94), tx, quoteY + 68);

  ctx.font = '500 32px -apple-system, sans-serif';
  ctx.fillStyle = pal.acc;
  ctx.fillText(`${S.me.name || 'Wavy'} ${S.me.handle ? `· @${S.me.handle}` : ''}`, tx, quoteY + 165);

  ctx.fillStyle = pal.ink;
  ctx.globalAlpha = 0.72;
  ctx.font = '400 30px "EB Garamond", Georgia, serif';
  const statsLine = `Sol ${S.fuel.toFixed(1)}% · Día ${habitDay}/90${S.soundCapsule ? ` · ♪ ${S.soundCapsule.title}` : ''}`;
  ctx.fillText(statsLine, tx, quoteY + 225);

  ctx.textAlign = 'center';
  ctx.font = '500 24px -apple-system, sans-serif';
  const foot = pal.id === 'platinum' ? 'WAVY · EDICIÓN FUNDADOR NO. 001' : 'WAVY · DONDE TU CALMA SE ENCUENTRA CON LOS TUYOS';
  ctx.fillText(foot, 540, c.height - 105);
  ctx.globalAlpha = 1;

  return shareOrDownloadCanvas(c, `wavy-sello-${ratio.replace(':', 'x')}.png`, 'Mi Sello en Wavy');
}

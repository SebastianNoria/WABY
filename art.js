/* ============================================================================
   WAVY V2.00NM · Optical Light & Living Matter Engine (WebGL2 + Fine-Art 2D)
   Technique: Sculpted Light Physics, Volumetric Scattering, Kubelka-Munk Pigment,
   Anisotropic Gold Leaf & Optical Water Caustics (100% native GPU math @ 60fps)
   - 6 Museum-Grade Day-by-Day Evolving Suns (90 distinct daily visual artifacts)
   - Living Optical Ocean Coast (phase-continuous, solar-clock, breathes with you)
   ============================================================================ */

const VERT_SRC = `#version 300 es
precision highp float;
const vec2 POS[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
out vec2 vUv;
void main() {
  vec2 p = POS[gl_VertexID];
  vUv = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.0, 1.0);
}`;

/* ============================================================================
   1. WEBGL2 FRAGMENT SHADER — 6 MUSEUM-GRADE OPTICAL SUNS (Single-Pass 60fps)
   Modes: 0=Eliasson, 1=Kintsugi, 2=Alba, 3=Astrolabio, 4=Vidrio, 5=Aurora
   ============================================================================ */
const SUN_FRAG_SRC = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform vec2  u_res;
uniform float u_time;
uniform float u_prog;   // 0.0 (Day 1 / 5%) -> 1.0 (Day 90 / 100%)
uniform int   u_mode;
uniform vec2  u_touch;  // normalized (-1..1)
uniform float u_hold;   // 0..1 gentle touch-breathe

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.02 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

// Kubelka-Munk inspired pigment mixing (richer, warmer than naive RGB mix)
vec3 kmMix(vec3 a, vec3 b, float t) {
  vec3 sa = sqrt(max(a, vec3(0.001)));
  vec3 sb = sqrt(max(b, vec3(0.001)));
  vec3 m = mix(sa, sb, clamp(t, 0.0, 1.0));
  return m * m;
}

// Fine paper / mineral grain
float paperGrain(vec2 uv) {
  float g1 = hash(floor(uv * u_res * 0.55));
  float g2 = noise(uv * 110.0);
  return (g1 * 0.6 + g2 * 0.4) - 0.5;
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y);
  // Subtle magnetic pull toward user's finger when holding
  vec2 center = u_touch * (0.045 * u_hold);
  vec2 q = p - center;
  float r = length(q);
  float ang = atan(q.y, q.x);
  float t = u_time;
  float pr = clamp(u_prog, 0.0, 1.0);
  float breath = 1.0 + 0.025 * sin(t * 0.9) + 0.06 * u_hold;
  float grain = paperGrain(vUv);

  vec3 col = vec3(0.06, 0.055, 0.05);

  if (u_mode == 0) {
    // ── 0. ELIASSON · SOL DE ÁMBAR (Turrell Ganzfeld + Volumetric Solar Halo) ──
    vec3 nightBase = vec3(0.055, 0.048, 0.058);
    vec3 warmHaze  = vec3(0.22, 0.125, 0.065);
    vec3 amber     = vec3(0.95, 0.67, 0.25);
    vec3 cream     = vec3(1.00, 0.94, 0.80);

    float fog = fbm(q * 2.4 + vec2(t * 0.05, -t * 0.04));
    float fog2 = fbm(q * 4.5 + fog * 1.4 - t * 0.06);
    float coreR = mix(0.055, 0.235, pow(pr, 0.65)) * breath;

    // Background atmospheric light expands gradually across 90 days
    float atmos = exp(-r * mix(4.2, 1.45, pr)) * (0.32 + 0.72 * pr);
    col = mix(nightBase, warmHaze, clamp(atmos + fog * 0.14 * pr, 0.0, 1.0));

    // Volumetric crepuscular light bands
    float rays = 0.5 + 0.5 * sin(ang * 12.0 + fog * 3.0 + t * 0.18);
    float rayMask = exp(-r * mix(5.0, 1.85, pr)) * (0.08 + 0.34 * pr);
    col += amber * rays * rayMask * (0.55 + 0.45 * fog2);

    // Core glowing Eliasson sun disc + smooth atmospheric diffusion
    float disc = smoothstep(coreR + 0.055, coreR * 0.35, r);
    float corona = exp(-abs(r - coreR) * mix(16.0, 7.5, pr)) * (0.45 + 0.65 * pr);
    col += amber * corona * 0.85;
    col = mix(col, cream, disc * (0.72 + 0.28 * pr));

    // Subtle spectral caustics ring
    float caust = sin(r * 28.0 - t * 0.7 + fog * 5.0) * 0.5 + 0.5;
    col += vec3(1.0, 0.82, 0.52) * pow(caust, 4.0) * exp(-r * 3.2) * 0.18 * pr;
    col += grain * 0.028;

  } else if (u_mode == 1) {
    // ── 1. KINTSUGI · ORO EN OBSIDIANA (Matte Volcanic Ceramic + Molten 24k Gold) ──
    vec3 ceramicDark = vec3(0.062, 0.060, 0.065);
    vec3 ceramicWarm = vec3(0.125, 0.108, 0.095);
    vec3 goldDeep    = vec3(0.76, 0.53, 0.16);
    vec3 goldBright  = vec3(1.00, 0.89, 0.58);

    float tex = fbm(q * 7.5);
    float ceramicMask = smoothstep(0.42, 0.39, r);
    // Subtle studio light sweeping across ceramic texture
    vec2 lightPos = vec2(cos(t * 0.28) * 0.45, sin(t * 0.22) * 0.35) + u_touch * 0.35 * u_hold;
    float ceramicLight = exp(-length(q - lightPos) * 2.1);

    col = mix(ceramicDark, ceramicWarm, ceramicLight * (0.28 + 0.45 * pr) + tex * 0.15);

    // Voronoi gold fracture network glowing progressively from center outward
    vec2 gUv = q * 5.4 + fbm(q * 3.0) * 0.35;
    vec2 id = floor(gUv);
    vec2 f  = fract(gUv);
    float md1 = 8.0, md2 = 8.0;
    for (int y = -1; y <= 1; y++) {
      for (int x = -1; x <= 1; x++) {
        vec2 o = vec2(float(x), float(y));
        vec2 pt = o + 0.2 + 0.6 * vec2(hash(id + o), hash(id + o + 17.3));
        float d = length(f - pt);
        if (d < md1) { md2 = md1; md1 = d; }
        else if (d < md2) { md2 = d; }
      }
    }
    float edge = md2 - md1;
    float reach = mix(0.09, 0.48, pow(pr, 0.72)) * breath;
    float veinZone = smoothstep(reach + 0.06, reach - 0.04, r);
    float goldVein = smoothstep(0.055, 0.012, edge) * veinZone;

    // Anisotropic specular shimmer along gold veins
    float spec = pow(max(0.0, 1.0 - length(q - lightPos) * 1.4), 3.0);
    vec3 goldCol = mix(goldDeep, goldBright, clamp(0.35 + spec * 0.85 + 0.2 * sin(t * 1.4 + r * 12.0), 0.0, 1.0));

    // Inner molten heart
    float heart = exp(-r * mix(13.0, 4.4, pr)) * (0.65 + 0.5 * pr);
    col += goldCol * heart * 0.78;
    col = mix(col, goldCol, goldVein * (0.55 + 0.45 * pr));
    // Warm ceramic glaze rim
    col += goldDeep * smoothstep(0.025, 0.0, abs(r - 0.38)) * 0.25 * pr * ceramicMask;
    col += grain * 0.032;

  } else if (u_mode == 2) {
    // ── 2. ALBA · SEDA Y ACUARELA (Kubelka-Munk Pigment on Warm Cotton Paper) ──
    vec3 paper    = vec3(0.968, 0.953, 0.925); // #F7F3EC cotton linen
    vec3 peach    = vec3(0.91, 0.71, 0.62);
    vec3 dustyRose= vec3(0.84, 0.63, 0.67);
    vec3 ochreGold= vec3(0.92, 0.78, 0.48);
    vec3 sageMist = vec3(0.75, 0.82, 0.74);

    // Subtle organic watercolor warp
    float w1 = fbm(q * 2.8 + vec2(t * 0.04, -t * 0.03));
    float w2 = fbm(q * 5.2 + w1 * 1.5 - vec2(t * 0.03, t * 0.04));
    float rWarp = r + (w1 - 0.5) * 0.085 + (w2 - 0.5) * 0.035;

    float bloomR = mix(0.075, 0.37, pow(pr, 0.68)) * breath;
    float drop1 = smoothstep(bloomR + 0.09, bloomR * 0.15, rWarp);
    // Authentic watercolor wet-edge capillary ring
    float wetEdge = smoothstep(0.045, 0.0, abs(rWarp - bloomR * 0.88)) * (0.22 + 0.28 * pr);

    vec3 wash = kmMix(peach, ochreGold, 0.5 + 0.5 * sin(ang + w1 * 3.2 + t * 0.15));
    wash = kmMix(wash, dustyRose, smoothstep(-0.2, 0.6, q.y + (w2 - 0.5) * 0.3));
    wash = kmMix(wash, sageMist, 0.18 * pr * smoothstep(0.15, 0.45, r));

    col = kmMix(paper, wash, drop1 * (0.58 + 0.34 * pr));
    col = kmMix(col, vec3(0.78, 0.52, 0.46), wetEdge);
    // Warm sunlit center
    col = mix(col, vec3(1.0, 0.96, 0.86), exp(-r * mix(11.0, 4.8, pr)) * (0.45 + 0.45 * pr));
    col += grain * 0.036;

  } else if (u_mode == 3) {
    // ── 3. ASTROLABIO · CARTA CELESTE (Burgundy Velvet + Fine Horology Gold) ──
    vec3 velvetDeep = vec3(0.145, 0.045, 0.068);
    vec3 velvetGlow = vec3(0.28, 0.095, 0.115);
    vec3 goldInk    = vec3(0.95, 0.82, 0.54);

    float sheen = fbm(q * 3.5 + t * 0.03);
    col = mix(velvetDeep, velvetGlow, exp(-r * mix(3.8, 1.5, pr)) * (0.4 + 0.6 * pr) + sheen * 0.12);

    // Subtle guilloché harmonic wave sheen
    float guilloche = sin(r * 72.0 + sin(ang * 16.0 + t * 0.25) * 1.4) * 0.5 + 0.5;
    float dialMask = smoothstep(mix(0.12, 0.39, pr), 0.04, r);
    col += goldInk * pow(guilloche, 3.0) * dialMask * (0.06 + 0.14 * pr);

    // Central golden celestial core
    float core = exp(-r * mix(14.0, 5.2, pr)) * (0.65 + 0.45 * pr);
    col += mix(vec3(0.92, 0.68, 0.30), vec3(1.0, 0.95, 0.82), core) * core * 0.95;
    col += grain * 0.026;

  } else if (u_mode == 4) {
    // ── 4. VIDRIO · PRISMA MURANO (Dichroic Blown Glass + Soft Iridescent Caustics) ──
    vec3 pearl    = vec3(0.955, 0.945, 0.935);
    vec3 roseGlass= vec3(0.88, 0.72, 0.78);
    vec3 seaGlass = vec3(0.70, 0.84, 0.88);
    vec3 champ    = vec3(0.95, 0.85, 0.68);

    float f1 = fbm(q * 3.2 + vec2(t * 0.07, -t * 0.05));
    float f2 = fbm(q * 5.0 + f1 * 1.6);
    float rad = mix(0.08, 0.34, pow(pr, 0.65)) * breath;

    // Soft glass refraction & Fresnel rim
    float body = smoothstep(rad + 0.08, rad * 0.2, r);
    float rim  = exp(-abs(r - rad) * 18.0) * (0.45 + 0.55 * pr);

    // Chromatic dispersion (gentle, luxury — never harsh neon)
    float phase = ang * 2.0 + f1 * 4.5 + t * 0.35;
    vec3 prism = 0.5 + 0.5 * cos(phase + vec3(0.0, 1.8, 3.6));
    prism = mix(vec3(0.88, 0.84, 0.82), prism, 0.42);

    vec3 tint = mix(roseGlass, seaGlass, 0.5 + 0.5 * sin(ang + t * 0.2));
    tint = mix(tint, champ, f2 * 0.6);

    col = mix(pearl, tint, body * (0.48 + 0.32 * pr));
    // Dancing optical caustics
    float caust = sin(q.x * 16.0 + f1 * 6.0 + t * 0.5) * cos(q.y * 16.0 + f2 * 6.0 - t * 0.4);
    caust = smoothstep(0.35, 0.95, caust);
    col = mix(col, prism, rim * 0.55 + caust * exp(-r * 2.5) * 0.25 * pr);
    col += vec3(1.0, 0.98, 0.94) * exp(-r * mix(10.0, 4.5, pr)) * (0.42 + 0.35 * pr);
    col += grain * 0.022;

  } else {
    // ── 5. AURORA · SEDA BOREAL (Domain-Warped Volumetric Silk Curtains) ──
    vec3 twilight = vec3(0.068, 0.085, 0.115);
    vec3 sageSilk = vec3(0.48, 0.72, 0.64);
    vec3 goldSilk = vec3(0.92, 0.80, 0.56);
    vec3 lavSilk  = vec3(0.68, 0.58, 0.74);

    vec2 wp = q * 2.2;
    float q1 = fbm(wp + vec2(t * 0.06, -t * 0.04));
    float q2 = fbm(wp + q1 * 1.8 + vec2(-t * 0.05, t * 0.07));
    float ribbon = sin(q.x * 5.0 + q2 * 5.2 + t * 0.22) * 0.5 + 0.5;
    float envelope = exp(-r * mix(4.2, 1.55, pr)) * (0.35 + 0.75 * pr);

    vec3 silk = mix(sageSilk, lavSilk, clamp(q1, 0.0, 1.0));
    silk = mix(silk, goldSilk, smoothstep(0.45, 0.92, ribbon) * 0.65);

    col = twilight + silk * pow(ribbon, 1.6) * envelope * 0.95;
    col += vec3(0.98, 0.94, 0.84) * exp(-r * mix(13.0, 5.0, pr)) * (0.55 + 0.45 * pr);
    col += grain * 0.025;
  }

  // Gentle vignette keeping composition museum-framed
  float vig = smoothstep(1.18, 0.35, length(p));
  col = mix(col * 0.86, col, vig);

  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

/* ============================================================================
   2. WEBGL2 FRAGMENT SHADER — LIVING OPTICAL OCEAN COAST (Regulación)
   - Continuous 24h solar sky interpolation
   - Phase-continuous waves (u_wavePhase integrated on CPU — ZERO jumps!)
   - Physically breathes with u_breath (0..1)
   - Live storm-to-calm transition (rain + mist dissolve cleanly as arousal drops)
   ============================================================================ */
const OCEAN_FRAG_SRC = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform vec2  u_res;
uniform float u_time;
uniform float u_wavePhase;  // continuous integrated phase
uniform float u_arousal;    // 0.0 (glass calm) -> 1.0 (storm swell)
uniform float u_solar;      // 0..24 continuous hours
uniform float u_breath;     // 0..1 breath expansion
uniform float u_breathing;  // 0..1 active session blend
uniform vec2  u_ripple;     // touch ripple coords
uniform float u_rippleAge;  // seconds since touch

float hash(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.5);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = p * 2.04 + vec2(4.1, 1.9);
    a *= 0.5;
  }
  return v;
}

// Smooth 24-hour palette interpolation (never abrupt jumps!)
void solarPalette(float h, out vec3 skyTop, out vec3 skyHor, out vec3 sunCol, out vec3 seaDeep, out vec3 seaLight, out float isNight) {
  // Keyframes: 0=Night, 6.5=Dawn, 12.5=Noon, 18.5=Sunset, 22=Night
  vec3 nTop = vec3(0.055, 0.078, 0.145), nHor = vec3(0.135, 0.175, 0.265), nSun = vec3(0.86, 0.90, 0.98), nSea = vec3(0.035, 0.062, 0.115), nLit = vec3(0.15, 0.24, 0.36);
  vec3 dTop = vec3(0.56, 0.56, 0.69),    dHor = vec3(0.95, 0.78, 0.68),    dSun = vec3(1.00, 0.91, 0.78), dSea = vec3(0.24, 0.34, 0.44),    dLit = vec3(0.76, 0.65, 0.62);
  vec3 mTop = vec3(0.54, 0.71, 0.81),    mHor = vec3(0.92, 0.93, 0.91),    mSun = vec3(1.00, 0.98, 0.92), mSea = vec3(0.16, 0.36, 0.45),    mLit = vec3(0.52, 0.72, 0.76);
  vec3 sTop = vec3(0.30, 0.32, 0.46),    sHor = vec3(0.92, 0.64, 0.48),    sSun = vec3(1.00, 0.84, 0.58), sSea = vec3(0.16, 0.22, 0.31),    sLit = vec3(0.78, 0.55, 0.44);

  if (h < 5.0) {
    skyTop = nTop; skyHor = nHor; sunCol = nSun; seaDeep = nSea; seaLight = nLit; isNight = 1.0;
  } else if (h < 8.0) {
    float k = smoothstep(5.0, 8.0, h);
    skyTop = mix(nTop, dTop, k); skyHor = mix(nHor, dHor, k); sunCol = mix(nSun, dSun, k);
    seaDeep = mix(nSea, dSea, k); seaLight = mix(nLit, dLit, k); isNight = 1.0 - k;
  } else if (h < 12.0) {
    float k = smoothstep(8.0, 12.0, h);
    skyTop = mix(dTop, mTop, k); skyHor = mix(dHor, mHor, k); sunCol = mix(dSun, mSun, k);
    seaDeep = mix(dSea, mSea, k); seaLight = mix(dLit, mLit, k); isNight = 0.0;
  } else if (h < 16.5) {
    skyTop = mTop; skyHor = mHor; sunCol = mSun; seaDeep = mSea; seaLight = mLit; isNight = 0.0;
  } else if (h < 19.5) {
    float k = smoothstep(16.5, 19.5, h);
    skyTop = mix(mTop, sTop, k); skyHor = mix(mHor, sHor, k); sunCol = mix(mSun, sSun, k);
    seaDeep = mix(mSea, sSea, k); seaLight = mix(mLit, sLit, k); isNight = k * 0.25;
  } else if (h < 21.5) {
    float k = smoothstep(19.5, 21.5, h);
    skyTop = mix(sTop, nTop, k); skyHor = mix(sHor, nHor, k); sunCol = mix(sSun, nSun, k);
    seaDeep = mix(sSea, nSea, k); seaLight = mix(sLit, nLit, k); isNight = mix(0.25, 1.0, k);
  } else {
    skyTop = nTop; skyHor = nHor; sunCol = nSun; seaDeep = nSea; seaLight = nLit; isNight = 1.0;
  }
}

void main() {
  vec2 uv = vUv;
  float aspect = u_res.x / max(u_res.y, 1.0);
  float a = clamp(u_arousal, 0.0, 1.0);
  float br = clamp(u_breath, 0.0, 1.0);

  vec3 skyTop, skyHor, sunCol, seaDeep, seaLight;
  float isNight;
  solarPalette(u_solar, skyTop, skyHor, sunCol, seaDeep, seaLight, isNight);

  // Storm desaturates & deepens sky slightly when arousal rises
  vec3 stormSlate = vec3(0.18, 0.22, 0.27);
  skyTop = mix(skyTop, stormSlate, a * 0.58);
  skyHor = mix(skyHor, stormSlate * 1.35, a * 0.48);

  // Horizon gently rises & falls with user's breath!
  float hz = 0.54 + (br - 0.5) * 0.032 * u_breathing + sin(u_wavePhase * 0.22) * (0.004 + 0.01 * a);

  // Solar / Lunar body elevation smoothly driven by solar hour
  float sunY = hz + 0.14 + 0.14 * sin((u_solar - 6.0) / 12.0 * 3.14159);
  if (isNight > 0.55) sunY = hz + 0.24;
  vec2 sunPos = vec2(0.5, clamp(sunY, hz + 0.04, 0.84));
  vec2 dSun = (uv - sunPos) * vec2(aspect, 1.0);
  float sunDist = length(dSun);

  vec3 col;
  if (uv.y >= hz) {
    // ── SKY ──
    float sy = clamp((uv.y - hz) / (1.0 - hz), 0.0, 1.0);
    col = mix(skyHor, skyTop, pow(sy, 0.72));

    // Soft atmospheric clouds
    float cl = fbm(vec2(uv.x * 3.0 + u_wavePhase * 0.04, sy * 2.5));
    col = mix(col, mix(skyHor, vec3(0.95, 0.93, 0.90), 0.35), smoothstep(0.42, 0.82, cl) * (0.28 + 0.22 * a) * (1.0 - isNight * 0.55));

    // Sun / Moon luminous disc & halo (brightens softly on inhale)
    float discR = isNight > 0.5 ? 0.038 : 0.055;
    float halo = exp(-sunDist * mix(4.2, 6.2, a)) * (0.55 + 0.2 * br * u_breathing) * (1.0 - a * 0.45);
    float disc = smoothstep(discR + 0.012, discR * 0.65, sunDist) * (1.0 - a * 0.65);
    col += sunCol * halo * 0.75;
    col = mix(col, sunCol, disc * 0.88);

    // Subtle night stars
    if (isNight > 0.25) {
      vec2 sg = floor(uv * vec2(120.0, 80.0));
      float st = hash(sg);
      if (st > 0.992) {
        float tw = 0.5 + 0.5 * sin(u_time * (1.5 + st * 4.0) + st * 30.0);
        col += vec3(0.92, 0.95, 1.0) * tw * isNight * (1.0 - a * 0.8) * smoothstep(0.05, 0.35, sy);
      }
    }
  } else {
    // ── LIVING OPTICAL WATER ──
    float wy = clamp((hz - uv.y) / hz, 0.0, 1.0); // 0 at horizon -> 1 at foreground
    float depth = pow(wy, 0.78);

    // Multi-harmonic phase-continuous swell
    float x = (uv.x - 0.5) * aspect;
    float freq = mix(4.0, 13.0, a);
    float w1 = sin(x * freq + u_wavePhase * 1.15 + depth * 9.0);
    float w2 = sin(x * freq * 1.73 - u_wavePhase * 0.85 + depth * 15.0 + 1.4);
    float w3 = fbm(vec2(x * (2.6 + a * 4.2) + u_wavePhase * 0.25, depth * (5.5 + a * 7.0) - u_wavePhase * 0.45));

    // Touch ripple perturbation
    float rip = 0.0;
    if (u_rippleAge < 3.5) {
      float rd = length((uv - u_ripple) * vec2(aspect, 1.0));
      rip = sin(rd * 48.0 - u_rippleAge * 6.5) * exp(-rd * 9.0) * exp(-u_rippleAge * 1.1) * 0.16;
    }

    float waveH = (w1 * 0.45 + w2 * 0.28 + (w3 - 0.5) * 0.85) * (0.14 + 0.86 * a) + rip;

    // Base sea gradient from sky reflection near horizon to deep sea foreground
    col = mix(mix(skyHor, seaLight, 0.55), seaDeep, depth);

    // Subtle crest shading & foam lace in high arousal
    float crest = smoothstep(0.15, 0.85, waveH * 0.55 + 0.5);
    col = mix(col, seaLight, crest * (0.30 + 0.30 * a));
    float foam = smoothstep(0.68, 0.92, waveH * (0.45 + 0.75 * a)) * a * (0.25 + 0.55 * depth);
    col = mix(col, vec3(0.92, 0.94, 0.95), foam * 0.65);

    // Shimmering sun/moon specular reflection column across waves
    float spread = mix(0.055, 0.18, a) + depth * 0.16;
    float specX = exp(-abs(uv.x - 0.5 + waveH * 0.045) / spread);
    float glint = pow(clamp(0.5 + 0.5 * sin(depth * 42.0 - u_wavePhase * 1.8 + w3 * 5.0), 0.0, 1.0), mix(5.0, 2.2, a));
    col += sunCol * specX * (0.26 + 0.62 * glint) * (1.0 - a * 0.42) * (0.65 + 0.35 * (1.0 - depth));

    // Gentle optical caustics near foreground in calm state
    float caust = smoothstep(0.62, 0.96, sin(x * 14.0 + w3 * 6.0 + u_wavePhase * 0.4) * cos(depth * 18.0 - u_wavePhase * 0.3));
    col += sunCol * caust * (1.0 - a) * 0.14 * depth;
  }

  // Soft horizon atmospheric mist seam
  float hzMist = exp(-abs(uv.y - hz) * 26.0);
  col = mix(col, skyHor, hzMist * 0.42);

  // Subtle paper/film grain (zero sterile digital bands)
  col += (hash(floor(gl_FragCoord.xy * 0.7)) - 0.5) * 0.022;

  // When breathing is active, apply ONLY a gentle outer vignette (NEVER an opaque 94% wall!)
  // so the user watches the storm clear and fireflies appear live!
  if (u_breathing > 0.01) {
    float cDist = length((uv - 0.5) * vec2(aspect, 1.0));
    float vig = smoothstep(0.18, 0.95, cDist);
    col = mix(col, col * 0.68, vig * 0.58 * u_breathing);
  }

  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

/* ============================================================================
   WebGL2 Program Helper (with clean fallback check)
   ============================================================================ */
function createGLProgram(gl, fragSrc) {
  const compile = (type, src) => {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.warn('[WavyArt] Shader compile error:', gl.getShaderInfoLog(sh));
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  };
  const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
  const fs = compile(gl.FRAGMENT_SHADER, fragSrc);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.warn('[WavyArt] Program link error:', gl.getProgramInfoLog(prog));
    return null;
  }
  return prog;
}

function seeded(i, salt = 1) {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/* ============================================================================
   3. CONSTANCIA — 6 MUSEUM-GRADE DAY-BY-DAY EVOLVING SUNS CONTROLLER
   ============================================================================ */
const SUN_MODE_INDEX = {
  eliasson: 0,
  kintsugi: 1,
  alba: 2,
  astrolabio: 3,
  vidrio: 4,
  aurora: 5
};

export class WavySunRenderer {
  constructor(glCanvas, overlayCanvas) {
    this.glCanvas = glCanvas;
    this.ovCanvas = overlayCanvas;
    this.ovCtx = overlayCanvas.getContext('2d');
    this.gl = null;
    this.prog = null;
    this.u = {};

    this.modeId = 'eliasson';
    this.fuel = 5.0;
    this.dayStartFuel = 5.0;
    this.smoothFuel = 5.0;
    this.shielded = false;
    this.compareYesterday = false;

    this.touch = { x: 0, y: 0 };
    this.holdTarget = 0;
    this.holdVal = 0;
    this.birthFlash = 0;
    this.running = false;
    this.rafId = 0;
    this.startTs = performance.now();
    this.lastTs = performance.now();

    this._initGL();
    this._bindTouch();
  }

  _initGL() {
    try {
      const gl = this.glCanvas.getContext('webgl2', { antialias: false, powerPreference: 'high-performance', alpha: false });
      if (!gl) return;
      const prog = createGLProgram(gl, SUN_FRAG_SRC);
      if (!prog) return;
      this.gl = gl;
      this.prog = prog;
      this.u = {
        res:   gl.getUniformLocation(prog, 'u_res'),
        time:  gl.getUniformLocation(prog, 'u_time'),
        prog:  gl.getUniformLocation(prog, 'u_prog'),
        mode:  gl.getUniformLocation(prog, 'u_mode'),
        touch: gl.getUniformLocation(prog, 'u_touch'),
        hold:  gl.getUniformLocation(prog, 'u_hold')
      };
    } catch (e) {
      console.warn('[WavySun] WebGL2 unavailable, using crisp 2D fallback');
    }
  }

  _bindTouch() {
    const el = this.ovCanvas;
    const setPt = (e) => {
      const r = el.getBoundingClientRect();
      const cx = (e.touches ? e.touches[0].clientX : e.clientX) - r.left;
      const cy = (e.touches ? e.touches[0].clientY : e.clientY) - r.top;
      this.touch.x = ((cx / Math.max(r.width, 1)) - 0.5) * 2;
      this.touch.y = -(((cy / Math.max(r.height, 1)) - 0.5) * 2);
    };
    el.addEventListener('pointerdown', (e) => { setPt(e); this.holdTarget = 1; });
    el.addEventListener('pointermove', (e) => { if (this.holdTarget > 0) setPt(e); });
    const end = () => { this.holdTarget = 0; };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('pointerleave', end);
  }

  setState({ modeId, fuel, dayStartFuel, shielded, snap = false }) {
    if (modeId) this.modeId = modeId;
    if (typeof fuel === 'number') {
      if (fuel > this.fuel + 0.05 && !snap) this.birthFlash = 1.0;
      this.fuel = Math.max(5, Math.min(100, fuel));
      if (snap) this.smoothFuel = this.fuel;
    }
    if (typeof dayStartFuel === 'number') this.dayStartFuel = Math.max(5, Math.min(100, dayStartFuel));
    if (typeof shielded === 'boolean') this.shielded = shielded;
  }

  setCompareYesterday(flag) {
    this.compareYesterday = !!flag;
    if (!flag) this.birthFlash = 0.85;
  }

  resize() {
    const rect = this.ovCanvas.parentElement.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    const glDpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const ovDpr = Math.min(window.devicePixelRatio || 1, 2.0);

    if (this.glCanvas.width !== Math.round(w * glDpr) || this.glCanvas.height !== Math.round(h * glDpr)) {
      this.glCanvas.width = Math.round(w * glDpr);
      this.glCanvas.height = Math.round(h * glDpr);
    }
    if (this.ovCanvas.width !== Math.round(w * ovDpr) || this.ovCanvas.height !== Math.round(h * ovDpr)) {
      this.ovCanvas.width = Math.round(w * ovDpr);
      this.ovCanvas.height = Math.round(h * ovDpr);
    }
    this.cssW = w;
    this.cssH = h;
    this.ovDpr = ovDpr;
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.lastTs = performance.now();
    this.resize();
    const tick = (now) => {
      if (!this.running) return;
      const dt = Math.min(0.05, (now - this.lastTs) / 1000);
      this.lastTs = now;
      this.render((now - this.startTs) / 1000, dt);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  stop() {
    this.running = false;
    if (this.rafId) cancelAnimationFrame(this.rafId);
  }

  render(t, dt) {
    this.resize();
    const target = this.compareYesterday ? this.dayStartFuel : this.fuel;
    // Framerate-independent exponential smoothing (no 120Hz double-speed bug!)
    const k = 1 - Math.exp(-dt * 5.0);
    this.smoothFuel += (target - this.smoothFuel) * k;
    this.holdVal += (this.holdTarget - this.holdVal) * (1 - Math.exp(-dt * 4.0));
    if (this.birthFlash > 0) this.birthFlash = Math.max(0, this.birthFlash - dt * 0.65);

    const prog = Math.max(0, Math.min(1, (this.smoothFuel - 5.0) / 95.0));

    // 1. Render WebGL2 Optical Field
    if (this.gl && this.prog) {
      const gl = this.gl;
      gl.viewport(0, 0, this.glCanvas.width, this.glCanvas.height);
      gl.useProgram(this.prog);
      gl.uniform2f(this.u.res, this.glCanvas.width, this.glCanvas.height);
      gl.uniform1f(this.u.time, t);
      gl.uniform1f(this.u.prog, prog);
      gl.uniform1i(this.u.mode, SUN_MODE_INDEX[this.modeId] ?? 0);
      gl.uniform2f(this.u.touch, this.touch.x, this.touch.y);
      gl.uniform1f(this.u.hold, this.holdVal);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    } else {
      this._renderFallbackBg(prog);
    }

    // 2. Render 90 Distinct Day-by-Day Physical Relic Elements on HiDPI Overlay
    this._renderDayArtifacts(t, prog);
  }

  _renderFallbackBg(prog) {
    const ctx = this.ovCtx;
    const w = this.cssW, h = this.cssH;
    ctx.setTransform(this.ovDpr, 0, 0, this.ovDpr, 0, 0);
    const isLight = this.modeId === 'alba' || this.modeId === 'vidrio';
    ctx.fillStyle = isLight ? '#F7F3EC' : (this.modeId === 'astrolabio' ? '#250C12' : '#110F12');
    ctx.fillRect(0, 0, w, h);
    const cx = w * 0.5, cy = h * 0.5;
    const rad = Math.min(w, h) * (0.14 + 0.30 * prog);
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, rad);
    g.addColorStop(0, 'rgba(255,235,190,0.85)');
    g.addColorStop(0.5, 'rgba(218,164,86,0.35)');
    g.addColorStop(1, 'rgba(218,164,86,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  _renderDayArtifacts(t, prog) {
    const ctx = this.ovCtx;
    const w = this.cssW, h = this.cssH;
    ctx.setTransform(this.ovDpr, 0, 0, this.ovDpr, 0, 0);
    if (this.gl) ctx.clearRect(0, 0, w, h);

    const cx = w * 0.5 + this.touch.x * 10 * this.holdVal;
    const cy = h * 0.5 - this.touch.y * 10 * this.holdVal;
    const maxR = Math.min(w, h) * 0.42; // Safe vertical margin — zero clipping!

    // Day-by-day float: Day 1 starts with element #1 glowing as soon as fuel > 5.0
    const totalElems = 90;
    const exactDays = prog * totalElems; // 0..90
    const visibleCount = Math.min(totalElems, Math.max(1, Math.ceil(exactDays + 0.001)));
    const prevDays = Math.max(0, ((this.dayStartFuel - 5.0) / 95.0) * totalElems);
    const rotBase = t * (0.045 * (1 - 0.65 * this.holdVal));

    ctx.save();
    ctx.translate(cx, cy);

    // ── ALWAYS VISIBLE DAY-1 SPARK (fixes DPR & visual desert!) ──
    const sparkPulse = 1 + 0.14 * Math.sin(t * 2.2) + 0.25 * this.birthFlash;
    const isLightBg = this.modeId === 'alba' || this.modeId === 'vidrio';
    const sparkGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, 16 * sparkPulse);
    sparkGrad.addColorStop(0, isLightBg ? 'rgba(255,250,240,0.95)' : 'rgba(255,248,225,0.98)');
    sparkGrad.addColorStop(0.45, 'rgba(232,184,104,0.52)');
    sparkGrad.addColorStop(1, 'rgba(232,184,104,0)');
    ctx.fillStyle = sparkGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 16 * sparkPulse, 0, Math.PI * 2);
    ctx.fill();

    // ── 90 DISTINCT DAILY ELEMENTS TAILORED TO EACH MUSEUM MEDIUM ──
    const goldenAngle = 2.39996323; // 137.508° Fibonacci botanical/solar angle

    for (let i = 0; i < visibleCount; i++) {
      // Partial emergence for the currently growing day (so even +0.211% pillar #1 visibly grows!)
      const frac = i === 0
        ? Math.min(1, 0.38 + exactDays * 0.62)
        : Math.max(0, Math.min(1, exactDays - i + 0.35));
      if (frac <= 0.01) continue;

      const isTodayNew = !this.compareYesterday && (i + 1 > prevDays) && (this.fuel > this.dayStartFuel + 0.01);
      const highlight = isTodayNew ? (0.45 + 0.55 * Math.sin(t * 3.4 + i) * 0.5 + 0.5 + this.birthFlash * 0.4) : 0;

      const u = i / totalElems; // 0..1 progression index
      const angle = i * goldenAngle + rotBase * (i % 2 === 0 ? 1 : -0.65);

      if (this.modeId === 'eliasson') {
        // Tapered luminous golden filaments + orbital light motes
        const r0 = maxR * (0.14 + 0.36 * u);
        const len = maxR * (0.13 + 0.28 * seeded(i, 2) + 0.14 * u) * frac;
        const r1 = Math.min(maxR * 0.96, r0 + len);
        ctx.save();
        ctx.rotate(angle);
        const g = ctx.createLinearGradient(r0, 0, r1, 0);
        g.addColorStop(0, `rgba(255,242,204,${(0.58 + highlight * 0.35) * frac})`);
        g.addColorStop(0.65, `rgba(235,172,72,${(0.32 + highlight * 0.35) * frac})`);
        g.addColorStop(1, 'rgba(235,172,72,0)');
        ctx.strokeStyle = g;
        ctx.lineWidth = 1.1 + seeded(i, 3) * 1.4 + highlight * 1.1;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(r0, 0);
        ctx.lineTo(r1, 0);
        ctx.stroke();

        // Delicate luminous mote at filament tip
        ctx.fillStyle = `rgba(255,244,214,${(0.45 + highlight * 0.5) * frac})`;
        ctx.beginPath();
        ctx.arc(r1, 0, 1.1 + seeded(i, 4) * 1.2 + highlight * 1.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

      } else if (this.modeId === 'kintsugi') {
        // Branching organic 24k gold-leaf veins knitting the ceramic disk
        const baseA = i * goldenAngle * 0.72 + rotBase * 0.25;
        const r0 = maxR * (0.06 + 0.42 * Math.sqrt(u));
        const r1 = Math.min(maxR * 0.90, r0 + maxR * (0.14 + 0.18 * seeded(i, 5)) * frac);
        const bend = (seeded(i, 6) - 0.5) * 0.42;
        const x0 = Math.cos(baseA) * r0, y0 = Math.sin(baseA) * r0;
        const xm = Math.cos(baseA + bend) * ((r0 + r1) * 0.52), ym = Math.sin(baseA + bend) * ((r0 + r1) * 0.52);
        const x1 = Math.cos(baseA + bend * 0.5) * r1, y1 = Math.sin(baseA + bend * 0.5) * r1;

        ctx.strokeStyle = `rgba(248,214,128,${(0.42 + highlight * 0.52) * frac})`;
        ctx.lineWidth = 0.9 + (1 - u * 0.4) * 1.5 + highlight * 1.1;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo(xm, ym, x1, y1);
        ctx.stroke();

        // Tiny gold leaf specular node at joint
        ctx.fillStyle = `rgba(255,244,200,${(0.55 + highlight * 0.45) * frac})`;
        ctx.beginPath();
        ctx.arc(xm, ym, 1.0 + highlight * 1.4, 0, Math.PI * 2);
        ctx.fill();

      } else if (this.modeId === 'alba') {
        // Soft feathered mineral watercolor blooms + delicate botanical gold stamens (ZERO hard geometric ellipses!)
        const rDist = maxR * (0.06 + 0.64 * Math.sqrt(u));
        const pRad = maxR * (0.10 + 0.11 * seeded(i, 7)) * frac;
        const px = Math.cos(angle) * rDist;
        const py = Math.sin(angle) * rDist;
        const hues = [
          '216,144,130', // terracotta blush
          '232,184,110', // warm ochre
          '212,152,166', // dusty rose
          '156,180,152'  // botanical sage
        ];
        const rgb = hues[i % hues.length];
        const wg = ctx.createRadialGradient(px, py, 0, px, py, pRad);
        wg.addColorStop(0, `rgba(${rgb},${(0.20 + highlight * 0.22) * frac})`);
        wg.addColorStop(0.68, `rgba(${rgb},${(0.10 + highlight * 0.14) * frac})`);
        wg.addColorStop(0.88, `rgba(${rgb},${(0.18 + highlight * 0.18) * frac})`); // authentic wet capillary pigment rim
        wg.addColorStop(1, `rgba(${rgb},0)`);
        ctx.fillStyle = wg;
        ctx.beginPath();
        ctx.arc(px, py, pRad, 0, Math.PI * 2);
        ctx.fill();

        // Delicate gold-ink pollen fleck & stamen thread for day-by-day crispness
        const sx = Math.cos(angle) * (rDist * 0.85);
        const sy = Math.sin(angle) * (rDist * 0.85);
        ctx.strokeStyle = `rgba(176,130,68,${(0.24 + highlight * 0.5) * frac})`;
        ctx.lineWidth = 0.7 + highlight * 0.6;
        ctx.beginPath();
        ctx.moveTo(sx * 0.45, sy * 0.45);
        ctx.lineTo(sx, sy);
        ctx.stroke();
        ctx.fillStyle = `rgba(196,146,72,${(0.52 + highlight * 0.48) * frac})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 1.3 + highlight * 1.4, 0, Math.PI * 2);
        ctx.fill();

      } else if (this.modeId === 'astrolabio') {
        // Precision Swiss-horology / 19th-century observatory gold engraving
        const ringBand = i % 3;
        ctx.save();
        ctx.rotate(angle * 0.5 + rotBase * (ringBand === 0 ? 0.5 : -0.35));
        if (ringBand === 0) {
          // Fine solar engraved needle
          const r0 = maxR * (0.14 + 0.16 * u);
          const r1 = maxR * (0.34 + 0.56 * u) * frac;
          ctx.strokeStyle = `rgba(242,212,144,${(0.46 + highlight * 0.48) * frac})`;
          ctx.lineWidth = 0.75 + highlight * 0.85;
          ctx.beginPath();
          ctx.moveTo(r0, 0);
          ctx.lineTo(r1, 0);
          ctx.stroke();
        } else if (ringBand === 1) {
          // Delicate orbital arc segment
          const rArc = maxR * (0.20 + 0.68 * u);
          ctx.strokeStyle = `rgba(234,198,124,${(0.34 + highlight * 0.5) * frac})`;
          ctx.lineWidth = 0.7 + highlight * 0.8;
          ctx.beginPath();
          ctx.arc(0, 0, rArc, 0, (0.28 + 0.45 * seeded(i, 8)) * frac);
          ctx.stroke();
        } else {
          // Engraved 4-point celestial star
          const rs = maxR * (0.22 + 0.68 * Math.sqrt(u));
          const sz = (3.2 + seeded(i, 9) * 3.8 + highlight * 2.2) * frac;
          ctx.translate(rs, 0);
          ctx.fillStyle = `rgba(255,238,192,${(0.65 + highlight * 0.35) * frac})`;
          ctx.beginPath();
          ctx.moveTo(0, -sz); ctx.quadraticCurveTo(0, 0, sz, 0);
          ctx.quadraticCurveTo(0, 0, 0, sz); ctx.quadraticCurveTo(0, 0, -sz, 0);
          ctx.quadraticCurveTo(0, 0, 0, -sz);
          ctx.fill();
        }
        ctx.restore();

      } else if (this.modeId === 'vidrio') {
        // Blown dichroic Murano glass petal facets with bright Fresnel edges
        const rDist = maxR * (0.10 + 0.58 * Math.sqrt(u));
        const pLen = maxR * (0.14 + 0.10 * seeded(i, 10)) * frac;
        const pWid = pLen * 0.42;
        const tints = [
          ['rgba(218,176,192,', 'rgba(255,244,248,'],
          ['rgba(166,204,214,', 'rgba(240,252,255,'],
          ['rgba(234,206,162,', 'rgba(255,248,232,']
        ];
        const [fillC, rimC] = tints[i % tints.length];
        ctx.save();
        ctx.rotate(angle);
        ctx.translate(rDist, 0);
        ctx.fillStyle = `${fillC}${(0.15 + highlight * 0.16) * frac})`;
        ctx.strokeStyle = `${rimC}${(0.68 + highlight * 0.32) * frac})`;
        ctx.lineWidth = 0.9 + highlight * 0.9;
        ctx.beginPath();
        ctx.moveTo(-pLen * 0.4, 0);
        ctx.quadraticCurveTo(0, -pWid, pLen * 0.6, 0);
        ctx.quadraticCurveTo(0, pWid, -pLen * 0.4, 0);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

      } else {
        // Aurora · Seda Boreal — suspended starlight nodes & delicate silk arcs
        const rDist = maxR * (0.14 + 0.76 * Math.sqrt(u));
        const sx = Math.cos(angle) * rDist;
        const sy = Math.sin(angle) * rDist;
        if (i > 0) {
          const prevA = (i - 1) * goldenAngle + rotBase * ((i - 1) % 2 === 0 ? 1 : -0.65);
          const prevR = maxR * (0.14 + 0.76 * Math.sqrt((i - 1) / totalElems));
          ctx.strokeStyle = `rgba(182,222,208,${(0.16 + highlight * 0.35) * frac})`;
          ctx.lineWidth = 0.65 + highlight * 0.7;
          ctx.beginPath();
          ctx.moveTo(Math.cos(prevA) * prevR, Math.sin(prevA) * prevR);
          ctx.lineTo(sx, sy);
          ctx.stroke();
        }
        const twinkle = 0.6 + 0.4 * Math.sin(t * 2.0 + i * 1.7);
        ctx.fillStyle = `rgba(248,238,210,${(0.58 * twinkle + highlight * 0.42) * frac})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 1.3 + seeded(i, 11) * 1.7 + highlight * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // ── REAL CIRCLE SHIELD HALO (when a loved one holds your Sun today) ──
    if (this.shielded) {
      const sPulse = 1 + 0.025 * Math.sin(t * 1.6);
      ctx.strokeStyle = isLightBg ? 'rgba(186,144,86,0.45)' : 'rgba(248,220,152,0.52)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, maxR * 0.94 * sPulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // ── 100% PLENITUDE CELEBRATION SHIMMER (only when truly earned!) ──
    if (prog >= 0.995) {
      for (let k = 0; k < 24; k++) {
        const a = k * (Math.PI * 2 / 24) + t * 0.25;
        const rr = maxR * (0.72 + 0.22 * Math.sin(t * 1.1 + k));
        ctx.fillStyle = `rgba(255,244,210,${0.35 + 0.45 * Math.sin(t * 2.6 + k * 0.9)})`;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * rr, Math.sin(a) * rr, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }
}

/* ============================================================================
   4. REGULACIÓN — LIVING OPTICAL OCEAN COAST & TURRELL BREATH ORB
   ============================================================================ */
export class WavyOceanRenderer {
  constructor(glCanvas, overlayCanvas) {
    this.glCanvas = glCanvas;
    this.ovCanvas = overlayCanvas;
    this.ovCtx = overlayCanvas.getContext('2d');
    this.gl = null;
    this.prog = null;
    this.u = {};

    this.arousal = 0.18;
    this.smoothArousal = 0.18;
    this.wavePhase = 0;

    // Breath state driven by audio master clock
    this.breathing = false;
    this.breathBlend = 0;
    this.breathExpand = 0.25; // 0 (empty) -> 1 (full)
    this.phaseProg = 0;       // 0..1 linear progress of current phase (fixes frozen holds!)
    this.phaseKind = 'idle';  // 'countdown'|'intro'|'in'|'hold'|'out'|'holdOut'|'idle'
    this.phaseLabel = '';
    this.phaseSub = '';
    this.coSync = false;

    this.ripple = { x: 0.5, y: 0.35 };
    this.rippleAge = 10;

    // Rain threads & Golden fireflies (cleanly separated: rain > 0.52, fireflies < 0.38!)
    this.fireflies = Array.from({ length: 36 }, (_, i) => ({
      x: seeded(i, 21),
      y: 0.12 + seeded(i, 22) * 0.72,
      r: 1.2 + seeded(i, 23) * 2.1,
      ph: seeded(i, 24) * Math.PI * 2,
      sp: 0.45 + seeded(i, 25) * 0.9,
      dx: (seeded(i, 26) - 0.5) * 0.018
    }));
    this.rain = Array.from({ length: 56 }, (_, i) => ({
      x: seeded(i, 31),
      y: seeded(i, 32),
      len: 14 + seeded(i, 33) * 22,
      sp: 0.65 + seeded(i, 34) * 0.55
    }));

    this.running = false;
    this.rafId = 0;
    this.startTs = performance.now();
    this.lastTs = performance.now();
    this._activePointers = new Set();

    this._initGL();
    this._bindTouch();
  }

  _initGL() {
    try {
      const gl = this.glCanvas.getContext('webgl2', { antialias: false, powerPreference: 'high-performance', alpha: false });
      if (!gl) return;
      const prog = createGLProgram(gl, OCEAN_FRAG_SRC);
      if (!prog) return;
      this.gl = gl;
      this.prog = prog;
      this.u = {
        res:       gl.getUniformLocation(prog, 'u_res'),
        time:      gl.getUniformLocation(prog, 'u_time'),
        wavePhase: gl.getUniformLocation(prog, 'u_wavePhase'),
        arousal:   gl.getUniformLocation(prog, 'u_arousal'),
        solar:     gl.getUniformLocation(prog, 'u_solar'),
        breath:    gl.getUniformLocation(prog, 'u_breath'),
        breathing: gl.getUniformLocation(prog, 'u_breathing'),
        ripple:    gl.getUniformLocation(prog, 'u_ripple'),
        rippleAge: gl.getUniformLocation(prog, 'u_rippleAge')
      };
    } catch (e) {
      console.warn('[WavyOcean] WebGL2 unavailable, using 2D fallback');
    }
  }

  _bindTouch() {
    const el = this.ovCanvas;
    el.addEventListener('pointerdown', (e) => {
      this._activePointers.add(e.pointerId);
      const r = el.getBoundingClientRect();
      this.ripple.x = (e.clientX - r.left) / Math.max(r.width, 1);
      this.ripple.y = 1 - ((e.clientY - r.top) / Math.max(r.height, 1));
      this.rippleAge = 0;
      if (this._activePointers.size >= 2) this.coSync = true;
    });
    const up = (e) => {
      this._activePointers.delete(e.pointerId);
      if (this._activePointers.size < 2) this.coSync = false;
    };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('pointerleave', up);
  }

  setArousal(v) {
    this.arousal = Math.max(0, Math.min(1, Number(v) || 0));
  }

  setBreathFrame({ breathing, expand, phaseProg, kind, label, sub }) {
    this.breathing = !!breathing;
    if (typeof expand === 'number') this.breathExpand = expand;
    if (typeof phaseProg === 'number') this.phaseProg = phaseProg;
    if (kind !== undefined) this.phaseKind = kind;
    if (label !== undefined) this.phaseLabel = label;
    if (sub !== undefined) this.phaseSub = sub;
  }

  resize() {
    const rect = this.ovCanvas.parentElement.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    const glDpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const ovDpr = Math.min(window.devicePixelRatio || 1, 2.0);
    if (this.glCanvas.width !== Math.round(w * glDpr) || this.glCanvas.height !== Math.round(h * glDpr)) {
      this.glCanvas.width = Math.round(w * glDpr);
      this.glCanvas.height = Math.round(h * glDpr);
    }
    if (this.ovCanvas.width !== Math.round(w * ovDpr) || this.ovCanvas.height !== Math.round(h * ovDpr)) {
      this.ovCanvas.width = Math.round(w * ovDpr);
      this.ovCanvas.height = Math.round(h * ovDpr);
    }
    this.cssW = w;
    this.cssH = h;
    this.ovDpr = ovDpr;
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.lastTs = performance.now();
    this.resize();
    const tick = (now) => {
      if (!this.running) return;
      const dt = Math.min(0.05, (now - this.lastTs) / 1000);
      this.lastTs = now;
      this.render((now - this.startTs) / 1000, dt);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  stop() {
    this.running = false;
    if (this.rafId) cancelAnimationFrame(this.rafId);
  }

  render(t, dt) {
    this.resize();
    this.smoothArousal += (this.arousal - this.smoothArousal) * (1 - Math.exp(-dt * 4.5));
    this.breathBlend += ((this.breathing ? 1 : 0) - this.breathBlend) * (1 - Math.exp(-dt * 3.5));
    this.rippleAge += dt;

    // Strictly continuous phase integration (ZERO jumps when moving slider!)
    const speed = 0.55 + this.smoothArousal * 2.85;
    this.wavePhase += speed * dt;

    // Continuous solar clock (real local hours + minutes)
    const now = new Date();
    const solarHour = now.getHours() + now.getMinutes() / 60;

    if (this.gl && this.prog) {
      const gl = this.gl;
      gl.viewport(0, 0, this.glCanvas.width, this.glCanvas.height);
      gl.useProgram(this.prog);
      gl.uniform2f(this.u.res, this.glCanvas.width, this.glCanvas.height);
      gl.uniform1f(this.u.time, t);
      gl.uniform1f(this.u.wavePhase, this.wavePhase);
      gl.uniform1f(this.u.arousal, this.smoothArousal);
      gl.uniform1f(this.u.solar, solarHour);
      gl.uniform1f(this.u.breath, this.breathExpand);
      gl.uniform1f(this.u.breathing, this.breathBlend);
      gl.uniform2f(this.u.ripple, this.ripple.x, this.ripple.y);
      gl.uniform1f(this.u.rippleAge, this.rippleAge);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    } else {
      this._renderFallbackOcean();
    }

    this._renderAtmosphereAndOrb(t, dt, solarHour);
  }

  _renderFallbackOcean() {
    const ctx = this.ovCtx;
    const w = this.cssW, h = this.cssH;
    ctx.setTransform(this.ovDpr, 0, 0, this.ovDpr, 0, 0);
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#7292A8');
    g.addColorStop(0.5, '#E4D5C7');
    g.addColorStop(0.52, '#4F7788');
    g.addColorStop(1, '#1D3542');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  _renderAtmosphereAndOrb(t, dt, solarHour) {
    const ctx = this.ovCtx;
    const w = this.cssW, h = this.cssH;
    ctx.setTransform(this.ovDpr, 0, 0, this.ovDpr, 0, 0);
    if (this.gl) ctx.clearRect(0, 0, w, h);

    const a = this.smoothArousal;

    // 1. Silver rain threads ONLY when arousal > 0.52 (never overlapping fireflies!)
    if (a > 0.52) {
      const rainAlpha = Math.min(0.45, (a - 0.52) / 0.48 * 0.45);
      ctx.strokeStyle = `rgba(220,232,242,${rainAlpha})`;
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      for (const r of this.rain) {
        r.y = (r.y + r.sp * dt * (0.9 + a)) % 1.1;
        r.x = (r.x - r.sp * dt * 0.14 + 1) % 1;
        const rx = r.x * w, ry = r.y * h;
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 4, ry + r.len);
      }
      ctx.stroke();
    }

    // 2. Warm golden fireflies ONLY when calm (arousal < 0.38) OR in Co-Respiración!
    const ffStrength = this.coSync ? 0.95 : Math.max(0, (0.38 - a) / 0.38);
    if (ffStrength > 0.02) {
      for (const f of this.fireflies) {
        f.x = (f.x + f.dx * dt + 1) % 1;
        const fy = f.y + Math.sin(t * f.sp + f.ph) * 0.014;
        const glow = (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (1.2 + f.sp) + f.ph))) * ffStrength;
        const px = f.x * w, py = fy * h;
        const rad = f.r * (2.6 + (this.coSync ? 1.2 : 0));
        const g = ctx.createRadialGradient(px, py, 0, px, py, rad);
        g.addColorStop(0, `rgba(255,244,200,${0.92 * glow})`);
        g.addColorStop(0.5, `rgba(236,196,120,${0.36 * glow})`);
        g.addColorStop(1, 'rgba(236,196,120,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 3. Crystal-Clear Solar-Reactive Turrell Breathing Orb (during active session)
    if (this.breathBlend > 0.02) {
      const cx = w * 0.5;
      const cy = h * 0.48;
      const minSide = Math.min(w, h);
      const baseR = minSide * 0.14;
      const orbR = baseR + minSide * 0.13 * this.breathExpand;
      const alpha = this.breathBlend;

      // Solar-reactive tint (warm champagne at sunset/dawn, silver-pearl at noon/night, gold in Co-Sync)
      const isWarmHour = (solarHour >= 5.5 && solarHour <= 9.0) || (solarHour >= 16.5 && solarHour <= 20.5);
      const orbTint = this.coSync
        ? '244,206,132'
        : (isWarmHour ? '248,224,190' : '236,244,248');

      ctx.save();
      ctx.globalAlpha = alpha;

      // Outer luminous halo
      const halo = ctx.createRadialGradient(cx, cy, orbR * 0.2, cx, cy, orbR * 1.65);
      halo.addColorStop(0, `rgba(${orbTint},0.32)`);
      halo.addColorStop(0.6, `rgba(${orbTint},0.12)`);
      halo.addColorStop(1, `rgba(${orbTint},0)`);
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, orbR * 1.65, 0, Math.PI * 2);
      ctx.fill();

      // Inner translucent glass core
      const core = ctx.createRadialGradient(cx - orbR * 0.22, cy - orbR * 0.25, 2, cx, cy, orbR);
      core.addColorStop(0, `rgba(255,255,255,0.44)`);
      core.addColorStop(0.7, `rgba(${orbTint},0.18)`);
      core.addColorStop(1, `rgba(${orbTint},0.06)`);
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(cx, cy, orbR, 0, Math.PI * 2);
      ctx.fill();

      // Track ring
      const ringR = orbR + 10;
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
      ctx.stroke();

      // True phase progress arc (always moves smoothly during holds & Wim Hof retentions!)
      const p = Math.max(0.01, Math.min(1, this.phaseProg));
      ctx.strokeStyle = `rgba(${orbTint},0.92)`;
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx, cy, ringR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p);
      ctx.stroke();

      // Clean editorial phase cue centered in orb
      if (this.phaseLabel) {
        ctx.fillStyle = 'rgba(255,255,255,0.96)';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '400 22px "EB Garamond", Georgia, serif';
        ctx.fillText(this.phaseLabel, cx, cy - (this.phaseSub ? 9 : 0));
        if (this.phaseSub) {
          ctx.fillStyle = 'rgba(255,255,255,0.78)';
          ctx.font = '500 11px -apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif';
          ctx.fillText(this.phaseSub, cx, cy + 15);
        }
      }

      ctx.restore();
    }
  }
}

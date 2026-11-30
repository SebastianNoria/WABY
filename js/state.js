/* ============================================================================
   WAVY V3.00NM · State Store, Multi-Account, Deep-Link Pact & Lossless Migration
   - Supports ?user=alias & ?pact=handle & full V1/V2 -> V3 lossless migration
   - 19 Russell 2D Circumplex Emotions (100% Free)
   - 24 Validated Biopsychosocial Signals (Cuerpo · Nutrición · Mente · Vínculo)
   - 6 Human Pictorial Suns · 10 Specialized 90-Day Habits · 7 Spirit Traditions
   ============================================================================ */

export const WAVY_VERSION = 'V3.00NM';
export const DEV_PASS = 'milena01';
export const PILLAR_VAL = 95 / 450; // 5 daily pillars × 90 days = 450 micro-steps (5.0% -> 100.0%)

export function getActiveAccountAlias() {
  try {
    const params = new URLSearchParams(window.location.search);
    const u = (params.get('user') || '').trim().toLowerCase().replace(/[^a-z0-9._-]/g, '');
    if (u) return u;
  } catch {}
  return localStorage.getItem('wavy_active_alias') || 'default';
}

export function getStorageKey() {
  const alias = getActiveAccountAlias();
  return alias === 'default' ? 'wavy_v30_state' : `wavy_v30_user_${alias}`;
}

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
  return new Date(y, m - 1, d).toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric' }).replace('.', '');
}

export function fmtDateLong(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function fmtAncientDate(iso) {
  const s = iso || todayISO();
  const [y, m, d] = s.split('-');
  return `${d} · ${m} · ’${String(y).slice(-2)}`;
}

/* ── 19 RUSSELL 2D CIRCUMPLEX EMOTIONS (6 Core + 13 Matices — 100% Free!) ── */
export const EMOTIONS = [
  // 6 Primary Visible
  { id: 'calma',          label: 'Calma',          glyph: '≈', core: true,  v:  0.68, a: -0.55, a1: '#CFE2EC', a2: '#DFECE6', topic: 'Atención' },
  { id: 'gratitud',       label: 'Gratitud',       glyph: '✦', core: true,  v:  0.86, a:  0.15, a1: '#F3DFB4', a2: '#F6EBD2', topic: 'Vínculos' },
  { id: 'enfoque',        label: 'Enfoque',        glyph: '◈', core: true,  v:  0.62, a:  0.34, a1: '#D5E4D5', a2: '#EBF0DF', topic: 'Atención' },
  { id: 'inquietud',      label: 'Inquietud',      glyph: '∿', core: true,  v: -0.58, a:  0.68, a1: '#DFD2E8', a2: '#F0D5D8', topic: 'Emociones' },
  { id: 'cansancio',      label: 'Agotamiento',    glyph: '☾', core: true,  v: -0.45, a: -0.74, a1: '#DDD8D0', a2: '#CED8E2', topic: 'Emociones' },
  { id: 'impulso',        label: 'Impulso',        glyph: '⚡', core: true,  v: -0.52, a:  0.82, a1: '#F2C9BE', a2: '#EED6B5', topic: 'Emociones' },
  // 13 Deep Nuances (Más matices ▾)
  { id: 'plenitud',       label: 'Plenitud',       glyph: '❂', core: false, v:  0.90, a:  0.25, a1: '#F4DFB0', a2: '#F2C9B8', topic: 'Vínculos' },
  { id: 'ternura',        label: 'Ternura',        glyph: '♡', core: false, v:  0.80, a: -0.22, a1: '#F4D4DC', a2: '#F7E3D4', topic: 'Vínculos' },
  { id: 'claridad',       label: 'Claridad',       glyph: '❖', core: false, v:  0.72, a:  0.22, a1: '#D4E6EC', a2: '#EBF2E3', topic: 'Atención' },
  { id: 'quietud',        label: 'Quietud',        glyph: '○', core: false, v:  0.58, a: -0.76, a1: '#DAE3EA', a2: '#EAE8E1', topic: 'Atención' },
  { id: 'alivio',         label: 'Alivio',         glyph: '⚘', core: false, v:  0.66, a: -0.48, a1: '#D6E8DA', a2: '#E4EEF0', topic: 'Emociones' },
  { id: 'compasion',      label: 'Compasión',      glyph: '∞', core: false, v:  0.74, a: -0.15, a1: '#F1D8DF', a2: '#E2E9DA', topic: 'Vínculos' },
  { id: 'asombro',        label: 'Asombro',        glyph: '✧', core: false, v:  0.78, a:  0.48, a1: '#F5E2B8', a2: '#D8E3F2', topic: 'Atención' },
  { id: 'nostalgia',      label: 'Nostalgia',      glyph: '❧', core: false, v: -0.16, a: -0.38, a1: '#EED8C4', a2: '#DDD5E6', topic: 'Vínculos' },
  { id: 'ambivalencia',   label: 'Ambivalencia',   glyph: '⇄', core: false, v: -0.12, a:  0.20, a1: '#E6DEC8', a2: '#D5DCE6', topic: 'Emociones' },
  { id: 'sensibilidad',   label: 'Sensibilidad',   glyph: '💧', core: false, v: -0.22, a:  0.12, a1: '#DCE4F0', a2: '#F1DAE2', topic: 'Emociones' },
  { id: 'vulnerabilidad', label: 'Vulnerabilidad', glyph: '❀', core: false, v: -0.28, a:  0.18, a1: '#F2DCE0', a2: '#E5DFEE', topic: 'Vínculos' },
  { id: 'vacio',          label: 'Vacío',          glyph: '◌', core: false, v: -0.72, a: -0.62, a1: '#D8D8DC', a2: '#CFCAD6', topic: 'Emociones' },
  { id: 'ira',            label: 'Ira',            glyph: '△', core: false, v: -0.70, a:  0.84, a1: '#EFC0B8', a2: '#EAD1B5', topic: 'Emociones' }
];

/* ── LAYER 1: 5 DAILY REGULATORY ANCHORS (15-Second Surface) ── */
export const DAILY_ANCHORS = [
  { id: 'agua',      label: 'Agua',      a1: '#D6E6F0' },
  { id: 'sol',       label: 'Luz solar', a1: '#F5E4B8' },
  { id: 'cuerpo',    label: 'Cuerpo',    a1: '#D8E8D6' },
  { id: 'nutricion', label: 'Nutrición', a1: '#F2DCCB' },
  { id: 'vinculo',   label: 'Vínculo',   a1: '#F2D6DE' }
];

/* ── LAYER 2: 24 MULTIDISCIPLINARY BIOPSYCHOSOCIAL SIGNALS
   Validated for Psychologist, Psychiatrist, Nutritionist & Physician ── */
export const BIOPSYCHO_DOMAINS = [
  { id: 'cuerpo',    label: 'Cuerpo',    specialist: 'Medicina / Fisiología' },
  { id: 'nutricion', label: 'Nutrición', specialist: 'Nutriología / Metabolismo' },
  { id: 'mente',     label: 'Mente',     specialist: 'Psicología / Psiquiatría' },
  { id: 'vinculo',   label: 'Vínculo',   specialist: 'Terapia Relacional' }
];

export const BIOPSYCHO_CATEGORIES = [
  // CUERPO (6)
  { id: 'energia_fisica', domain: 'cuerpo', label: 'Energía física', opts: ['Vital', 'Estable', 'Pesadez', 'Agotamiento físico'], riskOpts: ['Pesadez', 'Agotamiento físico'] },
  { id: 'tension_somatica', domain: 'cuerpo', label: 'Tensión o dolor', multi: true, opts: ['Cuerpo suelto', 'Mandíbula / cuello', 'Pecho opresivo', 'Cabeza / migraña', 'Espalda'], riskOpts: ['Mandíbula / cuello', 'Pecho opresivo', 'Cabeza / migraña'] },
  { id: 'autonomico', domain: 'cuerpo', label: 'Señal autonómica', opts: ['Pulso sereno', 'Respiración corta', 'Palpitaciones', 'Manos frías / sudor'], riskOpts: ['Respiración corta', 'Palpitaciones', 'Manos frías / sudor'] },
  { id: 'calidad_sueno_det', domain: 'cuerpo', label: 'Sueño nocturno', opts: ['Reparador', 'Costó conciliar', 'Despertares nocturnos', 'Despertar precoz', 'Sueño superficial'], riskOpts: ['Costó conciliar', 'Despertares nocturnos', 'Despertar precoz'] },
  { id: 'movimiento_tipo', domain: 'cuerpo', label: 'Movimiento hoy', opts: ['Fuerza / Calistenia', 'Caminata', 'Cardio / Deporte', 'Movilidad / Yoga', 'Sedentario hoy'], riskOpts: ['Sedentario hoy'] },
  { id: 'luz_entorno_fis', domain: 'cuerpo', label: 'Luz y aire libre', opts: ['Sol matutino', 'Aire libre', 'Ducha fría', 'Encierro todo el día'], riskOpts: ['Encierro todo el día'] },

  // NUTRICIÓN (6)
  { id: 'calidad_nutri', domain: 'nutricion', label: 'Alimentación', opts: ['Comida real completa', 'Balanceada', 'Picoteo por ansiedad', 'Ultraprocesados', 'Salté comidas'], riskOpts: ['Picoteo por ansiedad', 'Ultraprocesados', 'Salté comidas'] },
  { id: 'hambre_saciedad', domain: 'nutricion', label: 'Hambre y saciedad', opts: ['Hambre física real', 'Hambre emocional', 'Sin apetito (nudo)', 'Comí hasta pesadez'], riskOpts: ['Hambre emocional', 'Sin apetito (nudo)', 'Comí hasta pesadez'] },
  { id: 'digestion_eje', domain: 'nutricion', label: 'Digestión', multi: true, opts: ['Digestión ligera', 'Inflamación / distensión', 'Acidez / reflujo', 'Tránsito lento', 'Náusea / colitis'], riskOpts: ['Inflamación / distensión', 'Acidez / reflujo', 'Náusea / colitis'] },
  { id: 'hidratacion_nivel', domain: 'nutricion', label: 'Hidratación real', opts: ['Óptima (2L+)', 'Suficiente', 'Poca agua hoy', 'Refrescos / azúcar líquida'], riskOpts: ['Poca agua hoy', 'Refrescos / azúcar líquida'] },
  { id: 'cafeina_timing', domain: 'nutricion', label: 'Cafeína y estimulantes', opts: ['Sin cafeína', '1–2 tazas antes de 14h', 'Cafeína tarde (>14h)', 'Exceso (3+ tazas)'], riskOpts: ['Cafeína tarde (>14h)', 'Exceso (3+ tazas)'] },
  { id: 'glucosa_sustancias', domain: 'nutricion', label: 'Antojos / Alcohol', opts: ['Estable sin antojos', 'Antojo dulce intenso', 'Alcohol social', 'Consumo por estrés'], riskOpts: ['Antojo dulce intenso', 'Consumo por estrés'] },

  // MENTE (6)
  { id: 'claridad_cognitiva', domain: 'mente', label: 'Claridad mental', opts: ['Mente nítida', 'Enfoque sostenido', 'Dispersión', 'Niebla mental'], riskOpts: ['Dispersión', 'Niebla mental'] },
  { id: 'rumiacion', domain: 'mente', label: 'Flujo de pensamiento', opts: ['En el presente', 'Preocupación futura', 'Dándole vueltas al pasado', 'Pensamiento acelerado'], riskOpts: ['Preocupación futura', 'Dándole vueltas al pasado', 'Pensamiento acelerado'] },
  { id: 'dialogo_interno', domain: 'mente', label: 'Diálogo interno', opts: ['Compasivo conmigo', 'Neutral', 'Autoexigencia alta', 'Autocrítica dura / culpa'], riskOpts: ['Autocrítica dura / culpa'] },
  { id: 'carga_estres', domain: 'mente', label: 'Carga del día', opts: ['Fluida y manejable', 'Exigente con pausas', 'Sobrecarga laboral/estudio', 'Saturación total'], riskOpts: ['Sobrecarga laboral/estudio', 'Saturación total'] },
  { id: 'uso_pantallas', domain: 'mente', label: 'Relación con pantallas', opts: ['Uso intencional', 'Trabajo extenso', 'Scroll automático', 'Pantalla en cama de noche'], riskOpts: ['Scroll automático', 'Pantalla en cama de noche'] },
  { id: 'regulacion_impulso', domain: 'mente', label: 'Freno ejecutivo', opts: ['En calma sin impulsos', 'Noté impulso y pausé', 'Costó sostener', 'Actué en automático'], riskOpts: ['Actué en automático'] },

  // VÍNCULO (6)
  { id: 'calidad_conexion', domain: 'vinculo', label: 'Calidad de conexión', opts: ['Me sentí acompañado', 'Charla genuina', 'Trato superficial', 'Sensación de soledad'], riskOpts: ['Sensación de soledad'] },
  { id: 'limites_sanos', domain: 'vinculo', label: 'Límites personales', opts: ['Pude decir no en paz', 'Límites respetados', 'Cedí por complacer', 'Fricción / discusión'], riskOpts: ['Cedí por complacer', 'Fricción / discusión'] },
  { id: 'clima_pareja', domain: 'vinculo', label: 'Afecto / Pareja', opts: ['Ternura y equipo', 'Calma', 'Distancia emocional', 'Tensión activa', 'No aplica hoy'], riskOpts: ['Distancia emocional', 'Tensión activa'] },
  { id: 'clima_hogar', domain: 'vinculo', label: 'Hogar y familia', opts: ['Refugio tranquilo', 'Apoyo mutuo', 'Ruido / demanda', 'Tensión en casa'], riskOpts: ['Ruido / demanda', 'Tensión en casa'] },
  { id: 'espacio_propio', domain: 'vinculo', label: 'Espacio y naturaleza', opts: ['Buen silencio propio', 'Contacto con naturaleza', 'Saturación social', 'Sin un minuto propio'], riskOpts: ['Saturación social', 'Sin un minuto propio'] },
  { id: 'red_apoyo', domain: 'vinculo', label: 'Apoyo y terapia', opts: ['Pedí apoyo a tiempo', 'Sostuve a alguien', 'Me guardé lo que siento', 'Sesión con especialista hoy'], riskOpts: ['Me guardé lo que siento'] }
];

export function getContextualBioSuggestions(checkin, cycleInfo) {
  const ems = (checkin && checkin.emotions) || [];
  const ids = new Set();
  if (ems.some(e => ['inquietud', 'impulso', 'ira'].includes(e))) {
    ids.add('cafeina_timing'); ids.add('rumiacion'); ids.add('tension_somatica');
  }
  if (ems.some(e => ['cansancio', 'vacio'].includes(e))) {
    ids.add('calidad_sueno_det'); ids.add('hambre_saciedad'); ids.add('energia_fisica');
  }
  if (ems.some(e => ['vulnerabilidad', 'sensibilidad', 'nostalgia'].includes(e))) {
    ids.add('calidad_conexion'); ids.add('limites_sanos'); ids.add('dialogo_interno');
  }
  if (cycleInfo && (cycleInfo.phaseKey === 'luteal' || cycleInfo.phaseKey === 'menstrual')) {
    ids.add('digestion_eje'); ids.add('hambre_saciedad'); ids.add('tension_somatica');
  }
  ['calidad_nutri', 'rumiacion', 'tension_somatica', 'calidad_conexion'].forEach(id => {
    if (ids.size < 4) ids.add(id);
  });
  return Array.from(ids).slice(0, 4).map(id => BIOPSYCHO_CATEGORIES.find(c => c.id === id)).filter(Boolean);
}

/* ── 6 HUMAN PICTORIAL SUNS (Sebas's V1 Craft Evolved with 90 Daily Pieces!) ── */
export const SUN_COLLECTION = [
  { id: 'flat_vermilion', name: 'Sol Rojo Plano',  medium: 'Gouache bermellón mate',    paper: '#DFC5BE', disc: '#D84324', ray: '#E86A38', ray2: '#F0DF8A', pro: false },
  { id: 'summer_gouache', name: 'Verano',          medium: 'Gouache azafrán solar',     paper: '#ECC154', disc: '#C94426', ray: '#DF6532', ray2: '#FFF1B8', pro: false },
  { id: 'lithograph_sun', name: 'Litografía',      medium: 'Grabado burdeos en piedra', paper: '#520C08', disc: '#E8C57B', ray: '#F4DFB0', ray2: '#D45222', pro: true },
  { id: 'cream_sketch',   name: 'Sol Crema',       medium: 'Pluma ocre sobre algodón',  paper: '#F4CEB0', disc: '#B85428', ray: '#9E431E', ray2: '#D67B3E', pro: true },
  { id: 'aurea_gouache',  name: 'Áurea',           medium: 'Gouache coral sobre rosa',  paper: '#E8C7BF', disc: '#D65A47', ray: '#E8856A', ray2: '#FCE4D6', pro: true },
  { id: 'alba_starburst', name: 'Alba Estelar',    medium: 'Estrellas champán y oro',   paper: '#C86E57', disc: '#FAE8C8', ray: '#FFF4DC', ray2: '#E8B872', pro: true }
];

export const SUN_PILLARS = [
  { key: 'care',    label: 'Bienestar', targetView: 'v-cuidado',  targetSub: 'bienestar' },
  { key: 'habit',   label: 'Hábito',    targetView: 'v-cuidado',  targetSub: 'habito' },
  { key: 'breath',  label: 'Calma',     targetView: 'v-calma',    targetSub: 'costa' },
  { key: 'note',    label: 'Notas',     targetView: 'v-compania', targetSub: 'notas' },
  { key: 'reflect', label: 'Lectura',   targetView: 'v-compania', targetSub: 'escritos' }
];

/* ── 9 PERSONAL CARE REASONS (#loss / whyAnchors) ── */
export const WHY_REASONS = [
  'Claridad mental', 'Tranquilidad', 'Energía', 'Autoestima',
  'Concentración', 'Tiempo libre', 'Descanso profundo', 'Cuerpo en paz', 'Presencia con los míos'
];

/* ── 10 SPECIALIZED 90-DAY HABITS + 8 MILESTONE STAGES ── */
export const HABIT_MILESTONES_DAYS = [7, 14, 21, 30, 45, 60, 75, 90];

export const HABITS = [
  { id: 'scrolling', label: 'Pantallas sin fin', icon: 'scrolling', sensitive: false, stages: {
    7: 'Tu corteza prefrontal empieza a recuperar pausas sin estímulo artificial.',
    14: 'Disminuye la urgencia de revisar el teléfono en cada micro-silencio.',
    21: 'Tu atención sostenida en lectura y conversación gana profundidad real.',
    30: 'Un mes: la dopamina basal se estabiliza y regresan tus propios pensamientos.',
    45: 'El aburrimiento deja de doler y se vuelve espacio fértil de creatividad.',
    60: 'Tu arquitectura de sueño nocturno gana continuidad sin luz azul tardía.',
    75: 'Tus mañanas te pertenecen antes de entregar tu mente al ruido externo.',
    90: '90 días: recuperaste soberanía ejecutiva sobre tu tiempo y tu mirada.'
  }},
  { id: 'porn', label: 'Contenido compulsivo', icon: 'porn', sensitive: true, stages: {
    7: 'Rompes el piloto automático de anestesia rápida ante el estrés o la soledad.',
    14: 'Baja la niebla mental post-impulso y regresa sensibilidad emocional genuina.',
    21: 'Aprendes a surfear la ola de tensión de 10 minutos sin ceder en secreto.',
    30: 'Tu sistema de recompensa empieza a responder de nuevo a vínculos reales.',
    45: 'La vergüenza cede lugar a respeto tranquilo por tus propios acuerdos.',
    60: 'Reconoces a tiempo los detonantes (cansancio, aislamiento, desvelo).',
    75: 'Mayor presencia corporal, mirada limpia y energía vital disponible.',
    90: '90 días: recableaste el circuito de escape hacia intimidad y dominio propio.'
  }},
  { id: 'sugar', label: 'Ultraprocesados / Azúcar', icon: 'sugar', sensitive: false, stages: {
    7: 'Tus picos y caídas bruscas de energía a media tarde comienzan a suavizarse.',
    14: 'Tu paladar recupera sensibilidad al dulzor natural de alimentos reales.',
    21: 'Distingues con claridad el hambre física del hambre por ansiedad.',
    30: 'Menor inflamación digestiva y mejor claridad cognitiva al despertar.',
    45: 'El estrés laboral deja de disparar automáticamente búsqueda de azúcar.',
    60: 'Estabilidad metabólica y estado de ánimo mucho más parejo durante el día.',
    75: 'Nutrirte se siente un acto de cuidado y no una negociación con la culpa.',
    90: '90 días: consolidaste una relación en paz y nutritiva con tu cuerpo.'
  }},
  { id: 'gaming', label: 'Videojuegos en exceso', icon: 'gaming', sensitive: false, stages: {
    7: 'Recuperas tus horarios de cierre nocturno sin partidas de madrugada.',
    14: 'Las tareas cotidianas dejan de sentirse grises frente al hiperestímulo.',
    21: 'Reaparece motivación genuina por proyectos físicos e intelectuales.',
    30: 'Un mes: juegas solo si tú lo eliges, nunca para huir de tu vida.',
    45: 'Tu descanso ocular y nervioso se refleja en mayor serenidad diurna.',
    60: 'Presencia plena con pareja, familia y metas reales de largo plazo.',
    75: 'La sensación de logro vuelve a venir de lo que construyes afuera.',
    90: '90 días: equilibrio firme entre recreación consciente y propósito vital.'
  }},
  { id: 'betting', label: 'Apuestas y riesgo', icon: 'betting', sensitive: true, stages: {
    7: 'Cortas el bucle neurológico de recompensa intermitente y urgencia.',
    14: 'Baja la hipervigilancia financiera y regresa aire para pensar con calma.',
    21: 'Desactivas la trampa mental de querer recuperar pérdidas con más riesgo.',
    30: 'Un mes de paz patrimonial y honestidad transparente contigo mismo.',
    45: 'Tu adrenalina encuentra cauces limpios sin poner en juego tu tranquilidad.',
    60: 'Reconstruyes confianza interna y estabilidad mes a mes.',
    75: 'Los eventos deportivos o financieros dejan de activar compulsión.',
    90: '90 días: protegiste tu futuro y tu paz mental con firmeza.'
  }},
  { id: 'shopping', label: 'Compras impulsivas', icon: 'shopping', sensitive: false, stages: {
    7: 'Instalas una pausa de 48 horas entre el deseo fugaz y el pago.',
    14: 'Identificas qué emoción vacía intentaba llenar el carrito de compra.',
    21: 'Disfrutas lo que ya habita en tu espacio sin ansiedad de novedad.',
    30: 'Un mes de calma financiera y consumo alineado con tus valores reales.',
    45: 'Las ofertas artificiales pierden poder sobre tu sistema nervioso.',
    60: 'Mayor ligereza mental, orden material y margen de ahorro real.',
    75: 'Tu valía personal queda desacoplada de adquirir objetos nuevos.',
    90: '90 días: serenidad económica y suficiencia consciente.'
  }},
  { id: 'vape', label: 'Vapeo continuo', icon: 'vape', sensitive: true, stages: {
    7: 'La nicotina aguda sale de sangre y tus pulmones inician limpieza ciliar.',
    14: 'Desarmas el reflejo mano-boca automático frente a cada micro-estrés.',
    21: 'Tu frecuencia cardíaca en reposo baja y tu exhalación se alarga.',
    30: 'Un mes respirando aire limpio sin depender de una cápsula química.',
    45: 'La ansiedad basal disminuye al desaparecer los ciclos de abstinencia cada hora.',
    60: 'Capacidad aeróbica y oxigenación notablemente más amplias al entrenar.',
    75: 'Los contextos sociales ya no despiertan necesidad de inhalar vapor.',
    90: '90 días: libertad respiratoria y regulación vagal auténtica.'
  }},
  { id: 'nicotine', label: 'Tabaco / Nicotina', icon: 'nicotine', sensitive: true, stages: {
    7: 'Mejora oxigenación tisular, olfato y circulación periférica desde la semana 1.',
    14: 'Las pausas del día pasan a ser respiraciones reales y no humo.',
    21: 'Los receptores nicotínicos cerebrales inician su normalización profunda.',
    30: 'Un mes libre: menos tos, mejor piel y orgullo sereno cada noche.',
    45: 'El café, la sobremesa o el estrés se viven sin muleta química.',
    60: 'Tu reserva cardiorrespiratoria crece de forma medible.',
    75: 'Respirar hondo por la mañana se siente limpio y despejado.',
    90: '90 días: cerraste el ciclo de dependencia física y gestual.'
  }},
  { id: 'alcohol', label: 'Alcohol para apagarme', icon: 'alcohol', sensitive: true, stages: {
    7: 'Tu sueño REM deja de fragmentarse en la segunda mitad de la noche.',
    14: 'Despiertas sin inflamación ni ansiedad de rebote (hangxiety) matutina.',
    21: 'Aprendes a descomprimir la tarde con respiración, movimiento o charla real.',
    30: 'Un mes de hígado, microbiota y claridad emocional en recuperación activa.',
    45: 'Convives y celebras conservando tu lucidez y tu mañana intacta.',
    60: 'Estabilidad anímica sostenida y mejor respuesta al estrés semanal.',
    75: 'Tu cuerpo descansa de verdad cuando apoyas la cabeza en la almohada.',
    90: '90 días: presencia limpia sin necesitar anestesiar tus noches.'
  }},
  { id: 'contact', label: 'Contacto que lastima', icon: 'contact', sensitive: true, stages: {
    7: 'Frenas el impulso de revisar perfiles o buscar migajas que reabren la herida.',
    14: 'El síndrome de abstinencia vincular empieza a bajar de volumen.',
    21: 'Tu energía regresa poco a poco de esa historia hacia tu propio centro.',
    30: 'Un mes sosteniendo tu dignidad: la nostalgia ya no te obliga a escribir.',
    45: 'Ves la relación completa con realismo, sin idealizar solo los destellos.',
    60: 'Tu paz cotidiana vuelve a depender de ti y de tu red sana.',
    75: 'Puedes recordar sin derrumbarte ni traicionar tu límite.',
    90: '90 días: cerraste con amor propio y abriste espacio a vínculos seguros.'
  }}
];

/* ── 7 PHILOSOPHICAL & SPIRITUAL TRADITIONS (SPIRIT_LINES) ── */
export const SPIRIT_LINES = {
  estoicismo: {
    label: 'Estoicismo',
    quotes: [
      ['Tienes poder sobre tu mente, no sobre los acontecimientos; comprende esto y hallarás fuerza.', 'Marco Aurelio · Meditaciones'],
      ['Ningún viento es favorable para quien no sabe a qué puerto se dirige, pero hoy tu puerto es la calma.', 'Séneca'],
      ['Primero dite a ti mismo quién quieres ser, y luego haz con serenidad lo que tengas que hacer.', 'Epicteto'],
      ['No nos perturba lo que ocurre, sino el juicio apresurado que hacemos antes de respirar.', 'Epicteto'],
      ['La riqueza más grande es habitar en paz dentro de una mente ordenada.', 'Marco Aurelio'],
      ['A veces incluso vivir con templanza un día difícil es un acto silencioso de coraje.', 'Séneca']
    ]
  },
  literatura: {
    label: 'Literatura',
    quotes: [
      ['Uno está salvo en el instante en que deja de pelear contra su propia ternura.', 'Clarice Lispector (insp.)'],
      ['En mitad del invierno aprendí por fin que había en mí un verano invencible.', 'Albert Camus'],
      ['Andábamos sin buscarnos, pero sabiendo que andábamos para encontrarnos en la calma.', 'Julio Cortázar (insp.)'],
      ['El tiempo es la sustancia de la que estoy hecho; cuidarlo hoy es cuidarme a mí.', 'Jorge Luis Borges (insp.)'],
      ['Respira: todavía queda mucha luz intacta en las cosas sencillas de esta tarde.', 'Elena Garro (insp.)'],
      ['Quien tiene un porqué para cuidarse puede atravesar casi cualquier cómo.', 'Viktor Frankl']
    ]
  },
  budismo: {
    label: 'Budismo',
    quotes: [
      ['Inhalo y calmo mi cuerpo; exhalo y sonrío a este momento tal como es.', 'Thich Nhat Hanh'],
      ['El dolor es parte de estar vivos, pero añadirnos castigo encima es opcional.', 'Sabiduría budista'],
      ['Sin barro no hay loto: lo que hoy sostienes con paciencia nutre tu claridad.', 'Thich Nhat Hanh'],
      ['La paz viene de adentro; respira tres veces antes de buscarla afuera.', 'Dhammapada (insp.)'],
      ['Cada mañana nacemos de nuevo; lo que hacemos hoy con suavidad es lo que más importa.', 'Tradición Zen'],
      ['Trátate hoy con la misma compasión con la que sostendrías a alguien querido.', 'Pema Chödrön (insp.)']
    ]
  },
  catolicismo: {
    label: 'Catolicismo',
    quotes: [
      ['El Señor es mi pastor, nada me falta; en verdes praderas me hace descansar.', 'Salmo 23'],
      ['La paz les dejo, mi paz les doy; no se turbe su corazón ni tenga miedo.', 'Juan 14, 27'],
      ['Vengan a mí todos los que están cansados y agobiados, y yo los aliviaré.', 'Mateo 11, 28'],
      ['Nada te turbe, nada te espante; la paciencia todo lo alcanza.', 'Santa Teresa de Jesús'],
      ['Bástate mi gracia, porque la fuerza se perfecciona en la fragilidad aceptada.', '2 Corintios 12, 9'],
      ['Pon tu camino en manos del amor y confía en el paso pequeño de hoy.', 'Salmo 37']
    ]
  },
  cristianismo: {
    label: 'Cristianismo',
    quotes: [
      ['Estad quietos y conoced que hay refugio seguro aun en medio de la tormenta.', 'Salmo 46, 10'],
      ['Sobre toda cosa guardada, guarda tu corazón, porque de él mana la vida.', 'Proverbios 4, 23'],
      ['Cercano está el consuelo a los quebrantados de corazón; no caminas solo hoy.', 'Salmo 34, 18'],
      ['Nuevas son cada mañana las misericordias; hoy tienes permiso de empezar limpio.', 'Lamentaciones 3, 22-23'],
      ['No nos ha sido dado espíritu de temor, sino de amor, poder y dominio propio.', '2 Timoteo 1, 7'],
      ['La respuesta blanda aplaca la ira y devuelve descanso a la casa.', 'Proverbios 15, 1']
    ]
  },
  feminismo: {
    label: 'Feminismo',
    quotes: [
      ['Cuidarme a mí misma no es autoindulgencia; es autopreservación consciente.', 'Audre Lorde'],
      ['Tener una habitación propia empieza por defender un espacio de silencio en tu mente.', 'Virginia Woolf (insp.)'],
      ['El amor verdadero jamás exige que te abandones a ti misma para sostener a otro.', 'bell hooks'],
      ['Poner un límite a tiempo es la forma más honesta de respetar el vínculo.', 'bell hooks (insp.)'],
      ['Tu cuerpo no es un proyecto por corregir, sino la casa viva que te sostiene.', 'Simone de Beauvoir (insp.)'],
      ['Nombrar lo que sientes sin pedir perdón por sentirlo ya es libertad.', 'Audre Lorde (insp.)']
    ]
  },
  grandes_mentes: {
    label: 'Grandes personas',
    quotes: [
      ['Entre el estímulo y la respuesta hay un espacio; en ese espacio habita nuestra libertad.', 'Viktor Frankl'],
      ['Nada en la vida es para ser temido, es únicamente para ser comprendido con calma.', 'Marie Curie'],
      ['Hasta que no hagas consciente lo inconsciente, seguirás llamándolo destino.', 'Carl G. Jung'],
      ['La valentía no es la ausencia de miedo, sino dar el paso pequeño pese a sentirlo.', 'Nelson Mandela'],
      ['La paciencia y la constancia silenciosa superan siempre a la prisa ansiosa.', 'John Quincy Adams'],
      ['Si puedes aliviar el peso de hoy con un gesto amable, el día valió la pena.', 'Dalai Lama']
    ]
  }
};

/* ── 7-DAY ANTI-ANXIETY SOMATIC CALISTHENICS PLAN (21 Exercises + Vagal How-To) ── */
export const CALISTHENICS_PLAN = [
  { day: 1, title: 'Empuje y Apertura Torácica', focus: 'Libera tensión pectoral y alarga exhalación', exercises: [
    { id: 'd1_1', name: 'Flexiones controladas (tempo 3-1-1)', reps: '3 × 8–12', kind: 'push', howto: 'Baja en 3 segundos inhalando por nariz, pausa 1s abajo y sube exhalando largo. El descenso lento frena la descarga simpática de ansiedad.' },
    { id: 'd1_2', name: 'Fondos en banca o silla', reps: '3 × 10', kind: 'push', howto: 'Hombros lejos de las orejas y pecho abierto; desbloquea la postura encorvada de pantallas que comprime el diafragma.' },
    { id: 'd1_3', name: 'Apertura escapular en pared', reps: '2 × 45 s', kind: 'flow', howto: 'Espalda y brazos en cactus contra la pared respirando lento; envía señal propioceptiva de seguridad al nervio vago.' }
  ]},
  { day: 2, title: 'Tracción y Postura Cervical', focus: 'Suelta trapecios, cuello y mandíbula', exercises: [
    { id: 'd2_1', name: 'Remo invertido o tracción en marco', reps: '3 × 10', kind: 'pull', howto: 'Junta escápulas 2 segundos atrás sin tensar la mandíbula; revierte la fatiga cervical acumulada.' },
    { id: 'd2_2', name: 'Superman isométrico suave', reps: '3 × 25 s', kind: 'pull', howto: 'Activa cadena posterior respirando hacia las costillas bajas sin hiperextender cuello.' },
    { id: 'd2_3', name: 'Colgado pasivo o estiramiento dorsal', reps: '2 × 30 s', kind: 'flow', howto: 'Descomprime vértebras torácicas y amplía la caja costal para inhalaciones profundas.' }
  ]},
  { day: 3, title: 'Piernas y Arraigo (Grounding)', focus: 'Baja el exceso de rumiación mental al cuerpo', exercises: [
    { id: 'd3_1', name: 'Sentadilla profunda pausada', reps: '3 × 12', kind: 'legs', howto: 'Planta completa firme en el suelo; activar grandes grupos musculares metaboliza cortisol circulante y mejora sensibilidad a glucosa.' },
    { id: 'd3_2', name: 'Desplantes alternos lentos', reps: '3 × 8 c/lado', kind: 'legs', howto: 'Exige equilibrio vestibular y saca de inmediato a la mente del bucle de preocupación futura.' },
    { id: 'd3_3', name: 'Sentadilla isométrica en pared', reps: '2 × 40 s', kind: 'legs', howto: 'Sostén el ardor muscular exhalando el doble de largo que inhalas: entrenamiento directo de tolerancia al malestar.' }
  ]},
  { day: 4, title: 'Core y Diafragma Libre', focus: 'Estabilidad central y tono vagal digestivo', exercises: [
    { id: 'd4_1', name: 'Plancha frontal con respiración nasal', reps: '3 × 35 s', kind: 'core', howto: 'Nunca aguantes el aire en la plancha: respirar lento bajo tensión enseña a tu sistema nervioso calma en el esfuerzo.' },
    { id: 'd4_2', name: 'Dead bug contralateral lento', reps: '3 × 10', kind: 'core', howto: 'Sincroniza brazo y pierna opuesta con tu exhalación; coordina ambos hemisferios y relaja zona lumbar.' },
    { id: 'd4_3', name: 'Puente de glúteo con pausa', reps: '3 × 12', kind: 'legs', howto: 'Despierta glúteos y libera flexores de cadera acortados por horas sentado.' }
  ]},
  { day: 5, title: 'Flujo Completo y Dopamina Limpia', focus: 'Energía estable sin agotamiento nervioso', exercises: [
    { id: 'd5_1', name: 'Caminata de oso (Bear crawl)', reps: '3 × 30 s', kind: 'flow', howto: 'Patrón cruzado cuadrúpedo que descarga inquietud motora acumulada en pocos minutos.' },
    { id: 'd5_2', name: 'Flexión + postura del niño fluida', reps: '3 × 8', kind: 'push', howto: 'Alterna activación muscular con plegado parasimpático inmediato.' },
    { id: 'd5_3', name: 'Zancada con rotación torácica', reps: '2 × 8 c/lado', kind: 'flow', howto: 'Libera fascia costal y mejora movilidad respiratoria.' }
  ]},
  { day: 6, title: 'Liberación de Psoas y Movilidad', focus: 'Suelta el músculo guardián del estrés', exercises: [
    { id: 'd6_1', name: 'Estiramiento de caballero (psoas)', reps: '2 × 50 s c/lado', kind: 'flow', howto: 'El psoas se contrae crónicamente en estados de alerta; soltarlo con exhalaciones largas reduce opresión abdominal.' },
    { id: 'd6_2', name: 'Movilidad gato-camello lenta', reps: '2 × 10 ciclos', kind: 'flow', howto: '1 movimiento por cada fase respiratoria de 5 segundos.' },
    { id: 'd6_3', name: 'Sentadilla profunda Malasana', reps: '2 × 60 s', kind: 'legs', howto: 'Relaja suelo pélvico, cadera y tránsito digestivo.' }
  ]},
  { day: 7, title: 'Descompresión Parasimpática', focus: 'Recuperación activa y sueño profundo', exercises: [
    { id: 'd7_1', name: 'Caminata consciente sin pantallas', reps: '15–20 min', kind: 'legs', howto: 'Flujo óptico lateral al caminar al aire libre disminuye reactividad de la amígdala.' },
    { id: 'd7_2', name: 'Torsión espinal suave en suelo', reps: '60 s c/lado', kind: 'flow', howto: 'Suelta tensión visceral antes de dormir.' },
    { id: 'd7_3', name: 'Piernas elevadas en pared (Viparita)', reps: '3 min', kind: 'core', howto: 'Activa reflejo barorreceptor bajando pulsaciones en menos de 180 segundos.' }
  ]}
];

/* ── BREATHING, SOUNDSCAPES, VOICES, MUSIC & 12 SEAL PALETTES ── */
export const BREATH_PATTERNS = [
  { id: '5.5-5.5', label: '5.5 · 5.5',     name: 'Resonancia HRV · Mañana',  kind: 'standard', inh: 5.5, hold: 0, exh: 5.5, holdOut: 0, desc: 'Resonancia HRV (5.5 rpm): despierta la mente sin picos de adrenalina, eleva GABA y calma la inflamación.' },
  { id: '4-6',     label: '4 · 6',         name: 'Regulación vagal',         kind: 'standard', inh: 4,   hold: 0, exh: 6,   holdOut: 0, desc: 'Alarga la exhalación para estimular el nervio vago y bajar el pulso.' },
  { id: '4-2-8',   label: '4 · 2 · 8',     name: 'Pausa de impulso',         kind: 'standard', inh: 4,   hold: 2, exh: 8,   holdOut: 0, desc: 'Corta impulsos agudos, craving y taquicardia devolviendo mando prefrontal.' },
  { id: 'sigh',    label: '2+1 · 6',       name: 'Suspiro fisiológico',      kind: 'sigh',     inh: 3,   hold: 0, exh: 6,   holdOut: 0, desc: 'Doble inhalación nasal (Stanford) y exhalación larga para descargar estrés laboral.' },
  { id: '4-4-4-4', label: '4 · 4 · 4 · 4', name: 'Enfoque sereno',           kind: 'standard', inh: 4,   hold: 4, exh: 4,   holdOut: 4, desc: 'Cuatro tiempos iguales para centrar atención ejecutiva ante estrés o enojo.' },
  { id: '4-7-8',   label: '4 · 7 · 8',     name: 'Sueño profundo',           kind: 'standard', inh: 4,   hold: 7, exh: 8,   holdOut: 0, desc: 'Induce reposo nocturno profundo y desacelera el sistema nervioso.' },
  { id: 'bhramari',label: '4 · 7',         name: 'Zumbido vagal nocturno',   kind: 'bhramari', inh: 4,   hold: 0, exh: 7,   holdOut: 0, desc: 'Inhala 4 s por nariz y exhala 7 s con un zumbido suave «mmm» a boca cerrada para apagar rumiación.' },
  { id: 'wake',    label: '25 × 2',        name: 'Energía matutina',         kind: 'wake',     desc: '2 rondas energizantes de 25 respiraciones + sostén suave de 10 s.' },
  { id: 'wimhof',  label: '30 × 3',        name: '3 rondas y retención',     kind: 'wimhof',   desc: '3 rondas de 30 respiraciones + retención en silencio (dopamina y claridad limpia en la mañana).' }
];

export const SOUNDSCAPES = [
  { id: 'waves', label: 'Olas de costa' },
  { id: 'rain',  label: 'Lluvia suave' },
  { id: 'river', label: 'Río de bosque' },
  { id: 'binaural', label: 'Seda binaural' },
  { id: 'bowls', label: 'Cuenco tibetano' },
  { id: 'mute',  label: 'Silencio' }
];

export const VOICES = [
  { id: 'dany',    label: 'Dany (Cálida)' },
  { id: 'marcela', label: 'Marcela (Suave)' },
  { id: 'juanpa',  label: 'Juanpa (Sereno)' },
  { id: 'adriel',  label: 'Adriel (Profundo)' },
  { id: 'off',     label: 'Sin voz' }
];

export const SOUND_QUESTIONS = [
  'Canción que se siente como un abrazo seguro',
  'Mi refugio cuando el día pesa demasiado',
  'Esto me devuelve calma en tres minutos',
  'Melodía que hoy le regalo a mi círculo',
  'Canción para caminar viendo el atardecer',
  'Lo que suena cuando vuelvo a confiar en mí',
  'Mi paisaje sonoro para escribir sin prisa',
  'Canción que me recuerda por qué me cuido',
  'Para soltar lo que ya no necesito cargar',
  'Himno silencioso de esta etapa de mi vida'
];

export const CURATED_MUSIC_CATALOG = [
  { trackName: 'Holocene', artistName: 'Bon Iver', artworkUrl100: '', trackViewUrl: 'https://music.apple.com/mx/search?term=Holocene%20Bon%20Iver' },
  { trackName: 'Gravity', artistName: 'John Mayer', artworkUrl100: '', trackViewUrl: 'https://music.apple.com/mx/search?term=Gravity%20John%20Mayer' },
  { trackName: 'Clair de Lune', artistName: 'Claude Debussy', artworkUrl100: '', trackViewUrl: 'https://music.apple.com/mx/search?term=Clair%20de%20Lune%20Debussy' },
  { trackName: 'Everything In Its Right Place', artistName: 'Radiohead', artworkUrl100: '', trackViewUrl: 'https://music.apple.com/mx/search?term=Everything%20In%20Its%20Right%20Place' },
  { trackName: 'Mystery of Love', artistName: 'Sufjan Stevens', artworkUrl100: '', trackViewUrl: 'https://music.apple.com/mx/search?term=Mystery%20of%20Love%20Sufjan%20Stevens' },
  { trackName: 'Hasta la Raíz', artistName: 'Natalia Lafourcade', artworkUrl100: '', trackViewUrl: 'https://music.apple.com/mx/search?term=Hasta%20la%20Raiz%20Natalia%20Lafourcade' },
  { trackName: 'Avril 14th', artistName: 'Aphex Twin', artworkUrl100: '', trackViewUrl: 'https://music.apple.com/mx/search?term=Avril%2014th%20Aphex%20Twin' },
  { trackName: 'On the Nature of Daylight', artistName: 'Max Richter', artworkUrl100: '', trackViewUrl: 'https://music.apple.com/mx/search?term=On%20the%20Nature%20of%20Daylight' },
  { trackName: 'Golden Hour', artistName: 'JVKE', artworkUrl100: '', trackViewUrl: 'https://music.apple.com/mx/search?term=Golden%20Hour%20JVKE' },
  { trackName: 'Sparks', artistName: 'Coldplay', artworkUrl100: '', trackViewUrl: 'https://music.apple.com/mx/search?term=Sparks%20Coldplay' }
];

export const SEAL_PALETTES = [
  { id: 'pulcritud', label: 'Blanco Pulcritud', bg1: '#FFFFFF', bg2: '#F6F5F2', ink: '#111111', acc: '#B45F6B', founder: false },
  { id: 'perla',     label: 'Perla Editorial',  bg1: '#F6F1E7', bg2: '#EAE1D2', ink: '#231F1D', acc: '#B89252', founder: false },
  { id: 'obsidiana', label: 'Obsidiana',        bg1: '#161918', bg2: '#0D0F0E', ink: '#F4EFE6', acc: '#D6B77C', founder: false },
  { id: 'carmesi',   label: 'Carmesí Clásico',  bg1: '#4A1822', bg2: '#280B11', ink: '#FAF2EE', acc: '#E8C592', founder: false },
  { id: 'kyoto',     label: 'Matcha Kyoto',     bg1: '#1E352B', bg2: '#0E1C16', ink: '#F2EFE8', acc: '#C8B278', founder: true },
  { id: 'azul',      label: 'Terciopelo Azul',  bg1: '#19293B', bg2: '#0E1824', ink: '#F2F5F8', acc: '#B8CDE2', founder: true },
  { id: 'espresso',  label: 'Espresso Puro',    bg1: '#2B201B', bg2: '#17110E', ink: '#F5EDE4', acc: '#D4A86A', founder: true },
  { id: 'terracota', label: 'Terracota',        bg1: '#8F4634', bg2: '#57261B', ink: '#FFF5EE', acc: '#F2D29B', founder: true },
  { id: 'nordica',   label: 'Bruma Nórdica',    bg1: '#DCE4E8', bg2: '#C7D3DA', ink: '#1B242B', acc: '#4A6B82', founder: true },
  { id: 'rose',      label: 'Rosé Seda',        bg1: '#F3DDE0', bg2: '#E5C6CC', ink: '#2B1D20', acc: '#9E4B5A', founder: true },
  { id: 'onix',      label: 'Ónix & Nieve',     bg1: '#0A0A0A', bg2: '#1C1C1C', ink: '#FFFFFF', acc: '#D4D4D8', founder: true },
  { id: 'platinum',  label: 'Platinum Fundador',bg1: '#E6E8EC', bg2: '#BFC5CE', ink: '#111317', acc: '#7D673A', founder: true }
];

export const WHO5_ITEMS = [
  'Me he sentido alegre y de buen ánimo',
  'Me he sentido tranquilo/a y relajado/a',
  'Me he sentido activo/a y con energía',
  'Me he despertado sintiéndome fresco/a y descansado/a',
  'Mi vida diaria ha estado llena de cosas que me interesan'
];

export const WHO5_SCALE = [
  { v: 5, l: 'Todo el tiempo' },
  { v: 4, l: 'La mayor parte' },
  { v: 3, l: 'Más de la mitad' },
  { v: 2, l: 'Menos de la mitad' },
  { v: 1, l: 'De vez en cuando' },
  { v: 0, l: 'En ningún momento' }
];

export const DEFAULT_CIRCLE = [
  { id: 'valeria', name: 'Valeria', handle: 'valeria.sol', av: 'cisne', sea: 18, fuel: 74, pactDays: 14, calm: true, openSync: true, echo: 'Respiré cinco minutos viendo caer la tarde antes de contestar mensajes.', time: 'hace 28 min', song: { question: SOUND_QUESTIONS[2], title: 'Holocene', artist: 'Bon Iver', url: 'https://music.apple.com/mx/search?term=Holocene%20Bon%20Iver' }, reactions: {} },
  { id: 'mateo', name: 'Mateo', handle: 'mateo.mar', av: 'ciervo', sea: 42, fuel: 58, pactDays: 9, calm: true, openSync: false, echo: 'Hoy costó soltar el teléfono en la noche, pero cerré a tiempo.', time: 'hace 2 h', song: null, reactions: {} },
  { id: 'elena', name: 'Dra. Elena', handle: 'elena.clinica', av: 'olivo', sea: 12, fuel: 88, pactDays: 21, calm: true, openSync: false, isSpecialist: true, echo: 'Notar la mandíbula y soltar los hombros ya cambia la mitad del día.', time: 'ayer', song: { question: SOUND_QUESTIONS[0], title: 'On the Nature of Daylight', artist: 'Max Richter', url: 'https://music.apple.com/mx/search?term=On%20the%20Nature%20of%20Daylight' }, reactions: {} }
];

export function createDefaultState() {
  const iso = todayISO();
  return {
    version: WAVY_VERSION,
    theme: 'pulcritud',   // Sebas's explicit default: Blanco Pulcritud (#FFFFFF)
    finish: 'chromatic',  // 'chromatic' | 'minimal'
    devUnlocked: false,
    proUnlocked: false,
    trialStart: null,
    splashSeen: false,
    onboardingDone: false,
    bioMode: 'female',    // 'female' | 'male'
    me: {
      name: '',
      handle: '',
      bio: 'Cuidando mi calma un día a la vez.',
      av: 'costa',
      customAvatar: '',
      showSea: true,
      showStreak: true
    },
    soundCapsule: null,
    sealFormat: 'exlibris', // 'exlibris' | 'lyrics'
    sealPalette: 'pulcritud',
    // Constancia (Sun 5.0% -> 100.0%)
    sunStyle: 'flat_vermilion',
    fuel: 5.0,
    dayStartFuel: 5.0,
    fuelDate: iso,
    sunShieldDate: '',
    sunShieldBy: '',
    vigilHaloUntil: 0,
    dailyPillars: {
      date: iso,
      done: { care: false, habit: false, breath: false, note: false, reflect: false }
    },
    sunHistory: [],
    // Regulación (Coast & Audio)
    seaTension: 28,
    breathPattern: '4-6',
    breathMinutes: 2,
    breathMode: 'auto', // 'auto' | 'tactile'
    breathCountdown: true,
    soundscape: 'waves',
    voiceId: 'dany',
    // Cuidado -> Bienestar (Layer 1 + Layer 2 + Stickers)
    checkins: {},       // { [iso]: { emotions:[], stickers:[], valence, arousal, sleepSqs, wakeMin, anchors:[], bio:{}, note:'', updatedAt } }
    // Female Cycle (Prospective + Bayesian)
    cycle: {
      goal: 'menstrual', // 'menstrual' | 'no_bleed' | 'pms'
      periodDays: [],
      avgCycleLen: 28,
      periodLen: 5
    },
    // Male Rhythm & Calisthenics
    maleGoal: 'calm',   // 'calm' | 'strength'
    caliTargetDays: 3,
    caliDone: {},       // { [iso]: ['d1_1', ...] }
    // Cuidado -> Hábito 90 Días
    whyAnchors: ['Claridad mental', 'Descanso profundo'],
    habitPrivacyBlur: true,
    habitId: 'scrolling',
    customHabits: [],
    habitStartDate: iso,
    habitDaysOffset: 0,
    habitChecks: {},    // { [iso]: 'fluyo' | 'costo' | 'nopude' }
    spiritLines: ['estoicismo', 'literatura'],
    // SOS & Breathing Sessions
    breathSessions: [], // [{ ts, d, pat, sec, pre, post, ctx, origin }]
    triggers: [],       // [{ ts, d, hour, emotion, origin, intensity }]
    // Compañía: Notas, Escritos, Lecturas & Personas
    circle: JSON.parse(JSON.stringify(DEFAULT_CIRCLE)),
    myEchoes: [],       // Circle notes
    essays: [],         // Medium/Hoja en Blanco essays: [{ id, d, title, body, errata, pub, draft }]
    highlights: {},     // { [lecturaId]: [{ quote, color }] }
    highlightsHtml: {}, // { [lecturaId]: htmlString }
    notifications: [],
    // Claridad & Clinical
    who5Logs: [],
    therapistCode: '',
    specialistLicense: null
  };
}

function migrateLegacyData(S) {
  try {
    // 1. Migrate from V2 ('wavy_v20_state') if present
    const rawV2 = localStorage.getItem('wavy_v20_state');
    if (rawV2) {
      const v2 = JSON.parse(rawV2);
      if (v2 && typeof v2 === 'object') {
        if (v2.me && v2.me.name && !S.me.name) S.me.name = v2.me.name;
        if (v2.bioMode) S.bioMode = v2.bioMode;
        if (typeof v2.fuel === 'number') S.fuel = Math.max(S.fuel, v2.fuel);
        if (typeof v2.dayStartFuel === 'number') S.dayStartFuel = v2.dayStartFuel;
        if (v2.fuelDate) S.fuelDate = v2.fuelDate;
        if (v2.dailyPillars) S.dailyPillars = v2.dailyPillars;
        if (v2.habitId) S.habitId = v2.habitId === 'smoke' ? 'nicotine' : v2.habitId;
        if (v2.habitChecks) Object.assign(S.habitChecks, v2.habitChecks);
        if (Array.isArray(v2.whyAnchors) && v2.whyAnchors.length) S.whyAnchors = v2.whyAnchors;
        if (Array.isArray(v2.breathSessions)) S.breathSessions = v2.breathSessions;
        if (Array.isArray(v2.triggers)) S.triggers = v2.triggers;
        if (Array.isArray(v2.who5Logs)) S.who5Logs = v2.who5Logs;
        if (v2.cycle && Array.isArray(v2.cycle.periodDays)) S.cycle.periodDays = v2.cycle.periodDays;
        if (v2.checkins && typeof v2.checkins === 'object') {
          Object.entries(v2.checkins).forEach(([d, c]) => {
            S.checkins[d] = {
              emotions: c.emotions || [],
              stickers: [],
              valence: typeof c.valence === 'number' ? c.valence : null,
              arousal: typeof c.arousal === 'number' ? c.arousal : null,
              sleepSqs: typeof c.sleepSqs === 'number' ? c.sleepSqs : null,
              wakeMin: typeof c.wakeMin === 'number' ? c.wakeMin : null,
              anchors: c.rituals || [],
              bio: {},
              note: '',
              updatedAt: c.updatedAt || Date.now()
            };
          });
        }
        if (Array.isArray(v2.notes)) {
          v2.notes.forEach(n => {
            S.essays.push({ id: n.id || ('es_' + Date.now()), d: n.d || todayISO(), title: 'Nota personal', body: n.text || '', errata: '', pub: false, draft: false });
          });
        }
        if (v2.voiceId) S.voiceId = v2.voiceId;
        if (v2.soundscape) S.soundscape = v2.soundscape;
        if (v2.devUnlocked) S.devUnlocked = true;
      }
    }

    // 2. Lossless Migration from Sebas's V1 ('wavy_v15_state' or 'wavy_user_*')
    const rawV1 = localStorage.getItem('wavy_v15_state') || localStorage.getItem('wavy_user_13061998') || localStorage.getItem('wavy_user_sebas');
    if (rawV1) {
      const v1 = JSON.parse(rawV1);
      if (v1 && typeof v1 === 'object') {
        if (v1.me) {
          S.me = { ...S.me, ...v1.me };
          if (v1.me.username && !S.me.handle) S.me.handle = v1.me.username;
        }
        if (v1.onb && v1.onb.done) { S.onboardingDone = true; S.splashSeen = true; }
        if (v1.bioMode) S.bioMode = v1.bioMode;
        if (v1.finish) S.finish = v1.finish;
        if (v1.pebVessel && SUN_COLLECTION.some(x => x.id === v1.pebVessel)) S.sunStyle = v1.pebVessel;
        if (v1.fuel && typeof v1.fuel.v === 'number') S.fuel = Math.max(S.fuel, v1.fuel.v);
        if (Array.isArray(v1.loss) && v1.loss.length) S.whyAnchors = v1.loss;
        if (Array.isArray(v1.spiritLines) && v1.spiritLines.length) S.spiritLines = v1.spiritLines;
        if (v1.habit && HABITS.some(h => h.id === v1.habit)) S.habitId = v1.habit;
        if (typeof v1.days === 'number' && v1.days > 0) S.habitDaysOffset = Math.max(S.habitDaysOffset, v1.days);
        if (v1.habitChecks) Object.assign(S.habitChecks, v1.habitChecks);
        if (v1.soundCapsule) S.soundCapsule = v1.soundCapsule;
        if (v1.sealPalette) S.sealPalette = v1.sealPalette;
        if (v1.highlightsHtml) Object.assign(S.highlightsHtml, v1.highlightsHtml);
        if (v1.therapist && v1.therapist.code) S.therapistCode = v1.therapist.code;
        if (v1.clue) {
          if (v1.clue.goal) S.cycle.goal = v1.clue.goal;
          if (Array.isArray(v1.clue.periodDays)) {
            S.cycle.periodDays = Array.from(new Set([...S.cycle.periodDays, ...v1.clue.periodDays])).sort();
          }
          if (v1.clue.logs && typeof v1.clue.logs === 'object') {
            Object.entries(v1.clue.logs).forEach(([d, log]) => {
              if (!S.checkins[d]) S.checkins[d] = { emotions: [], stickers: [], valence: null, arousal: null, sleepSqs: null, wakeMin: null, anchors: [], bio: {}, note: '', updatedAt: Date.now() };
              Object.assign(S.checkins[d].bio, log);
            });
          }
        }
        if (v1.caliDone && typeof v1.caliDone === 'object') Object.assign(S.caliDone, v1.caliDone);
        if (Array.isArray(v1.echoes)) S.myEchoes = v1.echoes;
        if (Array.isArray(v1.notes)) {
          v1.notes.forEach(n => {
            if (n && (n.blank || (n.texto && n.texto.length > 80))) {
              S.essays.push({
                id: n.id || ('v1_' + Math.random().toString(36).slice(2, 8)),
                d: n.d || todayISO(),
                title: n.title || 'Escrito guardado',
                body: n.texto || n.txt || '',
                errata: n.errata || '',
                pub: !!n.pub,
                draft: !!n.draft
              });
            }
          });
        }
      }
    }
  } catch (e) {
    console.warn('[Wavy] Legacy migration warning:', e);
  }
}

export function normalizeDayRollover(S) {
  const iso = todayISO();
  if (!S.dailyPillars || typeof S.dailyPillars !== 'object') {
    S.dailyPillars = { date: iso, done: { care: false, habit: false, breath: false, note: false, reflect: false } };
  }
  if (S.fuelDate && S.fuelDate !== iso) {
    const [y1, m1, d1] = S.fuelDate.split('-').map(Number);
    const [y2, m2, d2] = iso.split('-').map(Number);
    const gapDays = Math.max(1, Math.round((new Date(y2, m2 - 1, d2) - new Date(y1, m1 - 1, d1)) / 86400000));
    const prevDone = Object.values(S.dailyPillars.done || {}).filter(Boolean).length;
    const prevProtected = (S.sunShieldDate === S.fuelDate) || (S.vigilHaloUntil && S.vigilHaloUntil > Date.now() - 86400000);

    if (!Array.isArray(S.sunHistory)) S.sunHistory = [];
    S.sunHistory.push({ d: S.fuelDate, fuel: S.fuel });
    if (S.sunHistory.length > 120) S.sunHistory = S.sunHistory.slice(-120);

    let cooling = 0;
    if (prevDone === 0 && !prevProtected) cooling += 0.5;
    if (gapDays > 1) cooling += (gapDays - 1) * 0.5;
    if (cooling > 0) {
      S.fuel = Math.max(5.0, +(S.fuel - cooling).toFixed(3));
    }
    S.fuelDate = iso;
    S.dayStartFuel = S.fuel;
    S.dailyPillars = { date: iso, done: { care: false, habit: false, breath: false, note: false, reflect: false } };
  }
  S.fuel = Math.max(5.0, Math.min(100.0, Number(S.fuel) || 5.0));
  if (typeof S.dayStartFuel !== 'number' || isNaN(S.dayStartFuel)) S.dayStartFuel = S.fuel;
}

export function loadState() {
  const base = createDefaultState();
  const key = getStorageKey();
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      const merged = {
        ...base,
        ...parsed,
        me: { ...base.me, ...(parsed.me || {}) },
        cycle: { ...base.cycle, ...(parsed.cycle || {}) },
        dailyPillars: parsed.dailyPillars || base.dailyPillars
      };
      normalizeDayRollover(merged);
      return merged;
    }
  } catch (e) {
    console.warn('[Wavy] loadState error:', e);
  }
  // First boot on V3 -> run lossless V1/V2 migration
  migrateLegacyData(base);
  normalizeDayRollover(base);
  saveState(base);
  return base;
}

export function saveState(S) {
  try {
    localStorage.setItem(getStorageKey(), JSON.stringify(S));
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

export function isDailyPracticeDone(S) {
  normalizeDayRollover(S);
  return Object.values(S.dailyPillars.done || {}).some(Boolean);
}

export function ensureTodayCheckin(S) {
  const iso = todayISO();
  if (!S.checkins[iso]) {
    S.checkins[iso] = {
      emotions: [],
      stickers: [],
      valence: null,
      arousal: null,
      sleepSqs: null,
      wakeMin: null,
      anchors: [],
      bio: {},
      note: '',
      updatedAt: Date.now()
    };
  }
  if (!S.checkins[iso].bio) S.checkins[iso].bio = {};
  if (!Array.isArray(S.checkins[iso].stickers)) S.checkins[iso].stickers = [];
  if (!Array.isArray(S.checkins[iso].anchors)) S.checkins[iso].anchors = [];
  return S.checkins[iso];
}

export function getActiveHabit(S) {
  const all = [...HABITS, ...(S.customHabits || [])];
  return all.find(h => h.id === S.habitId) || HABITS[0];
}

export function computeHabitDayCount(S) {
  const start = S.habitStartDate || todayISO();
  const [y1, m1, d1] = start.split('-').map(Number);
  const [y2, m2, d2] = todayISO().split('-').map(Number);
  const diff = Math.max(0, Math.round((new Date(y2, m2 - 1, d2) - new Date(y1, m1 - 1, d1)) / 86400000));
  return Math.min(90, Math.max(1, diff + 1 + (S.habitDaysOffset || 0)));
}

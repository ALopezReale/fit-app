// Forja — app de entrenamiento offline. Todo se guarda en este dispositivo.
import { GROUPS, EQUIP, EXERCISES, GOALS, ACCESSORY, RECOMMENDED, PLANS, QUOTES, TITLES, xpForLevel, ACCENTS, ACHIEVEMENTS, BIBLE_VERSIONS, REFLECT_QS } from './data.js';
import { PASSAGES } from './bible.js';
import { figStatic, figAnimated, animateFigs } from './figures.js';
import { load, save, flush, persist, blank } from './store.js';

const VERSION = '1.0.0';
const app = document.getElementById('app');
let S = null; // estado guardado
const ui = { rtab: 'mias', exq: '', exg: '', goal: null, gen: null, draft: null, pick: null, progEx: null, result: null, mood: 0, finNote: '' };

// ---------- Utilidades ----------
const DAY = 864e5;
const pad = (n) => String(n).padStart(2, '0');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const dk = (ts) => { const d = new Date(ts); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const weekStart = (ts) => { const d = new Date(ts); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); };
const prevWeek = (w) => weekStart(w - 3 * DAY);
const fmtDate = (ts) => new Date(ts).toLocaleDateString('es-AR', { weekday: 'short', day: 'numeric', month: 'short' });
const fmtDur = (ms) => { const m = Math.max(1, Math.round(ms / 60000)); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${pad(m % 60)} min`; };
const fmtClock = (s) => { s = Math.max(0, Math.ceil(s)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); return (h ? h + ':' + pad(m) : m) + ':' + pad(s % 60); };
const fmtNum = (n, d = 1) => (Math.round(n * 10 ** d) / 10 ** d).toLocaleString('es-AR');
const fmtVol = (kg) => (kg >= 1000 ? fmtNum(kg / 1000, 1) + ' t' : Math.round(kg) + ' kg');
const num = (v) => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : 0; };
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

const I = {
  home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  chart: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
  back: '<path d="M15 18l-6-6 6-6"/>', x: '<path d="M18 6L6 18M6 6l12 12"/>', check: '<path d="M20 6L9 17l-5-5"/>',
  play: '<path d="M7 4l13 8-13 8z"/>', edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>', up: '<path d="M18 15l-6-6-6 6"/>', down: '<path d="M6 9l6 6 6-6"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 012-2h10"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>', upload: '<path d="M12 15V3M7 8l5-5 5 5M5 21h14"/>',
  timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/>',
  dumbbell: '<path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12"/>',
  trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 01-10 0z"/><path d="M17 5h3v2a3 3 0 01-3 3M7 5H4v2a3 3 0 003 3"/>',
  more: '<circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  skip: '<path d="M5 4l10 8-10 8zM19 5v14"/>', right: '<path d="M9 18l6-6-6-6"/>', share: '<path d="M4 12v8h16v-8M12 3v13M7 8l5-5 5 5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>',
};
const ic = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const LOGO = '<svg class="logo" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="16" fill="var(--accent)"/><g stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"><path d="M19 20v24M45 20v24M11 27v10M53 27v10M19 32h26"/></g></svg>';

// ---------- Ejercicios ----------
const allEx = () => [...EXERCISES, ...(S.customEx || [])];
const exById = (id) => allEx().find((e) => e.id === id) || { id, n: 'Ejercicio borrado', g: 'core', a: 'curl', t: 'peso', eq: 'corporal' };
const DEFAULT_ANIM = { pecho: 'benchdb', espalda: 'rowdb', hombros: 'ohpdb', biceps: 'curl', triceps: 'pushdown', piernas: 'squat', gluteos: 'hipthrust', core: 'crunch', cardio: 'run' };

function targetFor(exId, goal) {
  const ex = exById(exId), G = GOALS[goal] || GOALS.volumen;
  if (ex.t === 'tiempo') {
    const long = ex.g === 'cardio' && (ex.id === 'cinta' || ex.id === 'bici');
    return { id: exId, sets: long ? 1 : Math.min(G.sets, 3), secs: long ? (goal === 'definicion' ? 900 : 600) : G.secs, rest: long ? 60 : Math.min(G.rest, 90) };
  }
  if (goal === 'fuerza' && !ex.c) return { id: exId, ...ACCESSORY.fuerza };
  if (ex.t === 'corporal' && goal === 'fuerza') return { id: exId, sets: 4, reps: '5-8', rest: 150 };
  return { id: exId, sets: G.sets, reps: G.reps, rest: G.rest };
}
const recRoutine = (rec, goal) => ({ id: 'rec:' + rec.id, n: rec.n, goal, rec: rec.id, ex: rec.ex.map((id) => targetFor(id, goal)) });
const routineGroups = (r) => [...new Set(r.ex.map((e) => exById(e.id).g))];
const targetText = (t, ex) => (ex.t === 'tiempo' ? `${t.sets} × ${fmtSecs(t.secs)}` : `${t.sets} × ${t.reps}`);
const fmtSecs = (s) => (s >= 60 ? `${Math.round(s / 6) / 10} min`.replace('.', ',') : `${s} s`);

// ---------- Estadísticas ----------
const e1rm = (kg, reps) => (reps > 1 ? kg * (1 + reps / 30) : kg);
function setMetric(ex, s) {
  if (ex.t === 'tiempo') return num(s.secs);
  if (ex.t === 'corporal' && !num(s.kg)) return num(s.reps);
  return e1rm(num(s.kg), num(s.reps));
}
const itemBest = (it) => { const ex = exById(it.exId); return Math.max(0, ...it.sets.filter((s) => s.done !== false).map((s) => setMetric(ex, s))); };
const setVol = (s) => num(s.kg) * num(s.reps);
const sessVol = (s) => s.items.reduce((a, it) => a + it.sets.reduce((b, x) => b + (x.done !== false ? setVol(x) : 0), 0), 0);
const sessSets = (s) => s.items.reduce((a, it) => a + it.sets.filter((x) => x.done !== false).length, 0);
const sorted = () => S.sessions.slice().sort((a, b) => a.start - b.start);

function bestBefore(exId, beforeTs = Infinity) {
  let b = 0;
  for (const s of S.sessions) if (s.start < beforeTs) for (const it of s.items) if (it.exId === exId) b = Math.max(b, itemBest(it));
  return b;
}
function lastItem(exId) {
  const ss = sorted();
  for (let i = ss.length - 1; i >= 0; i--) { const it = ss[i].items.find((x) => x.exId === exId && x.sets.length); if (it) return { it, ts: ss[i].start }; }
  return null;
}
function history(exId) {
  const out = [];
  for (const s of sorted()) for (const it of s.items) if (it.exId === exId && it.sets.length) out.push({ ts: s.start, v: itemBest(it), maxKg: Math.max(0, ...it.sets.map((x) => num(x.kg))), it, sid: s.id });
  return out;
}
const topReps = (r) => { const m = String(r || '').match(/(\d+)\s*$/); return m ? +m[1] : 10; };
const lowReps = (r) => { const m = String(r || '').match(/^(\d+)/); return m ? +m[1] : 10; };

function suggestion(exId, target) {
  const ex = exById(exId), last = lastItem(exId);
  if (!last) return null;
  const sets = last.it.sets;
  if (ex.t === 'tiempo') { const mx = Math.max(...sets.map((s) => num(s.secs))); return { secs: mx, text: `Última vez: ${mx} s. Intentá sumar 5 s.` }; }
  if (ex.t === 'corporal' && !sets.some((s) => num(s.kg))) { const mx = Math.max(...sets.map((s) => num(s.reps))); return { reps: mx, text: 'Buscá 1 repetición más que la última vez.' }; }
  const kg = Math.max(...sets.map((s) => num(s.kg)));
  const top = topReps(target.reps);
  const hit = sets.length >= (target.sets || sets.length) && sets.filter((s) => num(s.kg) >= kg).every((s) => num(s.reps) >= top);
  if (hit && kg > 0) { const inc = kg < 10 ? 1 : ex.eq === 'mancuernas' ? 2 : 2.5; return { kg: kg + inc, text: `¡Llegaste al tope! Probá con ${fmtNum(kg + inc)} kg` }; }
  return { kg, text: `Mantené ${fmtNum(kg)} kg y sumá repeticiones` };
}

function weekDays() {
  const m = new Map();
  for (const s of S.sessions) { const w = weekStart(s.start); if (!m.has(w)) m.set(w, new Set()); m.get(w).add(dk(s.start)); }
  return m;
}
function streakInfo() {
  const m = weekDays(), goal = S.profile.weekly || 3, now = weekStart(Date.now());
  const cnt = (w) => (m.get(w) ? m.get(w).size : 0);
  let weeks = 0, w = now;
  if (cnt(w) >= goal) weeks = 1;
  w = prevWeek(w);
  while (cnt(w) >= goal) { weeks++; w = prevWeek(w); }
  return { weeks, thisWeek: cnt(now), goal, days: m.get(now) || new Set() };
}
const totalXp = () => S.sessions.reduce((a, s) => a + (s.xp || 0), 0) + (S.bonusXp || 0);
function levelInfo(xp = totalXp()) {
  let L = 1;
  while (xp >= xpForLevel(L + 1)) L++;
  const base = xpForLevel(L), next = xpForLevel(L + 1);
  let title = TITLES[0][1];
  for (const [l, t] of TITLES) if (L >= l) title = t;
  return { L, xp, cur: xp - base, need: next - base, pct: Math.min(100, ((xp - base) / (next - base)) * 100), title };
}
const totalVol = () => S.sessions.reduce((a, s) => a + (s.vol ?? sessVol(s)), 0);
const totalPrs = () => S.sessions.reduce((a, s) => a + (s.prs ? s.prs.length : 0), 0);

// ---------- Lectura bíblica ----------
const pById = (id) => PASSAGES.find((p) => p.id === id) || PASSAGES[0];
const readIds = () => new Set((S.reflections || []).map((r) => r.pid));
function nextPassage(skip) {
  const read = readIds(), n = PASSAGES.length, st = (S.bibleNext || 0) % n;
  for (let k = 0; k < n; k++) { const p = PASSAGES[(st + k) % n]; if (p.id !== skip && !read.has(p.id)) return p; }
  for (let k = 0; k < n; k++) { const p = PASSAGES[(st + k) % n]; if (p.id !== skip) return p; }
  return PASSAGES[0];
}
function currentPassage() {
  if (S.active) { if (!S.active.pid) { S.active.pid = nextPassage().id; save(S); } return pById(S.active.pid); }
  if (!S.todayP || S.todayP.d !== dk(Date.now()) || readIds().has(S.todayP.id) && !ui.keepP) { S.todayP = { d: dk(Date.now()), id: nextPassage().id }; save(S); }
  return pById(S.todayP.id);
}
function otherPassage() {
  const cur = currentPassage();
  S.bibleNext = (PASSAGES.indexOf(cur) + 1) % PASSAGES.length;
  const p = nextPassage(cur.id);
  if (S.active) S.active.pid = p.id; else S.todayP = { d: dk(Date.now()), id: p.id };
  save(S);
  return p;
}
const yvUrl = (p) => { const v = S.profile.bibleVer || 'RVC'; return `https://www.bible.com/bible/${BIBLE_VERSIONS[v] || 146}/${p.u}.${v}`; };
const passageText = (p) => p.v.map(([n, t]) => `<sup>${n}</sup>${esc(t)}`).join(' ');
function goFull() { try { const d = document.documentElement; if (!document.fullscreenElement && d.requestFullscreen) d.requestFullscreen({ navigationUI: 'hide' }).catch(() => {}); } catch (e) {} }
function exitFull() { try { if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {}); } catch (e) {} }

// ---------- Tema ----------
function applyTheme() {
  const p = S.profile, d = document.documentElement;
  d.dataset.theme = p.theme || 'dark';
  const acc = ACCENTS.find((a) => a.id === p.accent) || ACCENTS[0];
  d.style.setProperty('--accent', acc.c);
  d.style.setProperty('--chord', acc.c2);
  const meta = document.querySelector('meta[name=theme-color]');
  if (meta) meta.content = p.theme === 'light' ? '#ffffff' : '#0e0e10';
  try { localStorage.setItem('forja_look', JSON.stringify({ theme: p.theme, c: acc.c, c2: acc.c2 })); } catch (e) {}
}

// ---------- Partes de la interfaz ----------
function top(title, { back, acts = '', brand } = {}) {
  const left = back ? `<a class="ibtn" href="${back}" aria-label="Volver">${ic('back')}</a>` : brand ? `<span class="brand">${LOGO}</span>` : '';
  return `<header class="top">${left}<h1 class="ttl">${title}</h1>${acts}</header>`;
}
function tabs(on) {
  const t = [['', 'home', 'Inicio'], ['rutinas', 'list', 'Rutinas'], ['progreso', 'chart', 'Progreso'], ['perfil', 'user', 'Perfil']];
  return `<nav class="tabs">${t.map(([h, i, n]) => `<a href="#/${h}" class="${on === h ? 'on' : ''}">${ic(i)}<span>${n}</span></a>`).join('')}</nav>`;
}
const badge = (lv, size = 64) => {
  const r = 28, c = 2 * Math.PI * r;
  return `<div class="badge" style="width:${size}px;height:${size}px"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="${r}" stroke="var(--surface-2)"/><circle cx="32" cy="32" r="${r}" stroke="var(--accent)" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - lv.pct / 100)}"/></svg><b>${lv.L}</b></div>`;
};
const exRow = (ex, right = '', href = '') => `<${href ? `a href="${href}"` : 'div'} class="row"><span class="thumb">${figStatic(ex.a, 0.85)}</span><span class="meta"><b>${esc(ex.n)}</b><small>${GROUPS[ex.g] || ''} · ${EQUIP[ex.eq] || ''}</small></span>${right}</${href ? 'a' : 'div'}>`;

// ---------- Inicio ----------
function viewHome() {
  const p = S.profile, lv = levelInfo(), st = streakInfo();
  const days = ['L', 'M', 'M', 'J', 'V', 'S', 'D'], ws = weekStart(Date.now()), today = dk(Date.now());
  const week = days.map((d, i) => { const k = dk(ws + i * DAY + 3600e3 * 3); return `<span class="${st.days.has(k) ? 'done' : ''} ${k === today ? 'today' : ''}"><i>${st.days.has(k) ? '✓' : ''}</i>${d}</span>`; }).join('');
  const left = Math.max(0, st.goal - st.thisWeek);
  const monthStart = new Date(); monthStart.setDate(1); monthStart.setHours(0, 0, 0, 0);
  const month = new Set(S.sessions.filter((s) => s.start >= monthStart.getTime()).map((s) => dk(s.start))).size;
  const mine = S.routines.slice().sort((a, b) => (b.last || b.created || 0) - (a.last || a.created || 0)).slice(0, 3);
  const sug = suggestRec();
  const last = sorted().pop();
  let h = top('Forja', { brand: true, acts: `<a class="ibtn" href="#/logros" aria-label="Logros">${ic('trophy')}</a>` }) + '<main class="view has-tabs">';
  h += `<p class="hello">${greeting()}${p.name ? `, <b>${esc(p.name)}</b>` : ''} 👋</p>`;
  if (S.active) h += `<a class="banner" href="#/entrenar"><span>🏋️ Entrenamiento en curso: ${esc(S.active.name)}</span><span class="btn sm primary">Seguir</span></a>`;
  if (!p.name && !S.sessions.length) h += `<a class="banner" href="#/perfil"><span>Contame tu peso y objetivo para personalizar las rutinas</span><span class="btn sm">Configurar</span></a>`;
  h += `<a class="card lvl" href="#/logros">${badge(lv)}<div class="lvl-info"><span class="eyebrow">Nivel ${lv.L}</span><h3>${lv.title}</h3><div class="bar-xp"><i style="width:${lv.pct}%"></i></div><small class="muted">${lv.cur} / ${lv.need} XP para el nivel ${lv.L + 1}</small></div></a>`;
  h += `<div class="card"><div class="streak"><span class="flame ${st.weeks ? '' : 'off'}">🔥</span><div><h3>${st.weeks} ${st.weeks === 1 ? 'semana' : 'semanas'} de racha</h3><small class="muted">${left ? `Esta semana: ${st.thisWeek}/${st.goal}. Te ${left === 1 ? 'falta 1 día' : `faltan ${left} días`} para sumar.` : `¡Objetivo semanal cumplido! (${st.thisWeek}/${st.goal})`}</small></div></div><div class="week">${week}</div></div>`;
  h += `<h2 class="h2">${ic('spark')} ¿No sabés qué hacer?</h2>`;
  h += `<div class="card suggest"><span>${figStatic(exById(sug.ex[0]).a, 1)}</span><div class="grow"><span class="eyebrow">Hoy te toca</span><h3>${sug.n}</h3><small class="muted">${GOALS[p.goal].emoji} ${GOALS[p.goal].n} · ${sug.ex.length} ejercicios</small></div></div>`;
  h += `<div class="row2" style="margin-top:10px"><a class="btn" href="#/rec/${sug.id}">Ver rutina</a><button class="btn primary" data-a="start-rec" data-id="${sug.id}">${ic('play')} Empezar</button></div>`;
  const P = currentPassage();
  h += `<h2 class="h2">📖 Palabra para hoy <a href="#/reflexiones">Mis reflexiones</a></h2><div class="card read-card"><div class="grow"><b>${esc(P.t)}</b><small class="muted">${esc(P.r)}${readIds().has(P.id) ? ' · ✓ ya la leíste' : ''}</small></div><button class="btn sm primary" data-a="read-open">Leer</button></div>`;
  h += `<h2 class="h2">${ic('dumbbell')} Mis rutinas <a href="#/rutinas">Ver todas</a></h2>`;
  if (mine.length) h += '<div class="list">' + mine.map((r) => routineRow(r)).join('') + '</div>';
  else h += `<div class="card center"><p class="m0 muted">Todavía no creaste rutinas.</p><div class="row2" style="margin-top:12px"><a class="btn" href="#/generar">${ic('spark')} Armar automática</a><a class="btn" href="#/editar/nueva">${ic('plus')} Crear</a></div></div>`;
  h += `<button class="btn block" data-a="start-free">${ic('plus')} Entrenamiento libre</button>`;
  h += `<h2 class="h2">${ic('chart')} Resumen</h2><div class="stats"><div class="stat"><b>${S.sessions.length}</b><small>entrenamientos</small></div><div class="stat"><b>${month}</b><small>días este mes</small></div><div class="stat"><b>${fmtVol(totalVol())}</b><small>levantado</small></div></div>`;
  if (last) h += `<a class="row" href="#/sesion/${last.id}" style="margin-top:10px"><span class="ico">🕒</span><span class="meta"><b>Último: ${esc(last.name)}</b><small>${fmtDate(last.start)} · ${fmtDur(last.end - last.start)} · ${sessSets(last)} series</small></span><span class="go">${ic('right')}</span></a>`;
  return h + '</main>' + tabs('');
}
function greeting() { const h = new Date().getHours(); return h < 6 ? 'Buenas noches' : h < 13 ? 'Buen día' : h < 20 ? 'Buenas tardes' : 'Buenas noches'; }
function suggestRec() {
  const main = ['r_pecho', 'r_espalda', 'r_piernas', 'r_hombros', 'r_brazos'];
  if (!S.sessions.length) return RECOMMENDED.find((r) => r.id === 'r_full');
  const lastG = {};
  for (const s of S.sessions) for (const it of s.items) { const g = exById(it.exId).g; lastG[g] = Math.max(lastG[g] || 0, s.start); }
  let best = null, bt = Infinity;
  for (const id of main) { const r = RECOMMENDED.find((x) => x.id === id); const t = Math.max(...r.g.map((g) => lastG[g] || 0)); if (t < bt) { bt = t; best = r; } }
  return best;
}
function routineRow(r) {
  const gs = routineGroups(r).map((g) => GROUPS[g]).join(', ');
  const ex0 = exById(r.ex[0] ? r.ex[0].id : 'curl_mancuernas');
  return `<div class="row"><a href="#/rutina/${r.id}" class="thumb">${figStatic(ex0.a, 1)}</a><a href="#/rutina/${r.id}" class="meta"><b>${esc(r.n)}</b><small>${r.ex.length} ejercicios · ${gs || '—'}${r.last ? ' · ' + fmtDate(r.last) : ''}</small></a><button class="ibtn" data-a="start-routine" data-id="${r.id}" aria-label="Empezar" style="color:var(--accent)">${ic('play')}</button></div>`;
}

// ---------- Rutinas ----------
function viewRoutines() {
  const t = ui.rtab;
  let h = top('Rutinas', { brand: true }) + '<main class="view has-tabs">';
  h += `<div class="seg top-seg">${[['mias', 'Mis rutinas'], ['rec', 'Recomendadas'], ['ej', 'Ejercicios']].map(([k, n]) => `<button class="${t === k ? 'on' : ''}" data-a="rtab" data-v="${k}">${n}</button>`).join('')}</div>`;
  if (t === 'mias') {
    h += `<div class="row2" style="margin-bottom:12px"><a class="btn" href="#/generar">${ic('spark')} Armar automática</a><a class="btn" href="#/editar/nueva">${ic('plus')} Crear rutina</a></div>`;
    if (S.routines.length) h += '<div class="list">' + S.routines.map(routineRow).join('') + '</div>';
    else h += `<div class="empty"><span class="big">📋</span>Creá tu propia rutina, armá una automática según tus objetivos o guardá una de las recomendadas.</div>`;
  } else if (t === 'rec') {
    const g = ui.goal || S.profile.goal;
    h += `<p class="muted small" style="margin:0 2px 8px">Elegí tu objetivo y la rutina se ajusta: series, repeticiones y descanso.</p>`;
    h += goalChips(g);
    h += '<div class="list">' + RECOMMENDED.map((r) => {
      const rr = recRoutine(r, g);
      return `<div class="row"><a href="#/rec/${r.id}" class="thumb">${figStatic(exById(r.ex[0]).a, 1)}</a><a href="#/rec/${r.id}" class="meta"><b>${r.n}</b><small>${r.ex.length} ejercicios · ${targetText(rr.ex[0], exById(r.ex[0]))} · ${r.g.map((x) => GROUPS[x]).join(', ')}</small></a><button class="ibtn" data-a="start-rec" data-id="${r.id}" aria-label="Empezar" style="color:var(--accent)">${ic('play')}</button></div>`;
    }).join('') + '</div>';
    h += `<h2 class="h2">${ic('cal')} Planes semanales</h2><div class="list">` + PLANS.map((pl, i) => `<button class="row" data-a="plan" data-i="${i}"><span class="ico">🗓️</span><span class="meta"><b>${pl.n}</b><small>${pl.d}</small></span><span class="go">${ic('right')}</span></button>`).join('') + '</div>';
  } else {
    h += exSearch();
    h += `<div class="list" id="exlist">${exList()}</div>`;
    h += `<button class="fab" data-a="new-ex" aria-label="Nuevo ejercicio">${ic('plus')}</button>`;
  }
  return h + '</main>' + tabs('rutinas');
}
const goalChips = (g, act = 'goal') => `<div class="chips">${Object.entries(GOALS).map(([k, v]) => `<button class="chip ${g === k ? 'on' : ''}" data-a="${act}" data-v="${k}">${v.emoji} ${v.n}</button>`).join('')}</div>`;
const exSearch = (pfx = 'ex') => `<label class="search"><span>${ic('search')}</span><input type="search" placeholder="Buscar ejercicio" data-in="${pfx}q" value="${esc(pfx === 'ex' ? ui.exq : ui.pick.q)}" autocomplete="off"></label><div class="chips">${[['', 'Todos'], ...Object.entries(GROUPS)].map(([k, n]) => `<button class="chip ${(pfx === 'ex' ? ui.exg : ui.pick.g) === k ? 'on' : ''}" data-a="${pfx}g" data-v="${k}">${n}</button>`).join('')}</div>`;
function filterEx(q, g) {
  const nq = norm(q);
  return allEx().filter((e) => (!g || e.g === g) && (!nq || norm(e.n).includes(nq) || norm(GROUPS[e.g]).includes(nq)));
}
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
function exList() {
  const l = filterEx(ui.exq, ui.exg);
  return l.length ? l.map((e) => exRow(e, `<span class="go">${ic('right')}</span>`, `#/ej/${e.id}`)).join('') : '<div class="empty">No hay ejercicios con ese nombre.</div>';
}

function viewRoutine(id, isRec) {
  let r;
  const g = ui.goal || S.profile.goal;
  if (isRec) { const rec = RECOMMENDED.find((x) => x.id === id); if (!rec) return notFound(); r = recRoutine(rec, g); }
  else { r = S.routines.find((x) => x.id === id); if (!r) return notFound(); }
  const acts = isRec ? '' : `<a class="ibtn" href="#/editar/${r.id}" aria-label="Editar">${ic('edit')}</a><button class="ibtn" data-a="routine-menu" data-id="${r.id}" aria-label="Más">${ic('more')}</button>`;
  let h = top(esc(r.n), { back: '#/rutinas', acts }) + '<main class="view has-bar">';
  const gs = routineGroups(r);
  h += `<div class="dhead"><span class="eyebrow">${isRec ? 'Recomendada' : 'Mi rutina'}${r.goal ? ' · ' + GOALS[r.goal].n : ''}</span><h2>${esc(r.n)}</h2><div class="pills" style="margin-bottom:12px">${gs.map((x) => `<span class="pill acc">${GROUPS[x]}</span>`).join('')}<span class="pill">≈ ${estMinutes(r)} min</span></div></div>`;
  if (isRec) h += goalChips(g);
  h += '<div class="list">' + r.ex.map((t) => { const ex = exById(t.id); return exRow(ex, `<span class="tag">${targetText(t, ex)}</span>`, `#/ej/${ex.id}`); }).join('') + '</div>';
  h += `<p class="muted small" style="margin:10px 2px">Descanso sugerido: ${r.ex[0] ? fmtSecs(r.ex[0].rest) : '—'} entre series.</p>`;
  h += '</main><div class="bar">';
  if (isRec) h += `<button class="btn" data-a="save-rec" data-id="${id}">${ic('copy')} Guardar</button><button class="btn primary" data-a="start-rec" data-id="${id}">${ic('play')} Empezar</button>`;
  else h += `<button class="btn primary" data-a="start-routine" data-id="${r.id}">${ic('play')} Empezar entrenamiento</button>`;
  return h + '</div>';
}
const estMinutes = (r) => Math.max(10, Math.round(r.ex.reduce((a, t) => a + (t.sets || 3) * ((t.secs || 45) + (t.rest || 60)), 0) / 60 / 5) * 5);
const notFound = () => top('No encontrado', { back: '#/' }) + '<main class="view"><div class="empty"><span class="big">🤷</span>No encontramos eso.<br><a class="btn" href="#/">Volver al inicio</a></div></main>';

// ---------- Editor ----------
function viewEditor(id) {
  if (!ui.draft || ui.draft._for !== id) {
    const src = id === 'nueva' ? null : S.routines.find((r) => r.id === id);
    if (id !== 'nueva' && !src) return notFound();
    ui.draft = src ? JSON.parse(JSON.stringify(src)) : { id: uid(), n: '', goal: S.profile.goal, ex: [], custom: true, created: Date.now() };
    ui.draft._for = id;
  }
  const d = ui.draft;
  let h = top(id === 'nueva' ? 'Nueva rutina' : 'Editar rutina', { back: id === 'nueva' ? '#/rutinas' : `#/rutina/${id}` }) + '<main class="view has-bar"><div class="form">';
  h += `<label>Nombre<input data-in="dn" value="${esc(d.n)}" placeholder="Ej.: Pecho y tríceps" maxlength="40"></label>`;
  h += `<div><div class="muted small" style="font-weight:600;margin-bottom:6px">Objetivo (series y repeticiones por defecto)</div>${goalChips(d.goal, 'dgoal')}</div>`;
  h += '</div><h2 class="h2">' + ic('dumbbell') + ` Ejercicios (${d.ex.length})</h2>`;
  if (!d.ex.length) h += '<div class="empty">Agregá ejercicios con el botón de abajo.</div>';
  h += '<div class="list">' + d.ex.map((t, i) => {
    const ex = exById(t.id);
    const rest = [30, 45, 60, 75, 90, 120, 150, 180, 240];
    return `<div class="ed-row"><div class="ed-main"><span class="thumb">${figStatic(ex.a, 1)}</span><div class="meta"><b>${esc(ex.n)}</b><small class="muted">${GROUPS[ex.g]}</small></div><div class="mini-acts"><button class="ibtn sm" data-a="dmv" data-i="${i}" data-d="-1" ${i === 0 ? 'disabled' : ''} aria-label="Subir">${ic('up')}</button><button class="ibtn sm" data-a="dmv" data-i="${i}" data-d="1" ${i === d.ex.length - 1 ? 'disabled' : ''} aria-label="Bajar">${ic('down')}</button><button class="ibtn sm danger" data-a="ddel" data-i="${i}" aria-label="Quitar">${ic('x')}</button></div></div>
    <div class="ed-ctrl"><label>Series<input type="number" inputmode="numeric" min="1" max="12" data-in="dset" data-i="${i}" data-f="sets" value="${t.sets}"></label>
    ${ex.t === 'tiempo' ? `<label>Segundos<input type="number" inputmode="numeric" min="5" data-in="dset" data-i="${i}" data-f="secs" value="${t.secs || 30}"></label>` : `<label>Reps<input inputmode="numeric" data-in="dset" data-i="${i}" data-f="reps" value="${esc(t.reps)}"></label>`}
    <label>Descanso<select data-in="dset" data-i="${i}" data-f="rest">${rest.map((r) => `<option value="${r}" ${+t.rest === r ? 'selected' : ''}>${fmtSecs(r)}</option>`).join('')}</select></label></div></div>`;
  }).join('') + '</div>';
  h += `<button class="btn block" data-a="pick-open" data-t="editor">${ic('plus')} Agregar ejercicios</button>`;
  h += '</main>';
  h += `<div class="bar"><a class="btn" href="${id === 'nueva' ? '#/rutinas' : `#/rutina/${id}`}" data-a="draft-cancel">Cancelar</a><button class="btn primary" data-a="draft-save">${ic('check')} Guardar</button></div>`;
  return h;
}

// ---------- Generador ----------
function viewGenerate() {
  if (!ui.gen) ui.gen = { groups: [], goal: S.profile.goal, min: 45, equip: 'gym', result: null };
  const g = ui.gen;
  let h = top('Armar rutina automática', { back: '#/rutinas' }) + '<main class="view has-bar">';
  h += '<p class="muted" style="margin:0 2px 14px">Elegí qué querés entrenar y armamos una rutina equilibrada: compuestos primero, aislamiento después.</p>';
  h += `<div class="muted small" style="font-weight:600;margin:0 2px 6px">Grupos musculares</div><div class="chips wrap">${Object.entries(GROUPS).map(([k, n]) => `<button class="chip ${g.groups.includes(k) ? 'on' : ''}" data-a="gen-g" data-v="${k}">${n}</button>`).join('')}</div>`;
  h += `<div class="muted small" style="font-weight:600;margin:0 2px 6px">Objetivo</div>${goalChips(g.goal, 'gen-goal')}`;
  h += `<div class="muted small" style="font-weight:600;margin:4px 2px 6px">Tiempo disponible</div><div class="seg" style="margin-bottom:14px">${[30, 45, 60, 75].map((m) => `<button class="${g.min === m ? 'on' : ''}" data-a="gen-min" data-v="${m}">${m} min</button>`).join('')}</div>`;
  h += `<div class="muted small" style="font-weight:600;margin:0 2px 6px">Equipamiento</div><div class="seg" style="margin-bottom:14px">${[['gym', 'Gimnasio'], ['mancuernas', 'Mancuernas'], ['casa', 'Sin equipo']].map(([k, n]) => `<button class="${g.equip === k ? 'on' : ''}" data-a="gen-eq" data-v="${k}">${n}</button>`).join('')}</div>`;
  h += `<button class="btn primary block lg" data-a="gen-run" ${g.groups.length ? '' : 'disabled'}>${ic('spark')} ${g.result ? 'Generar otra' : 'Generar rutina'}</button>`;
  if (!g.groups.length) h += '<p class="muted small center">Elegí al menos un grupo muscular.</p>';
  if (g.result) {
    const r = g.result;
    h += `<h2 class="h2">${ic('dumbbell')} ${esc(r.n)} · ≈ ${estMinutes(r)} min</h2>`;
    h += r.ex.length ? '<div class="list">' + r.ex.map((t) => { const ex = exById(t.id); return exRow(ex, `<span class="tag">${targetText(t, ex)}</span>`, `#/ej/${ex.id}`); }).join('') + '</div>' : '<div class="empty">No hay ejercicios para esa combinación. Probá con otro equipamiento.</div>';
  }
  h += '</main>';
  if (g.result && g.result.ex.length) h += `<div class="bar"><button class="btn" data-a="gen-save">${ic('copy')} Guardar</button><button class="btn primary" data-a="gen-start">${ic('play')} Guardar y empezar</button></div>`;
  return h;
}
function generate() {
  const g = ui.gen;
  const okEq = (e) => g.equip === 'gym' || (g.equip === 'mancuernas' ? ['mancuernas', 'corporal'].includes(e.eq) : e.eq === 'corporal');
  const count = { 30: 4, 45: 5, 60: 6, 75: 7 }[g.min];
  const queues = g.groups.map((gr) => { const l = allEx().filter((e) => e.g === gr && okEq(e)); return [...shuffle(l.filter((e) => e.c)), ...shuffle(l.filter((e) => !e.c))]; });
  const out = [];
  let k = 0, guard = 0;
  while (out.length < count && queues.some((q) => q.length) && guard++ < 100) {
    const q = queues[k % queues.length]; k++;
    const e = q.shift();
    if (e && !out.includes(e.id)) out.push(e.id);
  }
  // los compuestos siempre al principio
  out.sort((a, b) => (exById(b).c || 0) - (exById(a).c || 0));
  g.result = { id: uid(), n: g.groups.map((x) => GROUPS[x]).join(' + '), goal: g.goal, ex: out.map((id) => targetFor(id, g.goal)), custom: true, created: Date.now(), auto: true };
}

// ---------- Ejercicio ----------
function viewExercise(id) {
  const ex = allEx().find((e) => e.id === id);
  if (!ex) return notFound();
  const hist = history(id);
  const custom = (S.customEx || []).some((e) => e.id === id);
  let h = top(esc(ex.n), { back: 'javascript:history.back()', acts: custom ? `<button class="ibtn danger" data-a="del-ex" data-id="${id}" aria-label="Borrar">${ic('trash')}</button>` : '' }) + '<main class="view">';
  h += `<div class="hero-fig">${figAnimated(ex.a)}</div>`;
  h += `<div class="dhead"><h2>${esc(ex.n)}</h2><div class="pills" style="margin-bottom:12px"><span class="pill acc">${GROUPS[ex.g]}</span><span class="pill">${EQUIP[ex.eq] || ''}</span><span class="pill">${ex.t === 'tiempo' ? 'Por tiempo' : ex.t === 'corporal' ? 'Peso corporal' : 'Peso × reps'}</span></div></div>`;
  if (ex.tip) h += `<p class="tip">${esc(ex.tip)}</p>`;
  h += `<h2 class="h2">${ic('chart')} Tu progreso</h2>`;
  if (hist.length) {
    const unit = ex.t === 'tiempo' ? 's' : ex.t === 'corporal' && !hist.some((x) => x.maxKg) ? 'reps' : 'kg';
    const best = Math.max(...hist.map((x) => x.v));
    h += `<div class="stats"><div class="stat"><b>${hist.length}</b><small>sesiones</small></div><div class="stat"><b>${fmtNum(best, 0)}</b><small>${unit === 'kg' ? '1RM estimado' : 'mejor marca'}</small></div><div class="stat"><b>${unit === 'kg' ? fmtNum(Math.max(...hist.map((x) => x.maxKg))) : fmtNum(hist[hist.length - 1].v, 0)}</b><small>${unit === 'kg' ? 'kg máximo' : 'última'}</small></div></div>`;
    if (hist.length > 1) h += `<div class="card" style="margin-top:10px">${lineChart(hist.map((x) => ({ x: x.ts, y: x.v })), unit)}</div>`;
    h += '<div class="card" style="margin-top:10px">' + hist.slice(-6).reverse().map((x) => `<div class="ratio"><span>${fmtDate(x.ts)}</span><span class="muted small">${x.it.sets.map(setLabel(ex)).join(' · ')}</span></div>${x.it.note ? `<p class="notep">${esc(x.it.note)}</p>` : ''}`).join('') + '</div>';
  } else h += '<div class="card muted center">Cuando lo entrenes vas a ver acá tu evolución.</div>';
  return h + '</main>';
}
const setLabel = (ex) => (s) => (ex.t === 'tiempo' ? `${num(s.secs)} s` : num(s.kg) ? `${fmtNum(num(s.kg))}×${num(s.reps)}` : `${num(s.reps)} reps`);

// ---------- Entrenamiento ----------
function newItem(exId, target) {
  const t = { ...target };
  return { exId, target: t, sets: Array.from({ length: Math.max(1, +t.sets || 3) }, () => ({ kg: '', reps: '', secs: '', done: false })), note: '', skipped: false };
}
function startWorkout(r) {
  if (S.active && !confirm('Ya tenés un entrenamiento en curso. ¿Lo descartás y empezás este?')) { location.hash = '#/entrenar'; return; }
  S.active = { id: uid(), rid: r.id, name: r.n, goal: r.goal, start: Date.now(), cur: 0, items: r.ex.map((t) => newItem(t.id, t)) };
  save(S, true);
  unlockAudio();
  location.hash = '#/entrenar';
}

function viewWorkout() {
  const A = S.active;
  if (!A) return top('Entrenar', { back: '#/' }) + '<main class="view"><div class="empty"><span class="big">💤</span>No hay un entrenamiento en curso.<br><a class="btn primary" href="#/rutinas">Elegir rutina</a></div></main>';
  const el = (Date.now() - A.start) / 1000;
  let h = top(esc(A.name), { back: '#/', acts: `<span class="clock" id="clock">${fmtClock(el)}</span><button class="ibtn" data-a="w-menu" aria-label="Opciones">${ic('more')}</button>` }) + '<main class="view has-bar">';
  const done = A.items.reduce((a, it) => a + it.sets.filter((s) => s.done).length, 0), all = A.items.reduce((a, it) => a + (it.skipped ? 0 : it.sets.length), 0);
  h += `<div class="bar-xp" style="margin:0 2px 4px"><i style="width:${all ? (done / all) * 100 : 0}%"></i></div><p class="muted small" style="margin:0 2px 12px">${done} de ${all} series · ${fmtVol(sessVol({ items: A.items.map((it) => ({ sets: it.sets.filter((s) => s.done) })) }))} levantados</p>`;
  const P = currentPassage();
  h += `<div class="card read-card"><span class="ico">📖</span><div class="grow"><span class="eyebrow">Para tus descansos</span><b>${esc(P.t)}</b><small class="muted">${esc(P.r)}${readIds().has(P.id) ? ' · ✓ leído' : ''}</small></div></div><div class="row2" style="margin:8px 0 14px"><button class="btn" data-a="read-other">Otro pasaje</button><button class="btn primary" data-a="read-open">📖 Leer</button></div>`;
  if (!A.items.length) h += '<div class="empty"><span class="big">➕</span>Agregá el primer ejercicio.</div>';
  h += A.items.map((it, i) => workoutCard(it, i, i === A.cur)).join('');
  h += `<button class="btn block" data-a="pick-open" data-t="workout">${ic('plus')} Agregar ejercicio</button>`;
  h += '</main>';
  h += `<div class="bar"><button class="btn" data-a="rest-pick">${ic('timer')} Descanso</button><button class="btn primary" data-a="w-finish">${ic('check')} Terminar</button></div>`;
  return h;
}

function workoutCard(it, i, open) {
  const ex = exById(it.exId), t = it.target;
  const doneN = it.sets.filter((s) => s.done).length;
  const allDone = doneN === it.sets.length && it.sets.length > 0;
  const dots = it.sets.map((s) => `<i class="${s.done ? 'on' : ''}"></i>`).join('');
  let h = `<section class="wk ${open ? 'cur' : ''} ${allDone ? 'done-all' : ''} ${it.skipped ? 'skip' : ''}" id="wk${i}">`;
  h += `<button class="wk-h" data-a="w-open" data-i="${i}"><span class="thumb">${figStatic(ex.a, 1)}</span><span class="meta"><b>${esc(ex.n)}</b><small>${it.skipped ? 'No se pudo hacer' : targetText({ ...t, sets: it.sets.length }, ex) + (t.rest ? ' · ' + fmtSecs(t.rest) + ' desc.' : '')}</small><span class="prog-dots">${dots}</span></span>${allDone ? '<span class="tag">✓</span>' : ''}</button>`;
  if (!open) return h + '</section>';
  const sug = suggestion(it.exId, t);
  const last = lastItem(it.exId);
  h += '<div class="wk-b">';
  h += `<div class="wk-fig">${figAnimated(ex.a)}</div>`;
  if (it.skipped) h += `<div class="skipbox">Marcado como no realizado. ${it.note ? '' : 'Contá por qué en el comentario.'}</div>`;
  if (last) h += `<p class="last">Última vez (${fmtDate(last.ts)}): <b>${last.it.sets.map(setLabel(ex)).join(' · ')}</b>${sug ? `<br><span class="hint-pill">💡 ${esc(sug.text)}</span>` : ''}</p>`;
  else if (ex.tip) h += `<p class="last">💡 ${esc(ex.tip)}</p>`;
  const isT = ex.t === 'tiempo', isB = ex.t === 'corporal';
  h += `<div class="sets"><div class="set hd"><span>#</span><span>${isT ? 'Seg.' : isB ? '+ kg' : 'kg'}</span><span>${isT ? 'Timer' : 'Reps'}</span><span>✓</span></div>`;
  it.sets.forEach((s, j) => {
    const prev = last && last.it.sets[j];
    const before = j > 0 ? it.sets[j - 1] : null;
    const phKg = before && before.kg !== '' && num(before.kg) ? fmtNum(num(before.kg)) : sug && sug.kg != null ? fmtNum(sug.kg) : prev && num(prev.kg) ? fmtNum(num(prev.kg)) : isB ? '0' : '';
    const phReps = prev && num(prev.reps) ? num(prev.reps) : lowReps(t.reps);
    const phSecs = t.secs || (prev && num(prev.secs)) || 30;
    h += `<div class="set ${s.done ? 'done' : ''}"><span class="n">${j + 1}</span>`;
    if (isT) {
      h += `<input inputmode="numeric" data-in="set" data-i="${i}" data-s="${j}" data-f="secs" value="${esc(s.secs)}" placeholder="${phSecs}">`;
      h += `<button class="play" data-a="set-timer" data-i="${i}" data-s="${j}">${ic('play')} ${fmtClock(num(s.secs) || phSecs)}</button>`;
    } else {
      h += `<input inputmode="decimal" data-in="set" data-i="${i}" data-s="${j}" data-f="kg" value="${esc(s.kg)}" placeholder="${phKg}">`;
      h += `<input inputmode="numeric" data-in="set" data-i="${i}" data-s="${j}" data-f="reps" value="${esc(s.reps)}" placeholder="${phReps}">`;
    }
    h += `<button class="ok" data-a="set-ok" data-i="${i}" data-s="${j}" aria-label="Serie hecha">${ic('check')}</button></div>`;
  });
  h += '</div>';
  h += `<div class="wk-tools"><button class="btn sm" data-a="set-add" data-i="${i}">${ic('plus')} Serie</button><button class="btn sm" data-a="set-del" data-i="${i}" ${it.sets.length < 2 ? 'disabled' : ''}>${ic('minus')} Serie</button><button class="btn sm" data-a="w-skip" data-i="${i}">${it.skipped ? 'Lo hice' : 'No pude'}</button><button class="btn sm" data-a="w-exmenu" data-i="${i}" aria-label="Más">${ic('more')}</button></div>`;
  h += `<label class="wk-note">¿Cómo te fue?<textarea data-in="note" data-i="${i}" rows="2" placeholder="Ej.: la última serie me costó, subir peso la próxima, molestia en el hombro…">${esc(it.note)}</textarea></label>`;
  return h + '</div></section>';
}

// ---------- Temporizador ----------
let T = null; // { end, total, label, kind, i, s }
function startTimer(secs, label, kind = 'rest', meta = {}) {
  secs = Math.max(1, Math.round(secs));
  T = { end: Date.now() + secs * 1000, total: secs, label, kind, ...meta };
  unlockAudio();
  drawTimer();
}
function drawTimer(ended) {
  let box = document.getElementById('timerbox');
  if (!T && !ended) { if (box) box.remove(); return; }
  if (!box) { box = document.createElement('div'); box.id = 'timerbox'; document.body.appendChild(box); }
  if (ended) {
    box.innerHTML = `<div class="timer end"><div class="tinfo"><small>${esc(ended)}</small><b>¡Vamos! 💪</b></div><div class="tbtns"><button class="btn primary" data-a="t-close">OK</button></div></div>`;
    clearTimeout(drawTimer.to); drawTimer.to = setTimeout(() => { if (!T) { const b = document.getElementById('timerbox'); if (b) b.remove(); } }, 4000);
    return;
  }
  const left = (T.end - Date.now()) / 1000, r = 26, c = 2 * Math.PI * r;
  box.innerHTML = `<div class="timer"><div class="trow"><div class="ring"><svg viewBox="0 0 62 62"><circle cx="31" cy="31" r="${r}" stroke="var(--surface-2)"/><circle id="tring" cx="31" cy="31" r="${r}" stroke="var(--accent)" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - left / T.total)}"/></svg><b>${T.kind === 'set' ? '⏱' : '😮‍💨'}</b></div><div class="tinfo"><small>${esc(T.label)}</small><b id="tleft">${fmtClock(left)}</b>${T.sub ? `<span class="tnext">${esc(T.sub)}</span>` : ''}</div></div><div class="tbtns">${T.kind === 'rest' ? '<button class="btn primary" data-a="read-open">📖 Leer</button>' : '<span></span>'}<button class="btn" data-a="t-add" data-v="-15">−15</button><button class="btn" data-a="t-add" data-v="15">+15</button><button class="btn" data-a="t-skip" aria-label="Saltar">${ic('skip')}</button></div></div>`;
}
function tick() {
  const ck = document.getElementById('clock');
  if (ck && S.active) ck.textContent = fmtClock((Date.now() - S.active.start) / 1000);
  const rc = document.getElementById('rchip');
  if (rc) rc.textContent = T ? `⏱ ${T.kind === 'rest' ? 'Descanso' : 'Serie'} ${fmtClock((T.end - Date.now()) / 1000)}` : ui.restEnded && Date.now() - ui.restEnded < 90000 ? '✓ Terminó el descanso' : '';
  if (!T) return;
  const left = (T.end - Date.now()) / 1000;
  if (left <= 0) return timerDone();
  const tl = document.getElementById('tleft'), tr = document.getElementById('tring');
  if (!tl) return drawTimer();
  tl.textContent = fmtClock(left);
  if (tr) tr.setAttribute('stroke-dashoffset', (2 * Math.PI * 26 * (1 - left / T.total)).toFixed(1));
}
function timerDone(skipped) {
  const t = T; T = null;
  if (!skipped) { alarm(); if (t.kind === 'rest') ui.restEnded = Date.now(); }
  if (t.kind === 'set' && S.active) {
    const it = S.active.items[t.i];
    if (it && it.sets[t.s]) { const st = it.sets[t.s]; st.secs = skipped ? Math.round(t.total - Math.max(0, (t.end - Date.now()) / 1000)) : t.total; markDone(t.i, t.s); return; }
  }
  drawTimer(skipped ? null : 'Terminó el descanso');
  if (skipped) drawTimer();
}

// Sonido y vibración
let actx = null;
function unlockAudio() {
  if (!S.profile.sound) return;
  try { if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); } catch (e) {}
}
function beep(freq, at, dur = 0.16) {
  const o = actx.createOscillator(), g = actx.createGain();
  o.frequency.value = freq; o.type = 'sine';
  g.gain.setValueAtTime(0.0001, actx.currentTime + at);
  g.gain.exponentialRampToValueAtTime(0.35, actx.currentTime + at + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + at + dur);
  o.connect(g).connect(actx.destination); o.start(actx.currentTime + at); o.stop(actx.currentTime + at + dur + 0.05);
}
function alarm() {
  if (S.profile.vibrate && navigator.vibrate) navigator.vibrate([250, 120, 250, 120, 400]);
  if (S.profile.sound && actx) { try { beep(880, 0); beep(880, 0.25); beep(1320, 0.5, 0.35); } catch (e) {} }
}

// Pantalla encendida durante el entrenamiento
let wl = null;
async function wakeLock(on) {
  try {
    if (on && !wl && 'wakeLock' in navigator && document.visibilityState === 'visible') { wl = await navigator.wakeLock.request('screen'); wl.addEventListener('release', () => { wl = null; }); }
    if (!on && wl) { await wl.release(); wl = null; }
  } catch (e) { wl = null; }
}

function markDone(i, s) {
  const A = S.active, it = A.items[i], st = it.sets[s], ex = exById(it.exId);
  const row = document.querySelectorAll(`#wk${i} .set:not(.hd)`)[s];
  if (row) row.querySelectorAll('input').forEach((inp) => { const f = inp.dataset.f; if ((st[f] === '' || st[f] == null) && inp.value === '' && inp.placeholder) st[f] = inp.placeholder.replace(/\./g, '').replace(',', '.'); });
  if (ex.t === 'tiempo' && st.secs === '') st.secs = it.target.secs || 30;
  if (ex.t !== 'tiempo' && st.reps === '') st.reps = lowReps(it.target.reps);
  st.done = true; st.t = Date.now();
  if (S.profile.vibrate && navigator.vibrate) navigator.vibrate(40);
  const allDone = it.sets.every((x) => x.done);
  const lastAll = A.items.every((x) => x.skipped || x.sets.every((y) => y.done));
  if (allDone) { const nx = A.items.findIndex((x, k) => k > i && !x.skipped && !x.sets.every((y) => y.done)); if (nx >= 0) A.cur = nx; }
  save(S);
  render(true);
  if (allDone && A.cur !== i) setTimeout(() => { const e = document.getElementById('wk' + A.cur); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60);
  if (!lastAll) {
    const rest = +it.target.rest || S.profile.rest || 90;
    const nextEx = allDone ? A.items[A.cur] : it;
    startTimer(rest, 'Descanso', 'rest', { sub: 'Sigue: ' + exById(nextEx.exId).n });
  } else toast('¡Completaste todo! Tocá Terminar 🎉');
}

// ---------- Terminar ----------
function finishSheet() {
  const A = S.active;
  const done = A.items.reduce((a, it) => a + it.sets.filter((s) => s.done).length, 0);
  if (!done) { openSheet('Terminar', '<p class="muted">Todavía no marcaste ninguna serie como hecha.</p><button class="btn block danger" data-a="w-discard-yes">Descartar entrenamiento</button><button class="btn block" data-a="sheet-close">Seguir entrenando</button>'); return; }
  ui.mood = ui.mood || 0;
  const moods = ['😫', '😕', '😐', '🙂', '🤩'];
  openSheet('Terminar entrenamiento', `<p class="muted m0">¿Cómo te sentiste hoy?</p><div class="moods">${moods.map((m, k) => `<button class="${ui.mood === k + 1 ? 'on' : ''}" data-a="mood" data-v="${k + 1}">${m}</button>`).join('')}</div><label>Comentario general<textarea data-in="fin-note" rows="3" placeholder="Energía, sueño, qué mejorar la próxima…">${esc(ui.finNote)}</textarea></label><button class="btn primary block lg" data-a="w-save">${ic('check')} Guardar entrenamiento</button><button class="btn block" data-a="sheet-close">Seguir entrenando</button>`);
}

function saveWorkout() {
  const A = S.active, now = Date.now();
  const lvBefore = levelInfo();
  const st0 = streakInfo();
  const items = A.items.filter((it) => it.sets.some((s) => s.done) || it.skipped || it.note).map((it) => ({
    exId: it.exId, target: it.target, note: (it.note || '').trim(), skipped: !!it.skipped,
    sets: it.sets.filter((s) => s.done).map((s) => ({ kg: num(s.kg), reps: num(s.reps), secs: num(s.secs), t: s.t })),
  }));
  const sess = { id: A.id, rid: A.rid || null, name: A.name, goal: A.goal || null, start: A.start, end: now, mood: ui.mood || null, note: ui.finNote.trim(), items, pid: A.pid || null };
  if (A.pid) S.bibleNext = (PASSAGES.findIndex((p) => p.id === A.pid) + 1) % PASSAGES.length;
  // Récords
  const prs = [];
  for (const it of items) { if (!it.sets.length) continue; const prev = bestBefore(it.exId, A.start); const cur = itemBest(it); if (prev > 0 && cur > prev + 0.01) prs.push(it.exId); }
  sess.prs = prs;
  sess.vol = sessVol(sess);
  const sets = sessSets(sess);
  sess.allDone = A.items.length > 0 && A.items.every((it) => !it.skipped && it.sets.every((s) => s.done));
  // XP
  let xp = sets * 10 + Math.floor(sess.vol / 100) + (sess.allDone ? 30 : 0) + prs.length * 25 + items.filter((x) => x.note).length * 5;
  const mult = 1 + Math.min(0.5, st0.weeks * 0.05);
  xp = Math.round(xp * mult);
  S.sessions.push(sess);
  const st1 = streakInfo();
  let weekBonus = 0;
  if (st0.thisWeek < st1.goal && st1.thisWeek >= st1.goal) weekBonus = 100;
  sess.xp = xp + weekBonus;
  const r = S.routines.find((x) => x.id === A.rid);
  if (r) r.last = now;
  S.active = null;
  T = null; drawTimer();
  const newAch = checkAchievements(sess);
  const lvAfter = levelInfo();
  ui.result = { sid: sess.id, xp: sess.xp + newAch.length * 50, mult, weekBonus, lvBefore, lvAfter, newAch, prs };
  ui.mood = 0; ui.finNote = '';
  save(S, true);
  closeSheet();
  location.hash = '#/resumen/' + sess.id;
}

function checkAchievements(sess) {
  const got = [];
  const give = (id, cond) => { if (cond && !S.ach[id]) { S.ach[id] = Date.now(); S.bonusXp = (S.bonusXp || 0) + 50; got.push(id); } };
  const n = S.sessions.length, st = streakInfo(), vol = totalVol(), prs = totalPrs();
  give('primer', n >= 1); give('e10', n >= 10); give('e25', n >= 25); give('e50', n >= 50); give('e100', n >= 100);
  give('semana', st.thisWeek >= st.goal);
  give('racha4', st.weeks >= 4); give('racha12', st.weeks >= 12); give('racha26', st.weeks >= 26);
  give('pr1', prs >= 1); give('pr10', prs >= 10);
  give('vol10', vol >= 10000); give('vol100', vol >= 100000);
  if (sess) {
    const hr = new Date(sess.start).getHours();
    give('completo', sess.allDone); give('madrugador', hr < 8); give('nocturno', hr >= 22);
    give('largo', sess.end - sess.start > 75 * 60000);
  }
  const groups = new Set(); let notes = 0;
  for (const s of S.sessions) for (const it of s.items) { if (it.sets.length) groups.add(exById(it.exId).g); if (it.note) notes++; }
  give('variado', groups.size >= 6); give('diario', notes >= 10);
  give('creador', S.routines.some((r) => r.custom));
  const nr = (S.reflections || []).length;
  give('lector', nr >= 1); give('lector10', nr >= 10); give('lector30', nr >= 30);
  for (let k = 0; k < 3; k++) { const L = levelInfo().L; give('nivel5', L >= 5); give('nivel10', L >= 10); give('nivel20', L >= 20); }
  return got;
}

function viewSummary(sid) {
  const s = S.sessions.find((x) => x.id === sid);
  if (!s) return notFound();
  const R = ui.result && ui.result.sid === sid ? ui.result : null;
  let h = top('¡Buen trabajo!', { back: '#/' }) + '<main class="view">';
  h += `<div class="celebrate"><span class="big">${s.prs.length ? '🏆' : s.allDone ? '🎉' : '💪'}</span><h2>${s.allDone ? 'Rutina completa' : 'Entrenamiento guardado'}</h2><p class="muted m0">${esc(s.name)} · ${fmtDate(s.start)}</p>`;
  if (R) h += `<div class="xp-gain" id="xpg" data-to="${R.xp}">+0 XP</div>${R.mult > 1 ? `<small class="muted">Incluye bonus de racha ×${fmtNum(R.mult, 2)}</small>` : ''}`;
  h += '</div>';
  if (R && R.lvAfter.L > R.lvBefore.L) {
    const un = ACCENTS.filter((a) => a.lvl > R.lvBefore.L && a.lvl <= R.lvAfter.L);
    h += `<div class="levelup">⬆️ ¡Subiste al nivel ${R.lvAfter.L}! <small>Ahora sos ${R.lvAfter.title}${un.length ? ` · Desbloqueaste el color ${un.map((a) => a.n).join(', ')}` : ''}</small></div>`;
  }
  if (R) h += `<div class="card lvl" style="margin:10px 0">${badge(R.lvAfter)}<div class="lvl-info"><span class="eyebrow">Nivel ${R.lvAfter.L} · ${R.lvAfter.title}</span><div class="bar-xp"><i style="width:${R.lvAfter.pct}%"></i></div><small class="muted">${R.lvAfter.cur} / ${R.lvAfter.need} XP</small></div></div>`;
  const kcal = S.profile.weight ? Math.round(5 * num(S.profile.weight) * ((s.end - s.start) / 3600e3)) : 0;
  h += `<div class="stats"><div class="stat"><b>${fmtDur(s.end - s.start)}</b><small>duración</small></div><div class="stat"><b>${sessSets(s)}</b><small>series</small></div><div class="stat"><b>${fmtVol(s.vol)}</b><small>volumen</small></div></div>`;
  if (kcal) h += `<p class="muted small center">≈ ${kcal} kcal estimadas según tu peso</p>`;
  if (s.prs.length) h += `<h2 class="h2">🥇 Récords personales</h2><div class="list">${s.prs.map((id) => exRow(exById(id), '<span class="tag">PR</span>', '#/ej/' + id)).join('')}</div>`;
  if (R && R.newAch.length) h += `<h2 class="h2">🏅 Logros nuevos</h2><div class="list">${R.newAch.map((id) => { const a = ACHIEVEMENTS.find((x) => x.id === id); return `<div class="row ach-new"><span class="ico">${a.e}</span><span class="meta"><b>${a.n}</b><small>${a.d} · +50 XP</small></span></div>`; }).join('')}</div>`;
  if (R && R.weekBonus) h += '<p class="warn" style="margin-top:12px">📅 ¡Cumpliste tu objetivo semanal! +100 XP</p>';
  h += `<a class="btn block" href="#/sesion/${s.id}">Ver detalle</a><a class="btn primary block lg" href="#/">Listo</a>`;
  return h + '</main>';
}

// ---------- Progreso ----------
function viewProgress() {
  let h = top('Progreso', { brand: true, acts: `<a class="ibtn" href="#/logros" aria-label="Logros">${ic('trophy')}</a>` }) + '<main class="view has-tabs">';
  const ss = sorted();
  const hours = ss.reduce((a, s) => a + (s.end - s.start), 0) / 3600e3;
  h += `<div class="stats"><div class="stat"><b>${ss.length}</b><small>entrenamientos</small></div><div class="stat"><b>${fmtNum(hours, 0)} h</b><small>entrenando</small></div><div class="stat"><b>${totalPrs()}</b><small>récords</small></div></div>`;
  h += `<h2 class="h2">${ic('cal')} Constancia (últimas 16 semanas)</h2><div class="card">${heatmap()}</div>`;
  h += `<h2 class="h2">${ic('chart')} Volumen semanal</h2><div class="card">${weeklyBars()}</div>`;
  // ejercicio
  const done = [...new Set(ss.flatMap((s) => s.items.filter((it) => it.sets.length).map((it) => it.exId)))];
  h += `<h2 class="h2">${ic('dumbbell')} Progreso por ejercicio</h2>`;
  if (done.length) {
    if (!done.includes(ui.progEx)) ui.progEx = done[0];
    const ex = exById(ui.progEx), hist = history(ui.progEx);
    const unit = ex.t === 'tiempo' ? 's' : ex.t === 'corporal' && !hist.some((x) => x.maxKg) ? 'reps' : 'kg';
    h += `<div class="card"><select class="sel-ex" data-in="progex">${done.map((id) => `<option value="${id}" ${id === ui.progEx ? 'selected' : ''}>${esc(exById(id).n)}</option>`).join('')}</select>${hist.length > 1 ? lineChart(hist.map((x) => ({ x: x.ts, y: x.v })), unit) : '<p class="muted small m0">Necesitás al menos 2 sesiones para ver la curva.</p>'}<p class="muted small m0" style="margin-top:6px">${unit === 'kg' ? '1RM estimado (fórmula de Epley) por sesión.' : 'Mejor marca por sesión.'}</p></div>`;
  } else h += '<div class="card muted center">Entrená y vas a ver tus curvas de progreso acá.</div>';
  // peso corporal
  h += `<h2 class="h2">⚖️ Peso corporal</h2><div class="card"><div style="display:flex;gap:8px"><input type="number" inputmode="decimal" step="0.1" placeholder="Tu peso hoy (kg)" data-in="bw" id="bwin"><button class="btn primary" data-a="bw-add">Anotar</button></div>`;
  if (S.weights.length > 1) h += `<div style="margin-top:10px">${lineChart(S.weights.map((w) => ({ x: new Date(w.d + 'T12:00').getTime(), y: w.kg })), 'kg')}</div>`;
  else if (S.weights.length === 1) h += `<p class="muted small" style="margin:8px 0 0">Registro: ${fmtNum(S.weights[0].kg)} kg (${S.weights[0].d}).</p>`;
  h += '</div>';
  // fuerza relativa
  const bw = num(S.profile.weight);
  const big = ['press_banca', 'sentadilla', 'peso_muerto', 'press_militar', 'remo_barra', 'hip_thrust'].filter((id) => bestBefore(id) > 0);
  if (bw && big.length) h += `<h2 class="h2">💪 Fuerza relativa a tu peso</h2><div class="card">${big.map((id) => `<div class="ratio"><span>${exById(id).n}</span><b>${fmtNum(bestBefore(id) / bw, 2)}× tu peso</b></div>`).join('')}</div>`;
  h += `<a class="row" href="#/reflexiones" style="margin-top:14px"><span class="ico">📖</span><span class="meta"><b>Mis reflexiones</b><small>${(S.reflections || []).length} guardadas · ${readIds().size} de ${PASSAGES.length} pasajes leídos</small></span><span class="go">${ic('right')}</span></a>`;
  // historial
  h += `<h2 class="h2">🕒 Historial</h2>`;
  h += ss.length ? '<div class="list">' + ss.slice().reverse().slice(0, 60).map((s) => `<a class="row" href="#/sesion/${s.id}"><span class="ico">${['', '😫', '😕', '😐', '🙂', '🤩'][s.mood || 0] || '🏋️'}</span><span class="meta"><b>${esc(s.name)}</b><small>${fmtDate(s.start)} · ${fmtDur(s.end - s.start)} · ${sessSets(s)} series · ${fmtVol(s.vol ?? sessVol(s))}</small></span>${s.prs && s.prs.length ? '<span class="tag">PR</span>' : ''}</a>`).join('') + '</div>' : '<div class="empty">Todavía no hay entrenamientos.</div>';
  return h + '</main>' + tabs('progreso');
}

function heatmap() {
  const m = new Map();
  for (const s of S.sessions) { const k = dk(s.start); m.set(k, (m.get(k) || 0) + 1); }
  const start = weekStart(Date.now()) - 15 * 7 * DAY, today = Date.now();
  let cells = '';
  for (let w = 0; w < 16; w++) for (let d = 0; d < 7; d++) {
    const ts = start + (w * 7 + d) * DAY + 3 * 3600e3, k = dk(ts), c = m.get(k) || 0;
    cells += `<i class="${ts > today ? 'fut' : c > 1 ? 'l2' : c ? 'l2' : ''}" title="${k}"></i>`;
  }
  const n = [...m.keys()].filter((k) => k >= dk(start)).length;
  return `<div class="heat">${cells}</div><p class="muted small m0" style="margin-top:8px">${n} días entrenados en 16 semanas · Lunes arriba</p>`;
}
function weeklyBars() {
  const now = weekStart(Date.now()), weeks = [];
  let w = now;
  for (let i = 0; i < 8; i++) { weeks.unshift(w); w = prevWeek(w); }
  const vals = weeks.map((ws) => S.sessions.filter((s) => weekStart(s.start) === ws).reduce((a, s) => a + (s.vol ?? sessVol(s)), 0));
  const mx = Math.max(1, ...vals), W = 320, H = 140, bw = W / 8;
  let svg = `<svg class="chart" viewBox="0 0 ${W} ${H + 22}">`;
  vals.forEach((v, i) => {
    const bh = Math.max(3, (v / mx) * (H - 22)), x = i * bw + 6, y = H - bh;
    svg += `<rect class="${i === 7 ? 'br' : v ? 'br' : 'bro'}" x="${x}" y="${y}" width="${bw - 12}" height="${bh}" rx="5" ${i === 7 ? '' : 'opacity=".55"'}/>`;
    if (v) svg += `<text class="v" x="${x + (bw - 12) / 2}" y="${y - 5}" text-anchor="middle">${fmtVol(v).replace(' ', '')}</text>`;
    const d = new Date(weeks[i]);
    svg += `<text x="${x + (bw - 12) / 2}" y="${H + 16}" text-anchor="middle">${i === 7 ? 'Esta' : d.getDate() + '/' + (d.getMonth() + 1)}</text>`;
  });
  return svg + '</svg>';
}
function lineChart(pts, unit) {
  pts = pts.filter((p) => isFinite(p.y));
  if (pts.length < 2) return '';
  const W = 320, H = 150, L = 34, R = 10, Tp = 14, B = 24;
  const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
  let x0 = Math.min(...xs), x1 = Math.max(...xs); if (x1 === x0) x1 = x0 + 1;
  let y0 = Math.min(...ys), y1 = Math.max(...ys); const padY = (y1 - y0) * 0.15 || Math.max(1, y1 * 0.1); y0 -= padY; y1 += padY;
  const X = (x) => L + ((x - x0) / (x1 - x0)) * (W - L - R), Y = (y) => Tp + (1 - (y - y0) / (y1 - y0)) * (H - Tp - B);
  let s = `<svg class="chart" viewBox="0 0 ${W} ${H}">`;
  for (let k = 0; k <= 3; k++) { const v = y0 + ((y1 - y0) * k) / 3, yy = Y(v); s += `<line class="gl" x1="${L}" x2="${W - R}" y1="${yy}" y2="${yy}"/><text x="${L - 4}" y="${yy + 4}" text-anchor="end">${fmtNum(v, 0)}</text>`; }
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${X(p.x).toFixed(1)} ${Y(p.y).toFixed(1)}`).join('');
  s += `<path class="ar" d="${d}L${X(pts[pts.length - 1].x).toFixed(1)} ${H - B}L${X(pts[0].x).toFixed(1)} ${H - B}Z"/><path class="ln" d="${d}"/>`;
  if (pts.length <= 30) pts.forEach((p) => { s += `<circle class="dt" cx="${X(p.x).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="3.5"/>`; });
  const f = (ts) => new Date(ts).toLocaleDateString('es-AR', { day: 'numeric', month: 'short' });
  s += `<text x="${L}" y="${H - 6}">${f(x0)}</text><text x="${W - R}" y="${H - 6}" text-anchor="end">${f(x1)}</text>`;
  const lp = pts[pts.length - 1];
  s += `<text class="v" x="${Math.min(W - R, X(lp.x))}" y="${Math.max(11, Y(lp.y) - 9)}" text-anchor="end">${fmtNum(lp.y)} ${unit}</text>`;
  return s + '</svg>';
}

function viewSession(sid) {
  const s = S.sessions.find((x) => x.id === sid);
  if (!s) return notFound();
  let h = top(esc(s.name), { back: '#/progreso', acts: `<button class="ibtn danger" data-a="sess-del" data-id="${s.id}" aria-label="Borrar">${ic('trash')}</button>` }) + '<main class="view">';
  h += `<div class="dhead"><span class="eyebrow">${new Date(s.start).toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span><h2>${esc(s.name)} ${s.mood ? ['', '😫', '😕', '😐', '🙂', '🤩'][s.mood] : ''}</h2></div>`;
  h += `<div class="stats"><div class="stat"><b>${fmtDur(s.end - s.start)}</b><small>duración</small></div><div class="stat"><b>${sessSets(s)}</b><small>series</small></div><div class="stat"><b>+${s.xp || 0}</b><small>XP</small></div></div>`;
  if (s.note) h += `<p class="notep">${esc(s.note)}</p>`;
  const rf = (S.reflections || []).filter((r) => r.sid === s.id);
  if (rf.length) h += rf.map((r) => `<a class="row" href="#/reflexion/${r.id}" style="margin-top:10px"><span class="ico">📖</span><span class="meta"><b>${esc(r.t)}</b><small>${esc(r.ref)} · reflexión</small></span><span class="go">${ic('right')}</span></a>`).join('');
  h += '<div class="list" style="margin-top:12px">' + s.items.map((it) => {
    const ex = exById(it.exId);
    return `<div class="card" style="padding:12px"><div class="ed-main"><span class="thumb">${figStatic(ex.a, 1)}</span><div class="meta"><b>${esc(ex.n)}</b><small class="muted">${it.skipped ? '❌ No se pudo hacer' : `${it.sets.length} series`}${s.prs && s.prs.includes(it.exId) ? ' · 🥇 Récord' : ''}</small></div></div>${it.sets.length ? `<table class="setlog">${it.sets.map((x, j) => `<tr><td>${j + 1}</td><td>${ex.t === 'tiempo' ? `${x.secs} s` : `${x.kg ? fmtNum(x.kg) + ' kg × ' : ''}${x.reps} reps`}</td></tr>`).join('')}</table>` : ''}${it.note ? `<p class="notep">${esc(it.note)}</p>` : ''}</div>`;
  }).join('') + '</div>';
  return h + '</main>';
}

// ---------- Logros ----------
function viewAchievements() {
  const lv = levelInfo(), st = streakInfo();
  let h = top('Nivel y logros', { back: '#/' }) + '<main class="view">';
  h += `<div class="card lvl">${badge(lv)}<div class="lvl-info"><span class="eyebrow">Nivel ${lv.L} · ${lv.xp} XP</span><h3>${lv.title}</h3><div class="bar-xp"><i style="width:${lv.pct}%"></i></div><small class="muted">Faltan ${lv.need - lv.cur} XP para el nivel ${lv.L + 1}</small></div></div>`;
  h += `<div class="card" style="margin-top:10px"><b>Cómo se gana XP</b><p class="muted small m0" style="margin-top:6px">10 por serie · 1 cada 100 kg levantados · 30 por completar la rutina · 25 por récord · 5 por comentario · 100 al cumplir tu objetivo semanal · 50 por logro. Tu racha de ${st.weeks} semanas te da ×${fmtNum(1 + Math.min(0.5, st.weeks * 0.05), 2)}.</p></div>`;
  h += `<h2 class="h2">🎨 Colores desbloqueables</h2><div class="swatches">${ACCENTS.map((a) => `<button class="sw ${S.profile.accent === a.id ? 'on' : ''} ${lv.L < a.lvl ? 'lock' : ''}" data-a="accent" data-v="${a.id}"><i style="background:${a.c}"></i>${lv.L < a.lvl ? '🔒 Nv ' + a.lvl : a.n}</button>`).join('')}</div>`;
  const n = Object.keys(S.ach).length;
  h += `<h2 class="h2">🏅 Logros (${n}/${ACHIEVEMENTS.length})</h2><div class="ach-grid">${ACHIEVEMENTS.map((a) => `<div class="ach ${S.ach[a.id] ? '' : 'lock'}"><span class="e">${a.e}</span><b>${a.n}</b><small>${a.d}</small>${S.ach[a.id] ? `<small>✓ ${new Date(S.ach[a.id]).toLocaleDateString('es-AR')}</small>` : ''}</div>`).join('')}</div>`;
  h += `<h2 class="h2">📈 Niveles</h2><div class="card">${TITLES.map(([l, t]) => `<div class="ratio"><span>${lv.L >= l ? '✅' : '⬜'} Nivel ${l}</span><b>${t}</b></div>`).join('')}</div>`;
  return h + '</main>';
}

// ---------- Perfil ----------
function viewProfile() {
  const p = S.profile;
  let h = top('Perfil', { brand: true }) + '<main class="view has-tabs"><div class="form">';
  h += `<label>Nombre<input data-in="pf" data-f="name" value="${esc(p.name)}" placeholder="¿Cómo te llamás?" maxlength="30"></label>`;
  h += `<div class="row2"><label>Peso (kg)<input type="number" inputmode="decimal" step="0.1" data-in="pf" data-f="weight" value="${esc(p.weight)}" placeholder="75"></label><label>Altura (cm)<input type="number" inputmode="numeric" data-in="pf" data-f="height" value="${esc(p.height)}" placeholder="175"></label></div>`;
  h += '</div>';
  h += `<div id="bodyref">${bodyRef()}</div>`;
  h += `<h2 class="h2">🎯 Objetivo</h2>${goalChips(p.goal, 'pgoal')}<p class="muted small" style="margin:-4px 2px 0">${GOALS[p.goal].d}: ${GOALS[p.goal].sets} series de ${GOALS[p.goal].reps}, ${GOALS[p.goal].rest} s de descanso.</p>`;
  h += `<h2 class="h2">⚙️ Entrenamiento</h2><div class="card" style="padding:4px 14px">`;
  h += `<div class="ctl"><span>Días por semana<small>Tu objetivo para mantener la racha</small></span><div class="stepper"><button class="btn" data-a="weekly" data-v="-1">−</button><b>${p.weekly}</b><button class="btn" data-a="weekly" data-v="1">+</button></div></div>`;
  h += `<div class="ctl"><span>Descanso por defecto<small>Para ejercicios sin descanso propio</small></span><div class="stepper"><button class="btn" data-a="prest" data-v="-15">−</button><b>${p.rest}s</b><button class="btn" data-a="prest" data-v="15">+</button></div></div>`;
  h += `<label class="check">Sonido al terminar el descanso<input type="checkbox" data-in="pchk" data-f="sound" ${p.sound ? 'checked' : ''}></label>`;
  h += `<label class="check">Vibración<input type="checkbox" data-in="pchk" data-f="vibrate" ${p.vibrate ? 'checked' : ''}></label>`;
  h += `<label class="check" style="border:0">Frase al abrir la app<input type="checkbox" data-in="pchk" data-f="quotes" ${p.quotes ? 'checked' : ''}></label></div>`;
  h += `<h2 class="h2">📖 Lectura en el descanso</h2><div class="card" style="padding:4px 14px"><div class="ctl"><span>Versión para YouVersion<small>El texto dentro de la app es Reina-Valera 1909</small></span><select data-in="bver" style="width:auto">${Object.keys(BIBLE_VERSIONS).map((v) => `<option ${p.bibleVer === v ? 'selected' : ''}>${v}</option>`).join('')}</select></div></div>`;
  h += `<h2 class="h2">🎨 Apariencia</h2><div class="seg" style="margin-bottom:10px">${[['dark', 'Oscuro'], ['light', 'Claro']].map(([k, n]) => `<button class="${p.theme === k ? 'on' : ''}" data-a="theme" data-v="${k}">${n}</button>`).join('')}</div>`;
  const L = levelInfo().L;
  h += `<div class="swatches">${ACCENTS.map((a) => `<button class="sw ${p.accent === a.id ? 'on' : ''} ${L < a.lvl ? 'lock' : ''}" data-a="accent" data-v="${a.id}"><i style="background:${a.c}"></i>${L < a.lvl ? '🔒 Nv ' + a.lvl : a.n}</button>`).join('')}</div>`;
  h += `<h2 class="h2">💾 Tus datos</h2><div class="card"><p class="m0 small muted">${ic('info')} Todo queda guardado solo en este teléfono, sin cuentas ni nube. Exportá una copia de vez en cuando para no perder nada.</p>`;
  h += `<button class="btn block" data-a="export-json">${ic('download')} Exportar copia de seguridad</button>`;
  h += `<button class="btn block" data-a="export-csv">${ic('download')} Exportar historial (CSV / Excel)</button>`;
  h += `<button class="btn block" data-a="export-refl">${ic('download')} Exportar reflexiones (texto)</button>`;
  h += `<label class="btn block" style="flex-direction:row;color:var(--text)">${ic('upload')} Importar copia<input type="file" accept=".json,application/json" data-in="import" hidden></label>`;
  h += `<button class="btn block danger" data-a="reset">${ic('trash')} Borrar todos los datos</button></div>`;
  h += `<p class="muted small center" style="margin-top:18px">Forja v${VERSION} · funciona sin conexión<br>${S.sessions.length} entrenamientos · ${S.routines.length} rutinas guardadas</p>`;
  return h + '</main>' + tabs('perfil');
}
function bodyRef() {
  const p = S.profile, w = num(p.weight), hcm = num(p.height);
  if (!w) return '';
  const bmi = hcm ? w / ((hcm / 100) ** 2) : 0;
  const prot = p.goal === 'salud' ? [1.2, 1.6] : [1.6, 2.2];
  return `<div class="card" style="margin-top:12px"><span class="eyebrow">Referencias según tu peso</span>${bmi ? `<div class="ratio"><span>Índice de masa corporal</span><b>${fmtNum(bmi)}</b></div>` : ''}<div class="ratio"><span>Proteína diaria orientativa</span><b>${Math.round(w * prot[0])}–${Math.round(w * prot[1])} g</b></div><div class="ratio"><span>Agua orientativa</span><b>${fmtNum(w * 0.035)} L</b></div><p class="muted small m0" style="margin-top:6px">Son valores generales de referencia, no reemplazan a un profesional.</p></div>`;
}

// ---------- Lectura y reflexión ----------
function viewReader() {
  const p = currentPassage(), sz = S.profile.readSize || 21;
  return `<div class="reader" style="--rs:${sz}px"><header class="rd-top"><button class="ibtn" data-a="read-close" aria-label="Cerrar">${ic('x')}</button><span class="rd-chip" id="rchip"></span><button class="ibtn rd-a" data-a="rsize" data-v="-2" aria-label="Letra más chica">A−</button><button class="ibtn rd-a" data-a="rsize" data-v="2" aria-label="Letra más grande">A+</button></header>
  <article class="rd-body"><span class="eyebrow">${esc(p.r)}</span><h1>${esc(p.t)}</h1><p>${passageText(p)}</p></article>
  <footer class="rd-foot"><button class="btn primary block lg" data-a="refl-new">✍️ Responder preguntas</button><div class="row2" style="margin-top:8px"><a class="btn" href="${yvUrl(p)}" target="_blank" rel="noopener">YouVersion ${esc(S.profile.bibleVer || 'RVC')}</a><button class="btn" data-a="read-other">Otro pasaje</button></div><p class="muted small center" style="margin:12px 0 0">Reina-Valera 1909 · dominio público</p></footer></div>`;
}
function viewReflectNew() {
  const p = currentPassage();
  if (!S.reflDraft || S.reflDraft.pid !== p.id) { S.reflDraft = { pid: p.id, a: REFLECT_QS.map(() => '') }; save(S); }
  const d = S.reflDraft;
  let h = top('Reflexión', { back: '#/leer', acts: '<span class="rd-chip" id="rchip" style="flex:none;padding-right:8px"></span>' }) + '<main class="view has-bar">';
  h += `<div class="dhead"><span class="eyebrow">📖 ${esc(p.r)}</span><h2>${esc(p.t)}</h2></div>`;
  h += `<details class="card rd-mini"><summary>Ver el texto</summary><p>${passageText(p)}</p></details>`;
  h += '<div class="form" style="margin-top:14px">' + REFLECT_QS.map((q, i) => `<label>${q}<textarea rows="3" data-in="refl" data-i="${i}" placeholder="Escribí con tus palabras…">${esc(d.a[i] || '')}</textarea></label>`).join('') + '</div>';
  h += '<p class="muted small" style="margin:12px 2px 0">Se guarda solo en este teléfono. Podés dejarla a medias y seguir después.</p></main>';
  return h + `<div class="bar"><button class="btn" data-a="refl-later">Después</button><button class="btn primary" data-a="refl-save">${ic('check')} Guardar</button></div>`;
}
function viewReflections() {
  const l = (S.reflections || []).slice().sort((a, b) => b.ts - a.ts);
  let h = top('Mis reflexiones', { back: '#/progreso' }) + '<main class="view">';
  h += `<div class="stats"><div class="stat"><b>${l.length}</b><small>reflexiones</small></div><div class="stat"><b>${readIds().size}/${PASSAGES.length}</b><small>pasajes</small></div><div class="stat"><b>${new Set(l.map((r) => dk(r.ts))).size}</b><small>días</small></div></div>`;
  h += `<button class="btn primary block" data-a="read-open">📖 Leer el pasaje de hoy</button>`;
  h += '<h2 class="h2">🕒 Guardadas</h2>';
  h += l.length ? '<div class="list">' + l.map((r) => `<a class="row" href="#/reflexion/${r.id}"><span class="ico">📖</span><span class="meta"><b>${esc(r.t)}</b><small>${fmtDate(r.ts)} · ${esc(r.ref)}</small></span><span class="go">${ic('right')}</span></a>`).join('') + '</div>' : '<div class="empty"><span class="big">🕊️</span>Leé un pasaje en tu próximo descanso y respondé las preguntas.</div>';
  h += `<h2 class="h2">📚 Todos los pasajes</h2><div class="list">${PASSAGES.map((p) => `<button class="row" data-a="read-pick" data-id="${p.id}"><span class="ico">${readIds().has(p.id) ? '✓' : p.nt ? '✝️' : '📜'}</span><span class="meta"><b>${esc(p.t)}</b><small>${esc(p.r)}</small></span></button>`).join('')}</div>`;
  return h + '</main>';
}
function viewReflection(id) {
  const r = (S.reflections || []).find((x) => x.id === id);
  if (!r) return notFound();
  const p = pById(r.pid);
  let h = top(esc(r.t), { back: '#/reflexiones', acts: `<button class="ibtn danger" data-a="refl-del" data-id="${r.id}" aria-label="Borrar">${ic('trash')}</button>` }) + '<main class="view">';
  h += `<div class="dhead"><span class="eyebrow">${new Date(r.ts).toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span><h2>${esc(r.t)}</h2><p class="muted">${esc(r.ref)}</p></div>`;
  h += (r.q || REFLECT_QS).map((q, i) => (r.a[i] ? `<div class="card" style="margin-bottom:10px"><b class="small acc">${esc(q)}</b><p class="m0" style="margin-top:6px;white-space:pre-wrap">${esc(r.a[i])}</p></div>` : '')).join('');
  h += `<details class="card rd-mini" style="margin-top:6px"><summary>Ver el pasaje</summary><p>${passageText(p)}</p></details>`;
  h += `<a class="btn block" href="${yvUrl(p)}" target="_blank" rel="noopener">Abrir en YouVersion (${esc(S.profile.bibleVer || 'RVC')})</a>`;
  return h + '</main>';
}
function exportRefl() {
  const l = (S.reflections || []).slice().sort((a, b) => a.ts - b.ts);
  const txt = l.map((r) => `${new Date(r.ts).toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}\n${r.t} — ${r.ref}\n\n` + (r.q || REFLECT_QS).map((q, i) => (r.a[i] ? `${q}\n${r.a[i]}\n` : '')).join('\n')).join('\n────────────\n\n');
  download(`forja-reflexiones-${dk(Date.now())}.txt`, txt || 'Sin reflexiones todavía.', 'text/plain');
}

// ---------- Hoja inferior ----------
function openSheet(title, body) {
  closeSheet(true);
  const w = document.createElement('div');
  w.className = 'sheet-wrap'; w.id = 'sheet';
  w.innerHTML = `<div class="sheet-bg" data-a="sheet-close"></div><div class="sheet" role="dialog" aria-label="${esc(title)}"><div class="grab"></div><div class="sheet-h"><h2>${title}</h2><button class="ibtn" data-a="sheet-close" aria-label="Cerrar">${ic('x')}</button></div><div id="sheet-body">${body}</div></div>`;
  document.body.appendChild(w);
  requestAnimationFrame(() => w.classList.add('open'));
}
function closeSheet(now) {
  const w = document.getElementById('sheet');
  if (!w) return;
  if (now) return w.remove();
  w.classList.remove('open');
  setTimeout(() => w.remove(), 220);
  ui.pick = null;
}
function toast(msg) {
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2600);
}

// Selector de ejercicios
function openPicker(target) {
  ui.pick = { target, q: '', g: '', sel: [] };
  openSheet('Agregar ejercicios', `${exSearch('pk')}<div class="picker-list" id="pklist">${pickList()}</div><div style="position:sticky;bottom:0;background:var(--surface);padding:10px 0 0"><button class="btn primary block" data-a="pick-done" id="pkdone">Agregar</button></div>`);
}
function pickList() {
  const l = filterEx(ui.pick.q, ui.pick.g);
  return l.map((e) => `<button class="pick ${ui.pick.sel.includes(e.id) ? 'sel' : ''}" data-a="pick" data-id="${e.id}"><span class="thumb">${figStatic(e.a, 1)}</span><span class="meta"><b>${esc(e.n)}</b><small>${GROUPS[e.g]} · ${EQUIP[e.eq] || ''}</small></span><span class="add">${ui.pick.sel.includes(e.id) ? ic('check') : ic('plus')}</span></button>`).join('') || '<div class="empty">Sin resultados.</div>';
}
function refreshPicker() {
  const l = document.getElementById('pklist'); if (l) l.innerHTML = pickList();
  const sh = document.getElementById('sheet-body');
  if (sh) sh.querySelectorAll('[data-a=pkg]').forEach((b) => b.classList.toggle('on', b.dataset.v === ui.pick.g));
  const d = document.getElementById('pkdone'); if (d) d.textContent = ui.pick.sel.length ? `Agregar ${ui.pick.sel.length}` : 'Agregar';
}

// ---------- Exportar / importar ----------
function download(name, text, type) {
  const blob = new Blob([text], { type });
  const file = typeof File === 'function' ? new File([blob], name, { type }) : null;
  if (file && navigator.canShare && navigator.canShare({ files: [file] }) && /Android|iPhone|iPad/i.test(navigator.userAgent)) {
    navigator.share({ files: [file], title: name }).catch(() => dl(blob, name));
    return;
  }
  dl(blob, name);
}
function dl(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}
function exportCsv() {
  const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = [['fecha', 'hora', 'rutina', 'ejercicio', 'grupo', 'serie', 'kg', 'reps', 'segundos', 'no_realizado', 'comentario_ejercicio', 'comentario_sesion', 'animo']];
  for (const s of sorted()) for (const it of s.items) {
    const ex = exById(it.exId), d = new Date(s.start), base = [dk(s.start), `${pad(d.getHours())}:${pad(d.getMinutes())}`, s.name, ex.n, GROUPS[ex.g]];
    if (!it.sets.length) rows.push([...base, '', '', '', '', it.skipped ? 'sí' : '', it.note, s.note, s.mood || '']);
    it.sets.forEach((x, j) => rows.push([...base, j + 1, String(x.kg || '').replace('.', ','), x.reps || '', x.secs || '', it.skipped ? 'sí' : '', j === 0 ? it.note : '', j === 0 ? s.note : '', s.mood || '']));
  }
  download(`forja-historial-${dk(Date.now())}.csv`, '﻿' + rows.map((r) => r.map(q).join(';')).join('\r\n'), 'text/csv');
}

// ---------- Acciones ----------
const actions = {
  'sheet-close': () => closeSheet(),
  rtab: (el) => { ui.rtab = el.dataset.v; render(); },
  goal: (el) => { ui.goal = el.dataset.v; render(true); },
  exg: (el) => { ui.exg = el.dataset.v; const l = document.getElementById('exlist'); if (l) { l.innerHTML = exList(); document.querySelectorAll('[data-a=exg]').forEach((b) => b.classList.toggle('on', b.dataset.v === ui.exg)); } },
  pkg: (el) => { ui.pick.g = el.dataset.v; refreshPicker(); },
  'start-rec': (el) => { const rec = RECOMMENDED.find((r) => r.id === el.dataset.id); startWorkout(recRoutine(rec, ui.goal || S.profile.goal)); },
  'start-routine': (el) => { const r = S.routines.find((x) => x.id === el.dataset.id); if (r) startWorkout(r); },
  'start-free': () => startWorkout({ id: null, n: 'Entrenamiento libre', goal: S.profile.goal, ex: [] }),
  'save-rec': (el) => {
    const rec = RECOMMENDED.find((r) => r.id === el.dataset.id), g = ui.goal || S.profile.goal;
    const r = { ...recRoutine(rec, g), id: uid(), n: `${rec.n} · ${GOALS[g].n}`, created: Date.now() };
    delete r.rec; S.routines.push(r); save(S); toast('Guardada en Mis rutinas'); location.hash = '#/rutina/' + r.id;
  },
  plan: (el) => {
    const pl = PLANS[+el.dataset.i], g = ui.goal || S.profile.goal;
    openSheet(pl.n, `<p class="muted m0">${pl.d}. Objetivo: ${GOALS[g].emoji} ${GOALS[g].n}.</p><div class="list" style="margin:12px 0">${pl.r.map((id, k) => { const r = RECOMMENDED.find((x) => x.id === id); return `<a class="row" href="#/rec/${id}" data-a="sheet-close"><span class="ico">${k + 1}</span><span class="meta"><b>Día ${k + 1}: ${r.n}</b><small>${r.ex.length} ejercicios</small></span></a>`; }).join('')}</div><button class="btn primary block" data-a="plan-save" data-i="${el.dataset.i}">${ic('copy')} Guardar todas en Mis rutinas</button>`);
  },
  'plan-save': (el) => {
    const pl = PLANS[+el.dataset.i], g = ui.goal || S.profile.goal;
    [...new Set(pl.r)].forEach((id) => { const rec = RECOMMENDED.find((x) => x.id === id); const r = { ...recRoutine(rec, g), id: uid(), n: `${rec.n} · ${GOALS[g].n}`, created: Date.now() }; delete r.rec; S.routines.push(r); });
    save(S); closeSheet(); ui.rtab = 'mias'; toast('Rutinas guardadas'); location.hash = '#/rutinas'; render();
  },
  'routine-menu': (el) => {
    const id = el.dataset.id;
    openSheet('Rutina', `<button class="menu-item" data-a="r-dup" data-id="${id}">${ic('copy')}<span><b>Duplicar</b><small>Hacé una variante sin tocar la original</small></span></button><button class="menu-item" data-a="r-del" data-id="${id}" style="color:var(--danger)">${ic('trash')}<span><b>Borrar rutina</b><small>Tu historial no se borra</small></span></button>`);
  },
  'r-dup': (el) => { const r = S.routines.find((x) => x.id === el.dataset.id); const c = { ...JSON.parse(JSON.stringify(r)), id: uid(), n: r.n + ' (copia)', created: Date.now(), last: null }; S.routines.push(c); save(S); closeSheet(); location.hash = '#/rutina/' + c.id; },
  'r-del': (el) => { if (!confirm('¿Borrar esta rutina?')) return; S.routines = S.routines.filter((x) => x.id !== el.dataset.id); save(S); closeSheet(); location.hash = '#/rutinas'; },
  // editor
  dgoal: (el) => {
    const d = ui.draft; d.goal = el.dataset.v;
    if (d.ex.length && confirm('¿Aplicar series, repeticiones y descanso de este objetivo a todos los ejercicios?')) d.ex = d.ex.map((t) => targetFor(t.id, d.goal));
    render(true);
  },
  dmv: (el) => { const i = +el.dataset.i, j = i + +el.dataset.d, a = ui.draft.ex; [a[i], a[j]] = [a[j], a[i]]; render(true); },
  ddel: (el) => { ui.draft.ex.splice(+el.dataset.i, 1); render(true); },
  'draft-cancel': () => { ui.draft = null; },
  'draft-save': () => {
    const d = ui.draft;
    if (!d.n.trim()) { toast('Poné un nombre a la rutina'); document.querySelector('[data-in=dn]').focus(); return; }
    if (!d.ex.length) { toast('Agregá al menos un ejercicio'); return; }
    const isNew = d._for === 'nueva'; delete d._for; d.n = d.n.trim(); d.custom = true;
    if (isNew) S.routines.push(d); else S.routines = S.routines.map((r) => (r.id === d.id ? d : r));
    checkAchievements(); save(S); ui.draft = null; toast('Rutina guardada'); location.hash = '#/rutina/' + d.id;
  },
  'pick-open': (el) => openPicker(el.dataset.t),
  pick: (el) => { const s = ui.pick.sel, id = el.dataset.id, k = s.indexOf(id); if (k >= 0) s.splice(k, 1); else s.push(id); refreshPicker(); },
  'pick-done': () => {
    const p = ui.pick; if (!p || !p.sel.length) return closeSheet();
    if (p.target === 'editor') ui.draft.ex.push(...p.sel.map((id) => targetFor(id, ui.draft.goal)));
    else if (S.active) { const n0 = S.active.items.length; S.active.items.push(...p.sel.map((id) => newItem(id, targetFor(id, S.active.goal || S.profile.goal)))); S.active.cur = n0; save(S); }
    closeSheet(); render(true);
    if (p.target === 'workout') setTimeout(() => { const e = document.getElementById('wk' + S.active.cur); if (e) e.scrollIntoView({ behavior: 'smooth' }); }, 60);
  },
  // generador
  'gen-g': (el) => { const g = ui.gen.groups, v = el.dataset.v, k = g.indexOf(v); if (k >= 0) g.splice(k, 1); else g.push(v); ui.gen.result = null; render(true); },
  'gen-goal': (el) => { ui.gen.goal = el.dataset.v; if (ui.gen.result) ui.gen.result.ex = ui.gen.result.ex.map((t) => targetFor(t.id, ui.gen.goal)), (ui.gen.result.goal = ui.gen.goal); render(true); },
  'gen-min': (el) => { ui.gen.min = +el.dataset.v; ui.gen.result = null; render(true); },
  'gen-eq': (el) => { ui.gen.equip = el.dataset.v; ui.gen.result = null; render(true); },
  'gen-run': () => { generate(); render(true); setTimeout(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }), 50); },
  'gen-save': () => { const r = ui.gen.result; S.routines.push(r); checkAchievements(); save(S); ui.gen = null; toast('Rutina guardada'); location.hash = '#/rutina/' + r.id; },
  'gen-start': () => { const r = ui.gen.result; S.routines.push(r); checkAchievements(); save(S); ui.gen = null; startWorkout(r); },
  // ejercicios propios
  'new-ex': () => {
    openSheet('Nuevo ejercicio', `<div class="form"><label>Nombre<input id="nx-n" maxlength="40" placeholder="Ej.: Remo en máquina"></label><label>Grupo muscular<select id="nx-g">${Object.entries(GROUPS).map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select></label><label>Equipamiento<select id="nx-eq">${Object.entries(EQUIP).map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select></label><label>Se registra por<select id="nx-t"><option value="peso">Peso y repeticiones</option><option value="corporal">Repeticiones (peso corporal)</option><option value="tiempo">Tiempo</option></select></label><label>Animación (parecida)<select id="nx-a"><option value="">Según el grupo</option>${allEx().filter((e, i, a) => a.findIndex((x) => x.a === e.a) === i).map((e) => `<option value="${e.a}">${esc(e.n)}</option>`).join('')}</select></label><button class="btn primary block" data-a="new-ex-save">Crear ejercicio</button></div>`);
  },
  'new-ex-save': () => {
    const n = document.getElementById('nx-n').value.trim(); if (!n) { toast('Poné un nombre'); return; }
    const g = document.getElementById('nx-g').value;
    const e = { id: 'c_' + uid(), n, g, eq: document.getElementById('nx-eq').value, t: document.getElementById('nx-t').value, a: document.getElementById('nx-a').value || DEFAULT_ANIM[g], tip: '' };
    S.customEx.push(e); save(S); closeSheet(); render(true); toast('Ejercicio creado');
  },
  'del-ex': (el) => { if (!confirm('¿Borrar este ejercicio? Tu historial se conserva.')) return; S.customEx = S.customEx.filter((e) => e.id !== el.dataset.id); save(S); history.back(); },
  // entrenamiento
  'w-open': (el) => { const i = +el.dataset.i; S.active.cur = S.active.cur === i ? -1 : i; save(S); render(true); if (S.active.cur === i) setTimeout(() => { const e = document.getElementById('wk' + i); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 40); },
  'set-ok': (el) => {
    const i = +el.dataset.i, s = +el.dataset.s, st = S.active.items[i].sets[s];
    if (st.done) { st.done = false; save(S); render(true); return; }
    unlockAudio(); markDone(i, s);
  },
  'set-add': (el) => { const it = S.active.items[+el.dataset.i]; it.sets.push({ kg: '', reps: '', secs: '', done: false }); save(S); render(true); },
  'set-del': (el) => { const it = S.active.items[+el.dataset.i]; if (it.sets.length > 1) it.sets.pop(); save(S); render(true); },
  'set-timer': (el) => {
    const i = +el.dataset.i, s = +el.dataset.s, it = S.active.items[i], inp = el.previousElementSibling;
    const secs = num(inp.value) || num(inp.placeholder) || it.target.secs || 30;
    startTimer(secs, `Serie ${s + 1} en curso`, 'set', { i, s, sub: exById(it.exId).n });
  },
  'w-skip': (el) => { const it = S.active.items[+el.dataset.i]; it.skipped = !it.skipped; save(S); render(true); },
  'w-exmenu': (el) => {
    const i = +el.dataset.i;
    openSheet(esc(exById(S.active.items[i].exId).n), `<a class="menu-item" href="#/ej/${S.active.items[i].exId}" data-a="sheet-close">${ic('info')}<span><b>Ver técnica y progreso</b></span></a><button class="menu-item" data-a="w-mv" data-i="${i}" data-d="-1">${ic('up')}<span><b>Mover arriba</b></span></button><button class="menu-item" data-a="w-mv" data-i="${i}" data-d="1">${ic('down')}<span><b>Mover abajo</b></span></button><button class="menu-item" data-a="w-rm" data-i="${i}" style="color:var(--danger)">${ic('trash')}<span><b>Quitar de este entrenamiento</b></span></button>`);
  },
  'w-mv': (el) => { const a = S.active.items, i = +el.dataset.i, j = i + +el.dataset.d; if (j < 0 || j >= a.length) return closeSheet(); [a[i], a[j]] = [a[j], a[i]]; S.active.cur = j; save(S); closeSheet(); render(true); },
  'w-rm': (el) => { S.active.items.splice(+el.dataset.i, 1); S.active.cur = Math.min(S.active.cur, S.active.items.length - 1); save(S); closeSheet(); render(true); },
  'w-menu': () => openSheet('Entrenamiento', `<button class="menu-item" data-a="rest-pick">${ic('timer')}<span><b>Temporizador de descanso</b><small>Iniciar uno manual</small></span></button><button class="menu-item" data-a="w-discard" style="color:var(--danger)">${ic('trash')}<span><b>Descartar entrenamiento</b><small>No se guarda nada</small></span></button>`),
  'w-discard': () => openSheet('¿Descartar?', '<p class="muted">Se pierde lo que anotaste en este entrenamiento.</p><button class="btn block danger" data-a="w-discard-yes">Sí, descartar</button><button class="btn block" data-a="sheet-close">Cancelar</button>'),
  'w-discard-yes': () => { S.active = null; T = null; drawTimer(); save(S, true); closeSheet(); location.hash = '#/'; },
  'rest-pick': () => openSheet('Descanso', `<div class="row3">${[30, 45, 60, 90, 120, 180].map((s) => `<button class="btn lg" data-a="rest-go" data-v="${s}">${fmtSecs(s)}</button>`).join('')}</div>`),
  'rest-go': (el) => { closeSheet(); startTimer(+el.dataset.v, 'Descanso'); },
  'w-finish': () => finishSheet(),
  mood: (el) => { ui.mood = +el.dataset.v; document.querySelectorAll('[data-a=mood]').forEach((b) => b.classList.toggle('on', +b.dataset.v === ui.mood)); },
  'w-save': () => saveWorkout(),
  't-add': (el) => { if (!T) return; T.end += +el.dataset.v * 1000; T.total = Math.max(1, T.total + +el.dataset.v); if (T.end <= Date.now()) T.end = Date.now() + 1000; tick(); },
  't-skip': () => { if (T) timerDone(true); },
  't-close': () => drawTimer(),
  // progreso
  'bw-add': () => {
    const v = num(document.getElementById('bwin').value); if (!v) return toast('Escribí tu peso');
    logWeight(v); save(S); render(true); toast('Peso anotado');
  },
  'sess-del': (el) => { if (!confirm('¿Borrar este entrenamiento del historial?')) return; S.sessions = S.sessions.filter((s) => s.id !== el.dataset.id); save(S); location.hash = '#/progreso'; },
  // perfil
  pgoal: (el) => { S.profile.goal = el.dataset.v; save(S); render(true); },
  weekly: (el) => { S.profile.weekly = Math.min(7, Math.max(1, S.profile.weekly + +el.dataset.v)); save(S); render(true); },
  prest: (el) => { S.profile.rest = Math.min(300, Math.max(15, S.profile.rest + +el.dataset.v)); save(S); render(true); },
  theme: (el) => { S.profile.theme = el.dataset.v; applyTheme(); save(S); render(true); },
  accent: (el) => {
    const a = ACCENTS.find((x) => x.id === el.dataset.v), L = levelInfo().L;
    if (L < a.lvl) return toast(`Se desbloquea en el nivel ${a.lvl} 🔒`);
    S.profile.accent = a.id; applyTheme(); save(S); render(true);
  },
  'export-json': () => download(`forja-respaldo-${dk(Date.now())}.json`, JSON.stringify({ app: 'forja', exported: new Date().toISOString(), ...S }, null, 1), 'application/json'),
  'export-csv': () => exportCsv(),
  'export-refl': () => exportRefl(),
  'read-open': () => { goFull(); location.hash = '#/leer'; },
  'read-other': () => { otherPassage(); render(!document.querySelector('.reader')); },
  'read-pick': (el) => { ui.keepP = true; if (S.active) S.active.pid = el.dataset.id; else S.todayP = { d: dk(Date.now()), id: el.dataset.id }; save(S); goFull(); location.hash = '#/leer'; },
  'read-close': () => { exitFull(); location.hash = S.active ? '#/entrenar' : '#/'; },
  rsize: (el) => { S.profile.readSize = Math.min(32, Math.max(15, (S.profile.readSize || 21) + +el.dataset.v)); save(S); const r = document.querySelector('.reader'); if (r) r.style.setProperty('--rs', S.profile.readSize + 'px'); },
  'refl-new': () => { location.hash = '#/reflexion/nueva'; },
  'refl-later': () => { exitFull(); toast('Quedó guardada como borrador'); location.hash = S.active ? '#/entrenar' : '#/'; },
  'refl-save': () => {
    const d = S.reflDraft;
    if (!d || !d.a.some((x) => x.trim())) return toast('Respondé al menos una pregunta');
    const p = pById(d.pid);
    S.reflections.push({ id: uid(), ts: Date.now(), pid: p.id, t: p.t, ref: p.r, q: REFLECT_QS.slice(), a: d.a.map((x) => x.trim()), sid: S.active ? S.active.id : null });
    S.bonusXp = (S.bonusXp || 0) + 20;
    S.bibleNext = (PASSAGES.indexOf(p) + 1) % PASSAGES.length;
    S.reflDraft = null;
    const got = checkAchievements();
    save(S, true); exitFull();
    toast(`Reflexión guardada · +20 XP 🙏${got.length ? ' · ¡Logro nuevo!' : ''}`);
    location.hash = S.active ? '#/entrenar' : '#/reflexiones';
  },
  'refl-del': (el) => { if (!confirm('¿Borrar esta reflexión?')) return; S.reflections = S.reflections.filter((r) => r.id !== el.dataset.id); save(S); location.hash = '#/reflexiones'; },
  reset: () => openSheet('Borrar todo', '<p class="muted">Se borran rutinas, historial, nivel y logros de este teléfono. Te recomendamos exportar una copia antes.</p><button class="btn block" data-a="export-json">Exportar copia primero</button><button class="btn block danger" data-a="reset-yes">Sí, borrar todo</button>'),
  'reset-yes': () => { S = blank(); save(S, true); applyTheme(); closeSheet(); location.hash = '#/'; render(); toast('Datos borrados'); },
};

function logWeight(v) {
  const d = dk(Date.now());
  S.weights = S.weights.filter((w) => w.d !== d);
  S.weights.push({ d, kg: v });
  S.weights.sort((a, b) => (a.d < b.d ? -1 : 1));
  S.profile.weight = v;
}

document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-a]');
  if (!el) return;
  const fn = actions[el.dataset.a];
  if (!fn) return;
  if (el.tagName === 'BUTTON' || el.dataset.a === 'sheet-close' && el.tagName !== 'A') ev.preventDefault();
  fn(el, ev);
});

document.addEventListener('input', (ev) => {
  const el = ev.target, k = el.dataset.in;
  if (!k) return;
  if (k === 'set') { const st = S.active.items[+el.dataset.i].sets[+el.dataset.s]; st[el.dataset.f] = el.value; save(S); }
  else if (k === 'note') { S.active.items[+el.dataset.i].note = el.value; save(S); }
  else if (k === 'exq') { ui.exq = el.value; const l = document.getElementById('exlist'); if (l) l.innerHTML = exList(); }
  else if (k === 'pkq') { ui.pick.q = el.value; refreshPicker(); }
  else if (k === 'dn') ui.draft.n = el.value;
  else if (k === 'dset') { const t = ui.draft.ex[+el.dataset.i], f = el.dataset.f; t[f] = f === 'reps' ? el.value : Math.max(1, Math.round(num(el.value))) || t[f]; }
  else if (k === 'fin-note') ui.finNote = el.value;
  else if (k === 'refl') { if (S.reflDraft) { S.reflDraft.a[+el.dataset.i] = el.value; save(S); } }
  else if (k === 'pf') {
    const f = el.dataset.f; S.profile[f] = el.value;
    if (f === 'weight' && num(el.value) > 20) { clearTimeout(logWeight.to); logWeight.to = setTimeout(() => { logWeight(num(el.value)); save(S); }, 1200); }
    save(S); const br = document.getElementById('bodyref'); if (br) br.innerHTML = bodyRef();
  }
});
document.addEventListener('change', (ev) => {
  const el = ev.target, k = el.dataset.in;
  if (k === 'pchk') { S.profile[el.dataset.f] = el.checked; save(S); if (el.dataset.f === 'sound' && el.checked) unlockAudio(); }
  else if (k === 'progex') { ui.progEx = el.value; render(true); }
  else if (k === 'bver') { S.profile.bibleVer = el.value; save(S); toast('Versión de YouVersion: ' + el.value); }
  else if (k === 'dset' && el.tagName === 'SELECT') { ui.draft.ex[+el.dataset.i].rest = +el.value; }
  else if (k === 'import') {
    const f = el.files[0]; if (!f) return;
    f.text().then((txt) => {
      const d = JSON.parse(txt);
      if (!d || !Array.isArray(d.sessions) || !d.profile) throw new Error('formato');
      if (!confirm(`La copia tiene ${d.sessions.length} entrenamientos y ${(d.routines || []).length} rutinas. Reemplaza los datos actuales. ¿Continuar?`)) return;
      const b = blank(); delete d.app; delete d.exported;
      S = { ...b, ...d, profile: { ...b.profile, ...d.profile } };
      save(S, true); applyTheme(); toast('Copia importada ✅'); render();
    }).catch(() => toast('No se pudo leer el archivo. ¿Es una copia de Forja?'));
    el.value = '';
  }
});

// ---------- Enrutador ----------
function render(keep) {
  const [r = '', a = '', b] = location.hash.replace(/^#\/?/, '').split('/');
  let h;
  switch (r) {
    case '': h = viewHome(); break;
    case 'rutinas': h = viewRoutines(); break;
    case 'rutina': h = viewRoutine(a, false); break;
    case 'rec': h = viewRoutine(a, true); break;
    case 'editar': h = viewEditor(a || 'nueva'); break;
    case 'generar': h = viewGenerate(); break;
    case 'ej': h = viewExercise(decodeURIComponent(a)); break;
    case 'entrenar': h = viewWorkout(); break;
    case 'resumen': h = viewSummary(a); break;
    case 'progreso': h = viewProgress(); break;
    case 'sesion': h = viewSession(a); break;
    case 'logros': h = viewAchievements(); break;
    case 'perfil': h = viewProfile(); break;
    case 'leer': h = viewReader(); break;
    case 'reflexion': h = a === 'nueva' ? viewReflectNew() : viewReflection(a); break;
    case 'reflexiones': h = viewReflections(); break;
    default: h = notFound();
  }
  const y = window.scrollY;
  const reading = r === 'leer' || (r === 'reflexion' && a === 'nueva');
  document.body.classList.toggle('reading', reading);
  if (!reading) exitFull();
  app.innerHTML = h;
  animateFigs(app);
  window.scrollTo(0, keep ? y : 0);
  wakeLock(r === 'entrenar' && !!S.active);
  if (r === 'resumen') countUp();
  if (reading) tick();
  void b;
}
let lastRoute = '';
window.addEventListener('hashchange', () => {
  const r = location.hash.split('/')[1] || '';
  if (r !== 'editar') ui.draft = null;
  if (r !== 'rec' && r !== 'rutinas') ui.goal = null;
  closeSheet(true);
  lastRoute = r;
  render();
});

function countUp() {
  const el = document.getElementById('xpg'); if (!el) return;
  const to = +el.dataset.to, t0 = performance.now();
  const step = (t) => { const k = Math.min(1, (t - t0) / 1100); el.textContent = `+${Math.round(to * (1 - Math.pow(1 - k, 3)))} XP`; if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
  confetti();
}
function confetti() {
  const c = document.createElement('div'); c.className = 'confetti';
  const cols = ['var(--accent)', 'var(--chord)', '#f2c94c', '#3ccf8e', '#5c9dff', '#fff'];
  for (let i = 0; i < 60; i++) { const p = document.createElement('i'); p.style.left = Math.random() * 100 + '%'; p.style.background = cols[i % cols.length]; p.style.animationDuration = 1.6 + Math.random() * 1.6 + 's'; p.style.animationDelay = Math.random() * 0.4 + 's'; c.appendChild(p); }
  document.body.appendChild(c); setTimeout(() => c.remove(), 3800);
}

// ---------- Frase al abrir ----------
function splash() {
  if (!S.profile.quotes) return;
  let last = -1; try { last = +localStorage.getItem('forja_q'); } catch (e) {}
  let i = Math.floor(Math.random() * QUOTES.length); if (i === last) i = (i + 1) % QUOTES.length;
  try { localStorage.setItem('forja_q', i); } catch (e) {}
  const d = document.createElement('div');
  d.className = 'splash';
  d.innerHTML = `${LOGO}<blockquote>“${esc(QUOTES[i])}”</blockquote><small>Tocá para empezar</small>`;
  document.body.appendChild(d);
  const go = () => { d.classList.add('out'); setTimeout(() => d.remove(), 400); };
  d.addEventListener('click', go);
  setTimeout(go, 3200);
}

// ---------- Inicio de la app ----------
(async function init() {
  S = await load();
  applyTheme();
  splash();
  render();
  setInterval(tick, 250);
  persist();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush();
    else { wakeLock((location.hash.split('/')[1] || '') === 'entrenar' && !!S.active); tick(); }
  });
  window.addEventListener('pagehide', () => flush());
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();

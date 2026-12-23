/* Rumo — criado por Daniel Loquetti. Hábitos, tarefas, humor, dinheiro e escola. Tudo salvo no aparelho. */
(() => {
'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pad = n => String(n).padStart(2, '0');
const dk = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const pd = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const addD = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const TODAY = () => dk();
const DOW = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const DOWL = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const brl = v => (Math.round(v * 100) / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
const num = s => { const v = parseFloat(String(s || '').replace(/\s|R\$/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')); return isFinite(v) ? v : NaN; };
const daysTo = k => Math.round((pd(k) - pd(TODAY())) / 864e5);
const CHECK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

/* ---------- dados ---------- */
const KEY = 'rumo';
const blank = () => ({ v: 1, name: '', avatar: '😎', theme: 'dark', acc: 0, xp: 0, started: TODAY(), habits: [], todos: [], moods: {}, tx: [], goals: [], subs: [], classes: [], exams: [], grades: [], badges: {}, ob: false });
let S;
try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { S = blank(); }
let saveT = null;
const save = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('⚠️ Memória cheia: faça um backup'); } }, 150); };
addEventListener('pagehide', () => { clearTimeout(saveT); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} });
try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {}

const ACCS = [['#10b981', '#0ea5e9'], ['#8b5cf6', '#ec4899'], ['#f97316', '#f43f5e'], ['#3b82f6', '#6366f1'], ['#eab308', '#f97316'], ['#14b8a6', '#22c55e'], ['#e11d48', '#9333ea']];
const COLS = ['#10b981', '#0ea5e9', '#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f97316', '#eab308', '#14b8a6', '#64748b'];
const EMO = ['💧', '📚', '🏃', '📖', '🛏️', '🦷', '🧘', '📵', '🎸', '🥗', '😴', '✍️', '🚴', '⚽', '🏀', '🏊', '💪', '🧹', '🐶', '🎨', '🎮', '🙏', '💊', '🌱', '☀️', '🧠', '🎹', '🍎', '🚶', '💰', '🗣️', '❤️'];
const SUG = [['💧', 'Beber água', 8, 'copos', '#0ea5e9'], ['📚', 'Estudar', 1, '', '#6366f1'], ['🏃', 'Exercício', 1, '', '#f97316'], ['📖', 'Ler 10 páginas', 1, '', '#8b5cf6'], ['🛏️', 'Arrumar a cama', 1, '', '#14b8a6'], ['🦷', 'Escovar os dentes', 3, 'vezes', '#0ea5e9'], ['🧘', 'Meditar 5 min', 1, '', '#10b981'], ['📵', 'Menos tempo no celular', 1, '', '#64748b'], ['🍎', 'Comer fruta', 2, 'frutas', '#f43f5e'], ['😴', 'Dormir cedo', 1, '', '#6366f1'], ['🎸', 'Treinar instrumento', 1, '', '#eab308'], ['✍️', 'Escrever no diário', 1, '', '#ec4899']];
const MOODS = [['😫', 'Péssimo'], ['😕', 'Ruim'], ['😐', 'Normal'], ['🙂', 'Bem'], ['😄', 'Ótimo']];
const MOODC = ['#f43f5e', '#f97316', '#eab308', '#22c55e', '#10b981'];
const CAT_OUT = [['🍔', 'Comida'], ['🎮', 'Jogos'], ['🚌', 'Transporte'], ['👕', 'Roupas'], ['📚', 'Escola'], ['🎁', 'Presentes'], ['🎬', 'Diversão'], ['📱', 'Celular'], ['🏪', 'Lanche'], ['💡', 'Outros']];
const CAT_IN = [['💵', 'Mesada'], ['💼', 'Trabalho'], ['🎁', 'Presente'], ['🏷️', 'Venda'], ['💡', 'Outros']];
const CATC = ['#f97316', '#8b5cf6', '#0ea5e9', '#ec4899', '#6366f1', '#f43f5e', '#eab308', '#14b8a6', '#22c55e', '#64748b'];
const GEMO = ['🎮', '📱', '👟', '🎧', '🚲', '💻', '⚽', '🎁', '✈️', '🐶', '🎸', '💰'];
const SEMO = ['📐', '📖', '🧪', '🌍', '🏛️', '🗣️', '🎨', '⚽', '💻', '🎵', '🔬', '✏️'];
const KINDS = { prova: ['📝', 'Prova'], trab: ['📂', 'Trabalho'], tarefa: ['✏️', 'Tarefa'], apres: ['🎤', 'Apresentação'] };
const FRASES = ['Pequenos passos todo dia viram grandes conquistas.', 'Feito é melhor que perfeito.', 'Você não precisa ser rápido, só não pode parar.', 'A disciplina leva onde a motivação não alcança.', 'Um dia de cada vez.', 'Quem planta hoje colhe amanhã.', 'Comece de onde você está, com o que você tem.', 'O segredo é começar.', 'Seu futuro agradece o que você faz hoje.', 'Errar faz parte. Desistir não.', 'Constância vence talento.', 'Hoje é um ótimo dia para tentar de novo.', 'Cada ✓ conta.', 'Foco no progresso, não na perfeição.'];

/* ---------- XP e níveis ---------- */
const lvlOf = xp => Math.floor(Math.sqrt(Math.max(0, xp) / 40)) + 1;
const lvlBase = n => 40 * (n - 1) * (n - 1);
function gain(n, why) {
  const a = lvlOf(S.xp); S.xp = Math.max(0, S.xp + n); const b = lvlOf(S.xp); save();
  if (b > a) { confetti(); setTimeout(() => toast(`🎉 Subiu para o nível ${b}!`), 300); }
  else if (n > 0 && why) toast(`+${n} XP · ${why}`);
}

/* ---------- hábitos ---------- */
const H = id => S.habits.find(h => h.id === id);
const sched = (h, d) => h.days.includes(d.getDay());
const doneOn = (h, k) => (h.log[k] || 0) >= h.target;
const habsOn = d => S.habits.filter(h => !h.arch && sched(h, d) && h.created <= dk(d));
function streak(h) {
  let d = new Date(), n = 0; if (sched(h, d) && !doneOn(h, dk(d))) d = addD(d, -1);
  for (let i = 0; i < 800; i++) { const k = dk(d); if (k < h.created) break; if (sched(h, d)) { if (doneOn(h, k)) n++; else break; } d = addD(d, -1); }
  return n;
}
function best(h) {
  let d = pd(h.created), b = 0, c = 0; const end = TODAY();
  for (let i = 0; i < 2000 && dk(d) <= end; i++) { if (sched(h, d)) { if (doneOn(h, dk(d))) { c++; b = Math.max(b, c); } else if (dk(d) !== end) c = 0; } d = addD(d, 1); }
  return b;
}
function setHab(h, v) {
  const k = TODAY(), was = doneOn(h, k); h.log[k] = Math.max(0, Math.min(v, h.target * 3)); if (!h.log[k]) delete h.log[k];
  const is = doneOn(h, k);
  if (!was && is) { gain(10, h.name); const all = habsOn(new Date()); if (all.length > 1 && all.every(x => doneOn(x, k))) { setTimeout(() => { confetti(); toast('🏆 Todos os hábitos de hoje feitos!'); }, 350); S.badges.perfect = S.badges.perfect || k; } }
  if (was && !is) gain(-10);
  save(); render(); badges();
}

/* ---------- dinheiro ---------- */
const balance = () => S.tx.reduce((s, t) => s + (t.type === 'in' || t.type === 'unsave' ? t.amount : -t.amount), 0);
const G = id => S.goals.find(g => g.id === id);
const catOf = t => (t.type === 'in' ? CAT_IN : CAT_OUT).find(c => c[1] === t.cat) || ['💡', t.cat || 'Outros'];

/* ---------- escola ---------- */
const SB = id => S.subs.find(s => s.id === id) || { name: '?', color: '#64748b', emoji: '📘' };
function subByName(name) {
  name = name.trim(); if (!name) return null; let s = S.subs.find(x => x.name.toLowerCase() === name.toLowerCase());
  if (!s) { s = { id: uid(), name, color: COLS[S.subs.length % COLS.length], emoji: SEMO[S.subs.length % SEMO.length] }; S.subs.push(s); }
  return s;
}
const avgOf = sid => { const g = S.grades.filter(x => x.sid === sid); if (!g.length) return null; const w = g.reduce((s, x) => s + (x.w || 1), 0); return g.reduce((s, x) => s + x.v / (x.max || 10) * 10 * (x.w || 1), 0) / w; };
const avgCls = a => a == null ? '' : a >= 7 ? 'in' : a >= 5 ? 'warn' : 'out';
const toMin = t => { const [h, m] = (t || '0:0').split(':').map(Number); return h * 60 + m; };

/* ---------- conquistas ---------- */
const BADGES = [
  ['first', '🌱', 'Primeiro hábito', () => S.habits.some(h => Object.keys(h.log).length)],
  ['s3', '🔥', '3 dias seguidos', () => S.habits.some(h => best(h) >= 3)],
  ['s7', '⚡', '7 dias seguidos', () => S.habits.some(h => best(h) >= 7)],
  ['s30', '👑', '30 dias seguidos', () => S.habits.some(h => best(h) >= 30)],
  ['perfect', '🏆', 'Dia perfeito', () => !!S.badges.perfect],
  ['todo10', '✅', '10 tarefas feitas', () => (S.doneCount || 0) >= 10],
  ['mood7', '🌈', '7 humores', () => Object.keys(S.moods).length >= 7],
  ['save1', '🐷', 'Primeiro cofrinho', () => S.goals.length > 0],
  ['goal', '🎯', 'Meta alcançada', () => S.goals.some(g => g.saved >= g.target)],
  ['r100', '💎', 'R$ 100 guardados', () => S.goals.reduce((s, g) => s + g.saved, 0) >= 100],
  ['exam5', '🎓', '5 provas/trabalhos', () => S.exams.filter(e => e.done).length >= 5],
  ['nota10', '💯', 'Tirou 10', () => S.grades.some(g => g.v >= (g.max || 10))],
  ['l5', '⭐', 'Nível 5', () => lvlOf(S.xp) >= 5],
  ['l10', '🌟', 'Nível 10', () => lvlOf(S.xp) >= 10],
  ['week', '📅', 'Uma semana de Rumo', () => daysTo(S.started) <= -7],
  ['habs5', '🧩', '5 hábitos criados', () => S.habits.length >= 5]
];
function badges() {
  for (const [k, e, n, f] of BADGES) if (!S.badges[k] || (k === 'perfect' && !S.badges.perfect_t)) { let ok = false; try { ok = f(); } catch (x) {} if (ok) { if (k === 'perfect') { if (S.badges.perfect_t) continue; S.badges.perfect_t = 1; } else S.badges[k] = TODAY(); save(); setTimeout(() => toast(`${e} Conquista: ${n}!`), 900); } }
}

/* ---------- interface básica ---------- */
let tT = null;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tT); tT = setTimeout(() => t.classList.remove('on'), 2400); }
let sheetClose = null;
function sheet(html, bind) {
  if (sheetClose) sheetClose(true);
  const ov = document.createElement('div'); ov.className = 'ov'; ov.innerHTML = `<div class="sheet" role="dialog"><div class="grab"></div>${html}</div>`; $('#sheets').appendChild(ov);
  history.pushState({ sh: 1 }, ''); const pop = () => close(true);
  const close = silent => { if (!ov.isConnected) return; ov.remove(); sheetClose = null; removeEventListener('popstate', pop); if (!silent && history.state && history.state.sh) history.back(); };
  addEventListener('popstate', pop); sheetClose = close;
  ov.addEventListener('click', e => { if (e.target === ov || e.target.closest('[data-close]')) close(); });
  const sh = ov.querySelector('.sheet'); bind && bind(sh, close); const f = sh.querySelector('[autofocus]'); if (f) setTimeout(() => f.focus(), 250);
  return close;
}
const act = (a, ic, t, sub, cls = '') => `<button class="act ${cls}" data-x="${a}"><span class="ai">${ic}</span><span>${t}${sub ? `<small>${sub}</small>` : ''}</span></button>`;
function confirmBox(t, msg, ok, fn) { sheet(`<h3>${t}</h3><p class="sub" style="font-size:15px">${msg}</p><div class="brow"><button class="btn ghost" data-close>Cancelar</button><button class="btn red" data-ok>${ok}</button></div>`, (sh, close) => sh.querySelector('[data-ok]').onclick = () => { close(); fn(); }); }
function applyTheme() {
  const dark = S.theme === 'dark' || (S.theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.classList.toggle('light', !dark); const [a, b] = ACCS[S.acc] || ACCS[0];
  document.documentElement.style.setProperty('--acc', a); document.documentElement.style.setProperty('--acc2', b);
  document.querySelector('meta[name=theme-color]').content = dark ? '#0f1115' : '#f4f6fb';
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => S.theme === 'auto' && applyTheme());
const cv = $('#confetti');
function confetti() {
  const c = cv.getContext('2d'); cv.width = innerWidth; cv.height = innerHeight; const cols = [...ACCS[S.acc], '#fde047', '#f472b6', '#fff'];
  const P = Array.from({ length: 110 }, () => ({ x: innerWidth / 2 + (Math.random() - .5) * 80, y: innerHeight * .45, vx: (Math.random() - .5) * 13, vy: -Math.random() * 13 - 4, r: Math.random() * 6 + 3, a: Math.random() * 6, c: cols[Math.random() * cols.length | 0] }));
  let n = 0; const f = () => { c.clearRect(0, 0, cv.width, cv.height); for (const p of P) { p.x += p.vx; p.y += p.vy; p.vy += .38; p.vx *= .99; p.a += .2; c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.fillStyle = p.c; c.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); c.restore(); } if (++n < 110) requestAnimationFrame(f); else c.clearRect(0, 0, cv.width, cv.height); }; f();
  try { navigator.vibrate && navigator.vibrate([20, 40, 20]); } catch (e) {}
}
const ring = (p, sz = 96, sw = 10, col = '#fff', bg = 'rgba(255,255,255,.25)') => { const r = (sz - sw) / 2, C = 2 * Math.PI * r; return `<svg viewBox="0 0 ${sz} ${sz}"><circle cx="${sz / 2}" cy="${sz / 2}" r="${r}" fill="none" stroke="${bg}" stroke-width="${sw}"/><circle cx="${sz / 2}" cy="${sz / 2}" r="${r}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - Math.min(1, p))}" style="transition:stroke-dashoffset .6s"/></svg>`; };

/* ---------- navegação ---------- */
const TABS = ['hoje', 'habitos', 'dinheiro', 'escola', 'eu'];
let tab = TABS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'hoje';
function go(t) { if (t === tab) { scrollTo({ top: 0, behavior: 'smooth' }); return; } tab = t; history.replaceState(history.state, '', '#' + t); render(true); scrollTo(0, 0); }
function render(anim) {
  document.querySelectorAll('#tabs [data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
  $('#tabs').hidden = !S.ob; const m = $('#main');
  m.innerHTML = !S.ob ? vOnboard() : { hoje: vHoje, habitos: vHabitos, dinheiro: vDinheiro, escola: vEscola, eu: vEu }[tab]();
  if (anim) { m.classList.remove('fade'); void m.offsetWidth; m.classList.add('fade'); }
  if (!S.ob) bindOnboard();
}
document.addEventListener('click', e => { const b = e.target.closest('#tabs [data-tab]'); if (b) go(b.dataset.tab); });

/* ---------- boas-vindas ---------- */
let obSel = new Set([1, 0, 4]), obAv = '😎';
function vOnboard() {
  return `<div style="text-align:center;padding:20px 4px 0"><div class="av" style="margin:0 auto 16px;width:88px;height:88px;font-size:44px">🧭</div><h1 style="margin:0;font-size:30px;font-weight:800;letter-spacing:-.8px">Bem-vindo ao Rumo</h1>
    <p style="color:var(--ink2);font-weight:600;line-height:1.5;margin:8px 0 0">Hábitos, tarefas, dinheiro e escola num lugar só.<br>Ganhe XP, suba de nível e desbloqueie conquistas.</p></div>
    <span class="lbl">Como você quer ser chamado?</span><input class="fld" id="obn" placeholder="Seu nome ou apelido" maxlength="24" value="${esc(S.name)}">
    <span class="lbl">Escolha seu avatar</span><div class="emos" id="oba">${['😎', '🦊', '🐼', '🦁', '🐸', '🐱', '🐶', '🦄', '🐲', '🤖', '👾', '🦅', '🐺', '🐧', '🌟', '⚡'].map(a => `<button data-av="${a}" aria-pressed="${a === obAv}">${a}</button>`).join('')}</div>
    <span class="lbl">Escolha alguns hábitos para começar</span><div class="chips" id="obh">${SUG.map((s, i) => `<button class="chip" data-i="${i}" aria-pressed="${obSel.has(i)}">${s[0]} ${s[1]}</button>`).join('')}</div>
    <p style="color:var(--ink3);font-weight:600;font-size:13px;margin:10px 2px 0">Você pode mudar tudo depois.</p>
    <div class="brow"><button class="btn" id="obgo" style="height:58px;font-size:17px">Começar 🚀</button></div><p class="foot">Criado por Daniel Loquetti</p>`;
}
function bindOnboard() {
  $('#oba').onclick = e => { const b = e.target.closest('[data-av]'); if (!b) return; obAv = b.dataset.av; $('#oba').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); };
  $('#obh').onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; const i = +b.dataset.i; obSel.has(i) ? obSel.delete(i) : obSel.add(i); b.setAttribute('aria-pressed', obSel.has(i)); };
  $('#obgo').onclick = () => { S.name = $('#obn').value.trim(); S.avatar = obAv; for (const i of obSel) { const s = SUG[i]; S.habits.push(newHab({ emoji: s[0], name: s[1], target: s[2], unit: s[3], color: s[4] })); } S.ob = true; save(); render(true); confetti(); };
}
const newHab = o => Object.assign({ id: uid(), name: '', emoji: '⭐', color: COLS[0], days: [0, 1, 2, 3, 4, 5, 6], target: 1, unit: '', log: {}, created: TODAY() }, o);

/* ---------- HOJE ---------- */
const lvlPill = () => `<button class="lvl" data-a="goeu"><b>${lvlOf(S.xp)}</b>${S.xp} XP</button>`;
function habRow(h, week) {
  const k = TODAY(), v = h.log[k] || 0, done = v >= h.target, st = streak(h), due = sched(h, new Date());
  let wk = '';
  if (week) { wk = '<div class="week">'; for (let i = 6; i >= 0; i--) { const d = addD(new Date(), -i), kk = dk(d); wk += `<i class="${!sched(h, d) || kk < h.created ? 'n' : doneOn(h, kk) ? 'y' : ''}${i === 0 ? ' t' : ''}">${DOW[d.getDay()][0]}</i>`; } wk += '</div>'; }
  const info = h.target > 1 ? `${v}/${h.target} ${esc(h.unit)}` : done ? 'Feito hoje ✓' : due ? 'Pendente' : 'Folga hoje';
  const ctl = h.target > 1 ? `<div class="cnt"><button data-a="habminus" data-id="${h.id}" aria-label="Menos">−</button><button class="plus" data-a="habplus" data-id="${h.id}" aria-label="Mais">+</button></div>` : `<button class="chk" data-a="habtog" data-id="${h.id}" aria-label="Marcar">${CHECK}</button>`;
  return `<div class="hab ${done ? 'done' : ''}" style="--c:${h.color}" data-a="habopen" data-id="${h.id}"><span class="em">${h.emoji}</span><div class="tx"><b>${esc(h.name)}</b><small>${st ? `<span class="fire">🔥 ${st}</span>` : ''}<span>${info}</span></small>${wk}</div>${ctl}<i class="bar" style="width:${Math.min(100, v / h.target * 100)}%"></i></div>`;
}
function vHoje() {
  const now = new Date(), h = now.getHours(), hi = h < 5 ? 'Boa noite' : h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
  const hs = habsOn(now), k = TODAY(), done = hs.filter(x => doneOn(x, k)).length, p = hs.length ? done / hs.length : 0;
  const msg = !hs.length ? 'Crie hábitos na aba Hábitos para acompanhar seu dia.' : done === hs.length ? 'Tudo feito hoje! Você é demais 🏆' : p >= .5 ? `Falta${hs.length - done > 1 ? 'm' : ''} só ${hs.length - done}. Bora terminar!` : `${plural(hs.length - done, 'hábito', 'hábitos')} para hoje. Você consegue!`;
  let o = `<div class="top"><div><p>${DOWL[now.getDay()][0].toUpperCase() + DOWL[now.getDay()].slice(1)}, ${now.getDate()} de ${MES[now.getMonth()]}</p><h1>${hi}${S.name ? ', ' + esc(S.name) : ''}! ${S.avatar}</h1></div><span class="sp"></span>${lvlPill()}</div>
  <div class="hero"><div class="ring">${ring(p)}<b>${Math.round(p * 100)}%<small>${done}/${hs.length}</small></b></div><div style="position:relative;z-index:1"><h3>Seu dia</h3><p>${msg}</p></div></div>
  <section class="sec"><div class="sh"><h2>Como você está?</h2>${S.moods[k] != null ? `<span style="color:var(--ink3);font-weight:700;font-size:13px">${MOODS[S.moods[k]][1]}</span>` : ''}</div><div class="moods">${MOODS.map((m, i) => `<button data-a="mood" data-id="${i}" aria-pressed="${S.moods[k] === i}" aria-label="${m[1]}">${m[0]}</button>`).join('')}</div></section>`;
  o += `<section class="sec"><div class="sh"><h2>Hábitos de hoje</h2><button data-a="habnew">+ Novo</button></div>${hs.length ? `<div class="hlist">${hs.sort((a, b) => doneOn(a, k) - doneOn(b, k)).map(x => habRow(x)).join('')}</div>` : `<div class="card empty"><b>🌱</b>Nenhum hábito para hoje.<br>Toque em “+ Novo” para criar.</div>`}</section>`;
  const td = S.todos.filter(t => !t.done || t.doneAt === k);
  o += `<section class="sec"><div class="sh"><h2>Tarefas</h2>${td.length ? `<span style="color:var(--ink3);font-weight:700;font-size:13px">${td.filter(t => t.done).length}/${td.length}</span>` : ''}</div><div class="card" style="padding:8px 14px 12px"><div class="todos">${td.map(t => `<div class="todo ${t.done ? 'ok' : ''}"><button class="box" data-a="todo" data-id="${t.id}" aria-label="Feito">${CHECK}</button><span data-a="todo" data-id="${t.id}">${esc(t.text)}${!t.done && t.date < k ? ' <small style="color:var(--warn);font-weight:800">· de antes</small>' : ''}</span><button class="x" data-a="todel" data-id="${t.id}" aria-label="Apagar">×</button></div>`).join('')}</div>
    <form class="addrow" id="tdf"><input id="tdi" placeholder="Adicionar tarefa…" maxlength="140" enterkeyhint="done"><button aria-label="Adicionar">+</button></form></div></section>`;
  const nx = S.exams.filter(e => !e.done && daysTo(e.date) >= 0).sort((a, b) => a.date.localeCompare(b.date))[0];
  const cl = S.classes.filter(c => c.day === now.getDay()).sort((a, b) => toMin(a.start) - toMin(b.start)), nm = now.getHours() * 60 + now.getMinutes();
  const cur = cl.find(c => toMin(c.start) <= nm && nm < toMin(c.end)), nxt = cl.find(c => toMin(c.start) > nm);
  const bs = Math.max(0, ...S.habits.map(streak));
  o += `<section class="sec"><div class="mini">
    <button class="mc" data-a="gomoney"><small>💰 Saldo</small><b class="${balance() < 0 ? 'out' : ''}">${brl(balance())}</b><span>${S.goals.length ? plural(S.goals.length, 'cofrinho', 'cofrinhos') : 'Toque para anotar'}</span></button>
    <button class="mc" data-a="goexam"><small>📝 Próxima prova</small><b>${nx ? (daysTo(nx.date) === 0 ? 'Hoje!' : daysTo(nx.date) === 1 ? 'Amanhã' : `${daysTo(nx.date)} dias`) : '—'}</b><span>${nx ? esc(SB(nx.sid).name) + ' · ' + esc(nx.title || KINDS[nx.kind][1]) : 'Nada marcado'}</span></button>
    <button class="mc" data-a="goclass"><small>🏫 ${cur ? 'Agora' : 'Próxima aula'}</small><b>${cur ? esc(SB(cur.sid).name) : nxt ? esc(SB(nxt.sid).name) : '—'}</b><span>${cur ? 'até ' + cur.end : nxt ? 'às ' + nxt.start : cl.length ? 'Aulas acabaram 🎉' : 'Sem aulas hoje'}</span></button>
    <button class="mc" data-a="goeu"><small>🔥 Melhor sequência</small><b>${plural(bs, 'dia', 'dias')}</b><span>Nível ${lvlOf(S.xp)} · ${Object.keys(S.badges).filter(x => BADGES.some(b => b[0] === x)).length} conquistas</span></button></div></section>
  <div class="quote"><b>💬</b>${FRASES[Math.floor(Date.now() / 864e5) % FRASES.length]}</div>`;
  return o;
}

/* ---------- HÁBITOS ---------- */
function vHabitos() {
  const act = S.habits.filter(h => !h.arch), k = TODAY(), now = new Date();
  const wkDone = act.reduce((s, h) => { let c = 0; for (let i = 0; i < 7; i++) { const d = addD(now, -i); if (sched(h, d) && doneOn(h, dk(d))) c++; } return s + c; }, 0);
  const wkAll = act.reduce((s, h) => { let c = 0; for (let i = 0; i < 7; i++) { const d = addD(now, -i); if (sched(h, d) && dk(d) >= h.created) c++; } return s + c; }, 0);
  let o = `<div class="top"><div><h1>Hábitos</h1><p>${plural(act.length, 'hábito', 'hábitos')} · ${wkAll ? Math.round(wkDone / wkAll * 100) : 0}% na semana</p></div><span class="sp"></span>${lvlPill()}</div>`;
  o += act.length ? `<div class="hlist">${act.map(h => habRow(h, true)).join('')}</div>` : `<div class="card empty"><b>🌱</b>Você ainda não tem hábitos.<br>Crie um e marque todo dia para fazer sequências 🔥</div>`;
  o += `<div class="brow"><button class="btn" data-a="habnew">+ Novo hábito</button></div>`;
  const ar = S.habits.filter(h => h.arch); if (ar.length) o += `<section class="sec"><div class="sh"><h2>Pausados</h2></div><div class="list">${ar.map(h => `<button class="row" data-a="habopen" data-id="${h.id}"><span class="ic">${h.emoji}</span><span class="tx"><b>${esc(h.name)}</b><small>Pausado · toque para voltar</small></span></button>`).join('')}</div></section>`;
  return o;
}
function habForm(h) {
  const ed = !!h; h = h ? Object.assign({}, h, { days: [...h.days] }) : newHab({ color: COLS[S.habits.length % COLS.length] });
  sheet(`<h3>${ed ? 'Editar hábito' : 'Novo hábito'}</h3>${ed ? '' : `<div class="sugs" id="hsug">${SUG.map((s, i) => `<button data-i="${i}">${s[0]} ${s[1]}</button>`).join('')}</div>`}
    <span class="lbl">Nome</span><input class="fld" id="hn" maxlength="40" placeholder="Ex.: Beber água" value="${esc(h.name)}">
    <span class="lbl">Ícone</span><div class="emos" id="he">${EMO.map(e => `<button data-e="${e}" aria-pressed="${e === h.emoji}">${e}</button>`).join('')}</div>
    <span class="lbl">Cor</span><div class="cols" id="hc">${COLS.map(c => `<button style="--c:${c}" data-c="${c}" aria-pressed="${c === h.color}"></button>`).join('')}</div>
    <span class="lbl">Quais dias?</span><div class="dsel" id="hd">${[1, 2, 3, 4, 5, 6, 0].map(d => `<button data-d="${d}" aria-pressed="${h.days.includes(d)}">${DOW[d]}</button>`).join('')}</div>
    <span class="lbl">Tipo</span><div class="toggle" id="ht"><button data-t="1" aria-pressed="${h.target === 1}">✓ Só marcar</button><button data-t="n" aria-pressed="${h.target > 1}">🔢 Contar vezes</button></div>
    <div class="two" id="hq" ${h.target > 1 ? '' : 'hidden'} style="margin-top:10px"><input class="fld" id="hg" inputmode="numeric" placeholder="Meta (ex.: 8)" value="${h.target > 1 ? h.target : ''}"><input class="fld" id="hu" placeholder="Unidade (copos)" maxlength="14" value="${esc(h.unit)}"></div>
    <div class="brow"><button class="btn ghost" data-close>Cancelar</button><button class="btn" id="hok">${ed ? 'Salvar' : 'Criar hábito'}</button></div>`, (sh, close) => {
    const q = s => sh.querySelector(s), pick = (box, attr, fn) => q(box).onclick = e => { const b = e.target.closest(`[${attr}]`); if (!b) return; fn(b); };
    const one = (box, b) => q(box).querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
    pick('#he', 'data-e', b => { h.emoji = b.dataset.e; one('#he', b); });
    pick('#hc', 'data-c', b => { h.color = b.dataset.c; one('#hc', b); });
    pick('#hd', 'data-d', b => { const d = +b.dataset.d, i = h.days.indexOf(d); i >= 0 ? h.days.splice(i, 1) : h.days.push(d); b.setAttribute('aria-pressed', i < 0); });
    pick('#ht', 'data-t', b => { one('#ht', b); q('#hq').hidden = b.dataset.t === '1'; if (b.dataset.t !== '1') q('#hg').focus(); });
    if (!ed) pick('#hsug', 'data-i', b => { const s = SUG[+b.dataset.i]; q('#hn').value = s[1]; h.emoji = s[0]; h.color = s[4]; one('#he', q(`#he [data-e="${s[0]}"]`)); one('#hc', q(`#hc [data-c="${s[4]}"]`)); const cnt = s[2] > 1; one('#ht', q(`#ht [data-t="${cnt ? 'n' : '1'}"]`)); q('#hq').hidden = !cnt; q('#hg').value = cnt ? s[2] : ''; q('#hu').value = s[3]; });
    q('#hok').onclick = () => {
      const name = q('#hn').value.trim(); if (!name) { q('#hn').focus(); toast('Dê um nome ao hábito'); return; } if (!h.days.length) { toast('Escolha pelo menos um dia'); return; }
      const cnt = q('#ht [data-t=n]').getAttribute('aria-pressed') === 'true', g = parseInt(q('#hg').value, 10);
      h.name = name; h.target = cnt ? Math.max(2, Math.min(999, g || 2)) : 1; h.unit = cnt ? q('#hu').value.trim() : '';
      if (ed) Object.assign(H(h.id), h); else { S.habits.push(h); toast(`${h.emoji} Hábito criado!`); }
      save(); close(); render(); badges();
    };
  });
}
function monthCal(y, m, cell) {
  const first = new Date(y, m, 1), n = new Date(y, m + 1, 0).getDate(); let o = '<div class="cal">' + ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(x => `<span class="h">${x}</span>`).join('');
  for (let i = 0; i < first.getDay(); i++) o += '<span class="d e"></span>';
  for (let d = 1; d <= n; d++) o += cell(new Date(y, m, d), d); return o + '</div>';
}
function habDetail(id) {
  const h = H(id); if (!h) return; let off = 0;
  const body = () => { const now = new Date(), y = now.getFullYear(), m = now.getMonth() + off, D = new Date(y, m, 1), tk = TODAY();
    let tot = Object.keys(h.log).filter(k => doneOn(h, k)).length, d30 = 0, s30 = 0; for (let i = 0; i < 30; i++) { const d = addD(now, -i), k = dk(d); if (k < h.created) break; if (sched(h, d)) { s30++; if (doneOn(h, k)) d30++; } }
    return `<div style="display:flex;gap:14px;align-items:center"><span class="em" style="width:56px;height:56px;border-radius:18px;display:grid;place-items:center;font-size:30px;background:color-mix(in srgb,${h.color} 22%,transparent)">${h.emoji}</span><div><h3 style="margin:0">${esc(h.name)}</h3><p class="sub" style="margin:2px 0 0">${h.days.length === 7 ? 'Todo dia' : h.days.slice().sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map(d => DOW[d]).join(', ')}${h.target > 1 ? ` · meta ${h.target} ${esc(h.unit)}` : ''}</p></div></div>
      <div class="stats"><div class="stat"><b class="fire">🔥${streak(h)}</b><small>Sequência</small></div><div class="stat"><b>${best(h)}</b><small>Recorde</small></div><div class="stat"><b>${s30 ? Math.round(d30 / s30 * 100) : 0}%</b><small>Em 30 dias</small></div></div>
      <div class="mon"><button data-m="-1">‹</button><b>${MES[D.getMonth()]} ${D.getFullYear()}</b><button data-m="1" ${off >= 0 ? 'disabled style="opacity:.3"' : ''}>›</button></div>
      ${monthCal(D.getFullYear(), D.getMonth(), (dd, n) => { const k = dk(dd); return `<span class="d ${doneOn(h, k) ? 'y' : ''} ${k === tk ? 't' : ''}" style="--c:${h.color}">${n}</span>`; })}
      <p class="sub" style="margin:12px 2px 0">Feito ${plural(tot, 'vez', 'vezes')} no total</p>
      <div class="acts" style="margin-top:8px">${act('edit', '✏️', 'Editar')}${act('arch', h.arch ? '▶️' : '⏸️', h.arch ? 'Voltar a fazer' : 'Pausar hábito', h.arch ? '' : 'Some da lista, mas guarda o histórico')}${act('del', '🗑️', 'Apagar hábito', 'Apaga o histórico também', 'red')}</div>`; };
  sheet(`<div id="hdb">${body()}</div>`, (sh, close) => {
    sh.addEventListener('click', e => { const mb = e.target.closest('[data-m]'); if (mb && !mb.disabled) { off += +mb.dataset.m; sh.querySelector('#hdb').innerHTML = body(); return; }
      const b = e.target.closest('[data-x]'); if (!b) return; const x = b.dataset.x; close();
      if (x === 'edit') setTimeout(() => habForm(h), 50);
      if (x === 'arch') { h.arch = !h.arch; save(); render(); toast(h.arch ? '⏸️ Hábito pausado' : '▶️ Hábito de volta'); }
      if (x === 'del') setTimeout(() => confirmBox('Apagar hábito?', `“${esc(h.name)}” e todo o histórico dele serão apagados.`, 'Apagar', () => { S.habits = S.habits.filter(z => z !== h); save(); render(); toast('Hábito apagado'); }), 50); });
  });
}

/* ---------- DINHEIRO ---------- */
let mOff = 0;
function vDinheiro() {
  const now = new Date(), D = new Date(now.getFullYear(), now.getMonth() + mOff, 1), mk = `${D.getFullYear()}-${pad(D.getMonth() + 1)}`;
  const mt = S.tx.filter(t => t.date.startsWith(mk)), inn = mt.filter(t => t.type === 'in').reduce((s, t) => s + t.amount, 0), out = mt.filter(t => t.type === 'out').reduce((s, t) => s + t.amount, 0);
  let o = `<div class="top"><div><h1>Dinheiro</h1><p>Anote o que entra e o que sai</p></div><span class="sp"></span>${lvlPill()}</div>
  <div class="bal"><small>Saldo disponível</small><h2>${brl(balance())}</h2><div class="r"><button data-a="txin">＋ Entrada</button><button data-a="txout">－ Gasto</button></div></div>
  <section class="sec"><div class="sh"><h2>🐷 Cofrinhos</h2><button data-a="goalnew">+ Novo</button></div><div class="goals">${S.goals.map(g => { const p = Math.min(1, g.saved / g.target); return `<button class="goal" data-a="goal" data-id="${g.id}" style="--c:${g.color}"><span class="e">${g.emoji}</span><b>${esc(g.name)}</b><small>${brl(g.saved)} de ${brl(g.target)}</small><div class="pbar"><i style="width:${p * 100}%"></i></div><small>${p >= 1 ? '🎉 Conseguiu!' : Math.round(p * 100) + '%'}</small></button>`; }).join('')}<button class="goal new" data-a="goalnew"><span style="font-size:26px">＋</span>Juntar para algo</button></div></section>
  <div class="mon"><button data-a="mprev">‹</button><b>${MES[D.getMonth()]} ${D.getFullYear()}</b><button data-a="mnext" ${mOff >= 0 ? 'disabled style="opacity:.3"' : ''}>›</button></div>
  <div class="mini"><div class="mc"><small>Entrou</small><b class="in">${brl(inn)}</b></div><div class="mc"><small>Saiu</small><b class="out">${brl(out)}</b></div></div>`;
  const cats = {}; mt.filter(t => t.type === 'out').forEach(t => cats[t.cat] = (cats[t.cat] || 0) + t.amount);
  const ce = Object.entries(cats).sort((a, b) => b[1] - a[1]);
  if (ce.length) { const r = 48, C = 2 * Math.PI * r; let acc = 0; const col = c => CATC[Math.max(0, CAT_OUT.findIndex(x => x[1] === c))];
    o += `<section class="sec"><div class="sh"><h2>Para onde foi</h2></div><div class="card donut"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="${r}" fill="none" stroke="var(--card2)" stroke-width="16"/>${ce.map(([c, v]) => { const l = v / out * C, s = `<circle cx="60" cy="60" r="${r}" fill="none" stroke="${col(c)}" stroke-width="16" stroke-dasharray="${Math.max(0, l - 1.5)} ${C}" stroke-dashoffset="${-acc}"/>`; acc += l; return s; }).join('')}</svg>
      <div class="legend">${ce.slice(0, 6).map(([c, v]) => `<div><i style="background:${col(c)}"></i><span>${catOf({ type: 'out', cat: c })[0]} ${esc(c)}</span>${Math.round(v / out * 100)}%</div>`).join('')}</div></div></section>`; }
  const days = {}; mt.slice().sort((a, b) => b.date.localeCompare(a.date) || b.ts - a.ts).forEach(t => (days[t.date] = days[t.date] || []).push(t));
  o += `<section class="sec"><div class="sh"><h2>Movimentações</h2></div>${Object.keys(days).length ? Object.entries(days).map(([d, ts]) => `<div class="day">${daysTo(d) === 0 ? 'Hoje' : daysTo(d) === -1 ? 'Ontem' : DOWL[pd(d).getDay()] + ', ' + pd(d).getDate() + ' de ' + MES[pd(d).getMonth()]}</div><div class="list">${ts.map(txRow).join('')}</div>`).join('') : `<div class="card empty"><b>🧾</b>Nada anotado neste mês.<br>Use “＋ Entrada” e “－ Gasto” lá em cima.</div>`}</section>`;
  return o;
}
function txRow(t) {
  const sv = t.type === 'save' || t.type === 'unsave', g = sv && G(t.gid), c = sv ? [g ? g.emoji : '🐷', (t.type === 'save' ? 'Guardou em ' : 'Tirou de ') + (g ? g.name : 'cofrinho')] : catOf(t);
  const plus = t.type === 'in' || t.type === 'unsave';
  return `<button class="row" data-a="tx" data-id="${t.id}"><span class="ic">${c[0]}</span><span class="tx"><b>${esc(t.note || c[1])}</b><small>${esc(t.note ? c[1] : sv ? 'Cofrinho' : t.type === 'in' ? 'Entrada' : 'Gasto')}</small></span><span class="val ${plus ? 'in' : sv ? '' : 'out'}">${plus ? '+' : '−'} ${brl(t.amount)}</span></button>`;
}
function txForm(type) {
  let cat = (type === 'in' ? CAT_IN : CAT_OUT)[0][1];
  sheet(`<h3>${type === 'in' ? '💵 Nova entrada' : '🧾 Novo gasto'}</h3><p class="sub">${type === 'in' ? 'Dinheiro que você recebeu' : 'Dinheiro que você gastou'}</p>
    <input class="fld big" id="ta" inputmode="decimal" placeholder="R$ 0,00" autofocus>
    <span class="lbl">Categoria</span><div class="chips" id="tc">${(type === 'in' ? CAT_IN : CAT_OUT).map(c => `<button class="chip" data-c="${c[1]}" aria-pressed="${c[1] === cat}">${c[0]} ${c[1]}</button>`).join('')}</div>
    <span class="lbl">Descrição (opcional)</span><input class="fld" id="tn" maxlength="50" placeholder="${type === 'in' ? 'Ex.: mesada da vó' : 'Ex.: lanche na escola'}">
    <span class="lbl">Dia</span><input class="fld" id="td" type="date" value="${TODAY()}" max="${TODAY()}">
    <div class="brow"><button class="btn ghost" data-close>Cancelar</button><button class="btn" id="tok">Salvar</button></div>`, (sh, close) => {
    sh.querySelector('#tc').onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; cat = b.dataset.c; sh.querySelectorAll('#tc button').forEach(x => x.setAttribute('aria-pressed', x === b)); };
    sh.querySelector('#tok').onclick = () => { const a = num(sh.querySelector('#ta').value); if (!(a > 0)) { toast('Digite um valor'); sh.querySelector('#ta').focus(); return; }
      S.tx.push({ id: uid(), type, amount: Math.round(a * 100) / 100, cat, note: sh.querySelector('#tn').value.trim(), date: sh.querySelector('#td').value || TODAY(), ts: Date.now() }); save(); close(); mOff = 0; render(); gain(2, type === 'in' ? 'Entrada anotada' : 'Gasto anotado'); };
  });
}
function txMenu(id) {
  const t = S.tx.find(x => x.id === id); if (!t) return;
  sheet(`<div class="list" style="margin-bottom:8px">${txRow(t).replace('data-a="tx"', '')}</div><p class="sub">${pd(t.date).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</p><div class="acts">${act('del', '🗑️', 'Apagar', '', 'red')}</div>`, (sh, close) =>
    sh.addEventListener('click', e => { if (!e.target.closest('[data-x=del]')) return; close(); const g = G(t.gid); if (g && t.type === 'save') g.saved = Math.max(0, g.saved - t.amount); if (g && t.type === 'unsave') g.saved += t.amount; S.tx = S.tx.filter(x => x !== t); save(); render(); toast('Apagado'); }));
}
function goalForm(g) {
  const ed = !!g; g = g ? Object.assign({}, g) : { id: uid(), name: '', emoji: GEMO[0], target: 0, saved: 0, color: COLS[S.goals.length % COLS.length] };
  sheet(`<h3>${ed ? 'Editar cofrinho' : '🐷 Novo cofrinho'}</h3><p class="sub">Junte dinheiro para algo que você quer</p>
    <span class="lbl">Para quê?</span><input class="fld" id="gn" maxlength="30" placeholder="Ex.: Fone novo" value="${esc(g.name)}" autofocus>
    <span class="lbl">Quanto custa?</span><input class="fld" id="gt" inputmode="decimal" placeholder="R$ 0,00" value="${g.target ? String(g.target).replace('.', ',') : ''}">
    <span class="lbl">Ícone</span><div class="emos" id="ge">${GEMO.map(e => `<button data-e="${e}" aria-pressed="${e === g.emoji}">${e}</button>`).join('')}</div>
    <span class="lbl">Cor</span><div class="cols" id="gc">${COLS.map(c => `<button style="--c:${c}" data-c="${c}" aria-pressed="${c === g.color}"></button>`).join('')}</div>
    <div class="brow"><button class="btn ghost" data-close>Cancelar</button><button class="btn" id="gok">${ed ? 'Salvar' : 'Criar'}</button></div>`, (sh, close) => {
    sh.querySelector('#ge').onclick = e => { const b = e.target.closest('[data-e]'); if (!b) return; g.emoji = b.dataset.e; sh.querySelectorAll('#ge button').forEach(x => x.setAttribute('aria-pressed', x === b)); };
    sh.querySelector('#gc').onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; g.color = b.dataset.c; sh.querySelectorAll('#gc button').forEach(x => x.setAttribute('aria-pressed', x === b)); };
    sh.querySelector('#gok').onclick = () => { const n = sh.querySelector('#gn').value.trim(), t = num(sh.querySelector('#gt').value); if (!n) { toast('Dê um nome'); return; } if (!(t > 0)) { toast('Digite quanto custa'); return; }
      g.name = n; g.target = Math.round(t * 100) / 100; if (ed) Object.assign(G(g.id), g); else S.goals.push(g); save(); close(); render(); badges(); };
  });
}
function goalMenu(id) {
  const g = G(id); if (!g) return; const p = Math.min(1, g.saved / g.target), falta = Math.max(0, g.target - g.saved);
  sheet(`<div style="text-align:center"><div style="position:relative;width:130px;height:130px;margin:6px auto 10px"><div style="transform:rotate(-90deg)">${ring(p, 130, 12, g.color, 'var(--card2)')}</div><b style="position:absolute;inset:0;display:grid;place-items:center;font-size:46px">${g.emoji}</b></div>
    <h3>${esc(g.name)}</h3><p class="sub">${brl(g.saved)} de ${brl(g.target)} · ${p >= 1 ? '🎉 Meta alcançada!' : 'faltam ' + brl(falta)}</p></div>
    <input class="fld big" id="ga" inputmode="decimal" placeholder="R$ 0,00">
    <div class="brow" style="margin-top:10px"><button class="btn ghost" id="gout">－ Tirar</button><button class="btn" id="gin">＋ Guardar</button></div>
    <p class="sub" style="margin:10px 2px 0;text-align:center">O dinheiro guardado sai do seu saldo e vai para o cofrinho.</p>
    <div class="acts" style="margin-top:8px">${act('edit', '✏️', 'Editar cofrinho')}${act('del', '🗑️', 'Apagar cofrinho', g.saved ? 'O dinheiro volta para o saldo' : '', 'red')}</div>`, (sh, close) => {
    const mv = type => { const a = num(sh.querySelector('#ga').value); if (!(a > 0)) { toast('Digite um valor'); sh.querySelector('#ga').focus(); return; }
      if (type === 'unsave' && a > g.saved + 1e-9) { toast(`Só tem ${brl(g.saved)} aqui`); return; }
      const was = g.saved >= g.target; g.saved = Math.round((g.saved + (type === 'save' ? a : -a)) * 100) / 100;
      S.tx.push({ id: uid(), type, gid: g.id, amount: Math.round(a * 100) / 100, cat: 'Cofrinho', note: '', date: TODAY(), ts: Date.now() }); save(); close(); render();
      if (!was && g.saved >= g.target) { confetti(); toast(`🎉 Você juntou para ${g.name}!`); gain(30); } else if (type === 'save') gain(5, 'Guardou dinheiro'); badges(); };
    sh.querySelector('#gin').onclick = () => mv('save'); sh.querySelector('#gout').onclick = () => mv('unsave');
    sh.addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (!b) return; close();
      if (b.dataset.x === 'edit') setTimeout(() => goalForm(g), 50);
      if (b.dataset.x === 'del') setTimeout(() => confirmBox('Apagar cofrinho?', g.saved ? `${brl(g.saved)} voltam para o seu saldo.` : 'Ele será apagado.', 'Apagar', () => { if (g.saved) S.tx.push({ id: uid(), type: 'unsave', gid: g.id, amount: g.saved, cat: 'Cofrinho', note: 'Cofrinho ' + g.name + ' apagado', date: TODAY(), ts: Date.now() }); S.goals = S.goals.filter(x => x !== g); save(); render(); }), 50); });
  });
}

/* ---------- ESCOLA ---------- */
let eTab = 'horario', eDay = (() => { const d = new Date().getDay(); return d === 0 ? 1 : d; })();
function vEscola() {
  let o = `<div class="top"><div><h1>Escola</h1><p>Aulas, provas e notas</p></div><span class="sp"></span>${lvlPill()}</div>
  <div class="seg">${[['horario', '🏫 Horário'], ['provas', '📝 Provas'], ['notas', '📊 Notas']].map(([k, l]) => `<button data-a="etab" data-id="${k}" aria-pressed="${eTab === k}">${l}</button>`).join('')}</div>`;
  if (eTab === 'horario') {
    const wd = new Date().getDay(), cl = S.classes.filter(c => c.day === eDay).sort((a, b) => toMin(a.start) - toMin(b.start));
    o += `<div class="days">${[1, 2, 3, 4, 5, 6].map(d => `<button data-a="eday" data-id="${d}" aria-pressed="${d === eDay}">${DOW[d]}<small>${S.classes.filter(c => c.day === d).length || '–'}${d === wd ? ' · hoje' : ''}</small></button>`).join('')}</div>`;
    o += cl.length ? `<div class="list">${cl.map(c => { const s = SB(c.sid); return `<div class="cls"><div class="tm">${c.start}<small>${c.end}</small></div><button class="row" data-a="cls" data-id="${c.id}" style="--c:${s.color}"><span class="ic">${s.emoji}</span><span class="tx"><b>${esc(s.name)}</b><small>${c.room ? esc(c.room) : 'Toque para opções'}</small></span></button></div>`; }).join('')}</div>` : `<div class="card empty"><b>🏫</b>Nenhuma aula na ${DOWL[eDay]}.<br>Adicione suas aulas para ver o horário aqui.</div>`;
    o += `<div class="brow"><button class="btn" data-a="clsnew">+ Adicionar aula</button></div>`;
  } else if (eTab === 'provas') {
    const up = S.exams.filter(e => !e.done && daysTo(e.date) >= 0).sort((a, b) => a.date.localeCompare(b.date)), late = S.exams.filter(e => !e.done && daysTo(e.date) < 0), dn = S.exams.filter(e => e.done).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 12);
    const row = e => { const s = SB(e.sid), n = daysTo(e.date), K = KINDS[e.kind] || KINDS.prova; return `<button class="row ${e.done ? 'done' : ''}" data-a="exam" data-id="${e.id}" style="border-left:5px solid ${s.color}"><span class="ic">${K[0]}</span><span class="tx"><b>${esc(e.title || K[1])}</b><small>${esc(s.name)} · ${pd(e.date).toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' })}</small></span>${e.done ? '<span class="cd">✓ Feito</span>' : `<span class="cd ${n <= 1 ? 'hot' : n <= 4 ? 'warm' : ''}">${n < 0 ? 'Atrasado' : n === 0 ? '<b>Hoje</b>' : n === 1 ? '<b>Amanhã</b>' : `<b>${n}</b>dias`}</span>`}</button>`; };
    o += `<div class="brow" style="margin-top:14px"><button class="btn" data-a="examnew">+ Prova ou trabalho</button></div>`;
    if (late.length) o += `<section class="sec"><div class="sh"><h2>⚠️ Atrasados</h2></div><div class="list">${late.map(row).join('')}</div></section>`;
    o += `<section class="sec"><div class="sh"><h2>Próximos</h2></div>${up.length ? `<div class="list">${up.map(row).join('')}</div>` : `<div class="card empty"><b>📝</b>Nada marcado. Que tranquilidade!</div>`}</section>`;
    if (dn.length) o += `<section class="sec"><div class="sh"><h2>Concluídos</h2></div><div class="list">${dn.map(row).join('')}</div></section>`;
  } else {
    const subs = S.subs.filter(s => S.grades.some(g => g.sid === s.id)), all = subs.map(s => avgOf(s.id)), ga = all.length ? all.reduce((a, b) => a + b, 0) / all.length : null;
    o += `<div class="mini" style="margin-top:14px"><div class="mc"><small>Média geral</small><b class="${avgCls(ga)}">${ga == null ? '—' : ga.toFixed(1).replace('.', ',')}</b></div><div class="mc"><small>Notas lançadas</small><b>${S.grades.length}</b></div></div>`;
    o += `<section class="sec"><div class="sh"><h2>Por matéria</h2></div>${subs.length ? `<div class="list">${subs.map(s => { const a = avgOf(s.id), n = S.grades.filter(g => g.sid === s.id).length; return `<button class="row" data-a="subj" data-id="${s.id}" style="border-left:5px solid ${s.color}"><span class="ic">${s.emoji}</span><span class="tx"><b>${esc(s.name)}</b><small>${plural(n, 'nota', 'notas')}${a < 6 ? ' · precisa de atenção' : ''}</small></span><span class="avg ${avgCls(a)}">${a.toFixed(1).replace('.', ',')}</span></button>`; }).join('')}</div>` : `<div class="card empty"><b>📊</b>Lance suas notas e o Rumo calcula a média de cada matéria.</div>`}</section>
    <div class="brow"><button class="btn" data-a="gradenew">+ Lançar nota</button></div>`;
  }
  return o;
}
function subjPick(sel) {
  return `<span class="lbl">Matéria</span>${S.subs.length ? `<div class="chips" id="sp">${S.subs.map(s => `<button class="chip" data-s="${s.id}" aria-pressed="${s.id === sel}">${s.emoji} ${esc(s.name)}</button>`).join('')}</div>` : ''}<input class="fld" id="spn" style="margin-top:8px" maxlength="24" placeholder="${S.subs.length ? 'Ou digite uma nova matéria' : 'Ex.: Matemática'}">`;
}
function subjBind(sh, sel) {
  let cur = sel || null; const sp = sh.querySelector('#sp');
  if (sp) sp.onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; cur = b.dataset.s; sp.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); sh.querySelector('#spn').value = ''; };
  sh.querySelector('#spn').oninput = () => { if (sp) sp.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', false)); cur = null; };
  return () => { const t = sh.querySelector('#spn').value.trim(); if (t) return subByName(t).id; return cur; };
}
function clsForm() {
  const days = new Set([eDay]);
  sheet(`<h3>🏫 Nova aula</h3>${subjPick()}
    <span class="lbl">Dias da semana</span><div class="dsel" id="cd">${[1, 2, 3, 4, 5, 6].map(d => `<button data-d="${d}" aria-pressed="${days.has(d)}">${DOW[d]}</button>`).join('')}</div>
    <div class="two"><div><span class="lbl">Começa</span><input class="fld" id="cs" type="time" value="07:00"></div><div><span class="lbl">Termina</span><input class="fld" id="ce" type="time" value="07:50"></div></div>
    <span class="lbl">Sala ou professor (opcional)</span><input class="fld" id="cr" maxlength="30" placeholder="Ex.: Sala 12 · Prof. Ana">
    <div class="brow"><button class="btn ghost" data-close>Cancelar</button><button class="btn" id="cok">Adicionar</button></div>`, (sh, close) => {
    const getS = subjBind(sh);
    sh.querySelector('#cd').onclick = e => { const b = e.target.closest('[data-d]'); if (!b) return; const d = +b.dataset.d; days.has(d) ? days.delete(d) : days.add(d); b.setAttribute('aria-pressed', days.has(d)); };
    sh.querySelector('#cs').onchange = e => { const m = toMin(e.target.value) + 50; sh.querySelector('#ce').value = `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`; };
    sh.querySelector('#cok').onclick = () => { const sid = getS(); if (!sid) { toast('Escolha ou digite a matéria'); return; } if (!days.size) { toast('Escolha um dia'); return; }
      const st = sh.querySelector('#cs').value, en = sh.querySelector('#ce').value; if (toMin(en) <= toMin(st)) { toast('O fim precisa ser depois do começo'); return; }
      for (const d of days) S.classes.push({ id: uid(), sid, day: d, start: st, end: en, room: sh.querySelector('#cr').value.trim() }); save(); close(); render(); toast('Aula adicionada 🏫'); };
  });
}
function clsMenu(id) {
  const c = S.classes.find(x => x.id === id); if (!c) return; const s = SB(c.sid);
  sheet(`<h3>${s.emoji} ${esc(s.name)}</h3><p class="sub">${DOWL[c.day]} · ${c.start} às ${c.end}${c.room ? ' · ' + esc(c.room) : ''}</p><div class="acts">${act('exam', '📝', 'Marcar prova desta matéria')}${act('grade', '📊', 'Lançar nota desta matéria')}${act('del', '🗑️', 'Tirar esta aula', '', 'red')}</div>`, (sh, close) =>
    sh.addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (!b) return; close(); const x = b.dataset.x;
      if (x === 'del') { S.classes = S.classes.filter(z => z !== c); save(); render(); toast('Aula removida'); }
      if (x === 'exam') setTimeout(() => examForm(c.sid), 50); if (x === 'grade') setTimeout(() => gradeForm(c.sid), 50); }));
}
function examForm(sid) {
  let kind = 'prova';
  sheet(`<h3>📝 Prova ou trabalho</h3><span class="lbl">Tipo</span><div class="chips" id="ek">${Object.entries(KINDS).map(([k, v]) => `<button class="chip" data-k="${k}" aria-pressed="${k === kind}">${v[0]} ${v[1]}</button>`).join('')}</div>
    ${subjPick(sid)}<span class="lbl">Sobre o quê? (opcional)</span><input class="fld" id="et" maxlength="50" placeholder="Ex.: Frações e porcentagem">
    <span class="lbl">Data</span><input class="fld" id="ed" type="date" value="${dk(addD(new Date(), 7))}" min="${TODAY()}">
    <div class="brow"><button class="btn ghost" data-close>Cancelar</button><button class="btn" id="eok">Marcar</button></div>`, (sh, close) => {
    const getS = subjBind(sh, sid);
    sh.querySelector('#ek').onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; kind = b.dataset.k; sh.querySelectorAll('#ek button').forEach(x => x.setAttribute('aria-pressed', x === b)); };
    sh.querySelector('#eok').onclick = () => { const s = getS(); if (!s) { toast('Escolha ou digite a matéria'); return; } const d = sh.querySelector('#ed').value; if (!d) { toast('Escolha a data'); return; }
      S.exams.push({ id: uid(), sid: s, kind, title: sh.querySelector('#et').value.trim(), date: d, done: false }); save(); close(); eTab = 'provas'; if (tab === 'escola') render(); toast(`📅 Marcado para daqui ${plural(daysTo(d), 'dia', 'dias')}`); };
  });
}
function examMenu(id) {
  const e = S.exams.find(x => x.id === id); if (!e) return; const s = SB(e.sid), K = KINDS[e.kind] || KINDS.prova;
  sheet(`<h3>${K[0]} ${esc(e.title || K[1])}</h3><p class="sub">${esc(s.name)} · ${pd(e.date).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</p><div class="acts">${act('done', e.done ? '↩️' : '✅', e.done ? 'Desmarcar como feito' : 'Já fiz!', e.done ? '' : '+15 XP')}${e.kind === 'prova' ? act('grade', '📊', 'Lançar a nota') : ''}${act('study', '📚', 'Criar tarefa de estudar', 'Vai para as tarefas de hoje')}${act('del', '🗑️', 'Apagar', '', 'red')}</div>`, (sh, close) =>
    sh.addEventListener('click', ev => { const b = ev.target.closest('[data-x]'); if (!b) return; close(); const x = b.dataset.x;
      if (x === 'done') { e.done = !e.done; save(); render(); if (e.done) { gain(15, 'Missão cumprida'); badges(); } }
      if (x === 'grade') setTimeout(() => gradeForm(e.sid, e.title || K[1]), 50);
      if (x === 'study') { S.todos.push({ id: uid(), text: `Estudar ${s.name}${e.title ? ': ' + e.title : ''}`, done: false, date: TODAY() }); save(); toast('📚 Tarefa criada em Hoje'); }
      if (x === 'del') { S.exams = S.exams.filter(z => z !== e); save(); render(); toast('Apagado'); } }));
}
function gradeForm(sid, label) {
  sheet(`<h3>📊 Lançar nota</h3>${subjPick(sid)}
    <div class="two"><div><span class="lbl">Nota</span><input class="fld big" id="gv" inputmode="decimal" placeholder="8,5" autofocus></div><div><span class="lbl">Vale</span><input class="fld big" id="gm" inputmode="decimal" value="10"></div></div>
    <span class="lbl">Do quê? (opcional)</span><input class="fld" id="gl" maxlength="40" placeholder="Ex.: Prova 1º bimestre" value="${esc(label || '')}">
    <div class="brow"><button class="btn ghost" data-close>Cancelar</button><button class="btn" id="gok">Salvar</button></div>`, (sh, close) => {
    const getS = subjBind(sh, sid);
    sh.querySelector('#gok').onclick = () => { const s = getS(), v = num(sh.querySelector('#gv').value), m = num(sh.querySelector('#gm').value) || 10; if (!s) { toast('Escolha ou digite a matéria'); return; } if (!(v >= 0) || v > m) { toast(`Digite uma nota de 0 a ${String(m).replace('.', ',')}`); return; }
      S.grades.push({ id: uid(), sid: s, v, max: m, label: sh.querySelector('#gl').value.trim(), date: TODAY() }); save(); close(); eTab = 'notas'; if (tab === 'escola') render(); if (v >= m) { confetti(); toast('💯 Nota máxima!'); } else toast('Nota salva'); badges(); };
  });
}
function subjMenu(id) {
  const s = SB(id), gs = S.grades.filter(g => g.sid === id), a = avgOf(id);
  sheet(`<div style="display:flex;align-items:center;gap:12px"><span class="ic" style="width:52px;height:52px;border-radius:16px;display:grid;place-items:center;font-size:26px;background:color-mix(in srgb,${s.color} 22%,transparent)">${s.emoji}</span><div style="flex:1"><h3 style="margin:0">${esc(s.name)}</h3><p class="sub" style="margin:2px 0 0">Média</p></div><span class="avg ${avgCls(a)}" style="font-size:30px">${a == null ? '—' : a.toFixed(1).replace('.', ',')}</span></div>
    <div class="list" style="margin-top:14px">${gs.map(g => `<div class="row"><span class="tx"><b>${esc(g.label || 'Nota')}</b><small>${pd(g.date || TODAY()).toLocaleDateString('pt-BR')}</small></span><span class="val ${avgCls(g.v / (g.max || 10) * 10)}">${String(g.v).replace('.', ',')}<small style="color:var(--ink3)">/${String(g.max || 10).replace('.', ',')}</small></span><button class="x" data-del="${g.id}" style="color:var(--ink3);font-size:20px;padding:0 6px" aria-label="Apagar">×</button></div>`).join('')}</div>
    ${a != null && a < 7 ? `<p class="sub" style="margin-top:12px">💡 Para chegar na média 7 você precisa de ${(() => { const w = gs.length; const need = 7 * (w + 1) - a * w; return need > 10 ? 'mais de uma nota boa' : 'tirar ' + need.toFixed(1).replace('.', ',') + ' na próxima'; })()}.</p>` : ''}
    <div class="brow"><button class="btn ghost" data-close>Fechar</button><button class="btn" id="sadd">+ Nota</button></div>`, (sh, close) => {
    sh.addEventListener('click', e => { const d = e.target.closest('[data-del]'); if (d) { S.grades = S.grades.filter(g => g.id !== d.dataset.del); save(); close(); render(); setTimeout(() => S.grades.some(g => g.sid === id) && subjMenu(id), 50); } });
    sh.querySelector('#sadd').onclick = () => { close(); setTimeout(() => gradeForm(id), 50); };
  });
}

/* ---------- EU ---------- */
function vEu() {
  const L = lvlOf(S.xp), a = lvlBase(L), b = lvlBase(L + 1), now = new Date();
  const doneTot = S.habits.reduce((s, h) => s + Object.keys(h.log).filter(k => doneOn(h, k)).length, 0), bs = Math.max(0, ...S.habits.map(best));
  const got = BADGES.filter(x => S.badges[x[0]] || (x[0] === 'perfect' && S.badges.perfect)).length;
  let o = `<div class="card prof"><span class="av">${S.avatar}</span><div style="flex:1;min-width:0"><h1>${esc(S.name || 'Você')}</h1><p style="margin:2px 0 0;color:var(--ink2);font-weight:700;font-size:14px">Nível ${L} · ${S.xp} XP</p>
    <div class="xpb"><small><span>Nível ${L}</span><span>${b - S.xp} XP para o ${L + 1}</span></small><div class="pbar"><i style="width:${(S.xp - a) / (b - a) * 100}%"></i></div></div></div><button class="ib" data-a="profile" aria-label="Editar perfil" style="font-size:20px;align-self:flex-start">✏️</button></div>
  <div class="stats"><div class="stat"><b>${doneTot}</b><small>Hábitos feitos</small></div><div class="stat"><b class="fire">${bs}</b><small>Recorde 🔥</small></div><div class="stat"><b>${S.doneCount || 0}</b><small>Tarefas feitas</small></div></div>
  <section class="sec"><div class="sh"><h2>Conquistas</h2><span style="color:var(--ink3);font-weight:800;font-size:13px">${got}/${BADGES.length}</span></div><div class="badges">${BADGES.map(([k, e, n]) => `<div class="bdg ${S.badges[k] || (k === 'perfect' && S.badges.perfect) ? '' : 'off'}"><span>${e}</span><small>${n}</small></div>`).join('')}</div></section>
  <section class="sec"><div class="sh"><h2>Humor de ${MES[now.getMonth()]}</h2></div><div class="card">${monthCal(now.getFullYear(), now.getMonth(), (d, n) => { const v = S.moods[dk(d)]; return v != null ? `<span class="d m" title="${MOODS[v][1]}">${MOODS[v][0]}</span>` : `<span class="d ${dk(d) === TODAY() ? 't' : ''}">${n}</span>`; })}</div></section>
  <section class="sec"><div class="sh"><h2>Aparência</h2></div><div class="card"><div class="toggle">${[['dark', '🌙 Escuro'], ['light', '☀️ Claro'], ['auto', '📱 Auto']].map(([k, l]) => `<button data-a="theme" data-id="${k}" aria-pressed="${S.theme === k}">${l}</button>`).join('')}</div>
    <div class="cols" style="margin-top:14px;justify-content:space-between">${ACCS.map((c, i) => `<button data-a="acc" data-id="${i}" style="--c:${c[0]};background:linear-gradient(135deg,${c[0]},${c[1]})" aria-pressed="${S.acc === i}" aria-label="Cor ${i + 1}"></button>`).join('')}</div></div></section>
  <section class="sec"><div class="sh"><h2>Seus dados</h2></div><div class="card acts" style="padding:6px">${act('bk', '💾', 'Fazer backup', 'Salva um arquivo com tudo (mande para o Drive)')}${act('rs', '📥', 'Restaurar backup', 'Abrir um arquivo de backup do Rumo')}${act('wipe', '🧨', 'Apagar tudo e recomeçar', '', 'red')}</div></section>
  <p class="foot">Rumo · Criado por Daniel Loquetti<br>Tudo fica salvo neste aparelho, sem anúncios.</p>`;
  return o;
}
function profileForm() {
  let av = S.avatar;
  sheet(`<h3>Seu perfil</h3><span class="lbl">Nome</span><input class="fld" id="pn" maxlength="24" value="${esc(S.name)}"><span class="lbl">Avatar</span><div class="emos" id="pa">${['😎', '🦊', '🐼', '🦁', '🐸', '🐱', '🐶', '🦄', '🐲', '🤖', '👾', '🦅', '🐺', '🐧', '🌟', '⚡', '🔥', '🎮', '⚽', '🎧'].map(a => `<button data-av="${a}" aria-pressed="${a === av}">${a}</button>`).join('')}</div><div class="brow"><button class="btn ghost" data-close>Cancelar</button><button class="btn" id="pok">Salvar</button></div>`, (sh, close) => {
    sh.querySelector('#pa').onclick = e => { const b = e.target.closest('[data-av]'); if (!b) return; av = b.dataset.av; sh.querySelectorAll('#pa button').forEach(x => x.setAttribute('aria-pressed', x === b)); };
    sh.querySelector('#pok').onclick = () => { S.name = sh.querySelector('#pn').value.trim(); S.avatar = av; save(); close(); render(); };
  });
}
async function backup() {
  const json = JSON.stringify(Object.assign({ app: 'rumo', saved: Date.now() }, S)), name = `rumo-backup-${TODAY()}.json`, file = new File([json], name, { type: 'application/json' });
  try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Backup do Rumo' }); toast('Backup pronto ✅'); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); toast('Backup baixado ✅');
}
function restore() {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json';
  inp.onchange = async () => { const f = inp.files[0]; if (!f) return; try { const d = JSON.parse(await f.text()); if (d.app !== 'rumo' || !Array.isArray(d.habits)) throw 0;
    confirmBox('Restaurar backup?', `Do dia ${new Date(d.saved).toLocaleDateString('pt-BR')}. O que está no app agora será trocado por ele.`, 'Restaurar', () => { delete d.app; delete d.saved; S = Object.assign(blank(), d); save(); applyTheme(); render(true); toast('Backup restaurado ✅'); }); } catch (e) { toast('Esse arquivo não é um backup do Rumo'); } };
  inp.click();
}

/* ---------- ações ---------- */
const A = {
  goeu: () => go('eu'), gomoney: () => go('dinheiro'), goexam: () => { eTab = 'provas'; go('escola'); render(); }, goclass: () => { eTab = 'horario'; eDay = new Date().getDay() || 1; go('escola'); render(); },
  habnew: () => habForm(), habopen: id => habDetail(id),
  habtog: id => { const h = H(id); setHab(h, doneOn(h, TODAY()) ? 0 : 1); },
  habplus: id => { const h = H(id); setHab(h, (h.log[TODAY()] || 0) + 1); }, habminus: id => { const h = H(id); setHab(h, (h.log[TODAY()] || 0) - 1); },
  mood: i => { const k = TODAY(), first = S.moods[k] == null; S.moods[k] = +i; save(); render(); if (first) gain(3, 'Humor anotado'); badges(); },
  todo: id => { const t = S.todos.find(x => x.id === id); if (!t) return; t.done = !t.done; t.doneAt = t.done ? TODAY() : null; S.doneCount = Math.max(0, (S.doneCount || 0) + (t.done ? 1 : -1)); save(); render(); gain(t.done ? 5 : -5, t.done ? 'Tarefa feita' : ''); badges(); },
  todel: id => { S.todos = S.todos.filter(x => x.id !== id); save(); render(); },
  txin: () => txForm('in'), txout: () => txForm('out'), tx: id => txMenu(id), mprev: () => { mOff--; render(); }, mnext: () => { if (mOff < 0) { mOff++; render(); } },
  goalnew: () => goalForm(), goal: id => goalMenu(id),
  etab: k => { eTab = k; render(); }, eday: d => { eDay = +d; render(); }, clsnew: () => clsForm(), cls: id => clsMenu(id), examnew: () => examForm(), exam: id => examMenu(id), gradenew: () => gradeForm(), subj: id => subjMenu(id),
  profile: profileForm, theme: k => { S.theme = k; save(); applyTheme(); render(); }, acc: i => { S.acc = +i; save(); applyTheme(); render(); }
};
document.addEventListener('click', e => {
  const x = e.target.closest('#main [data-x]'); if (x) { ({ bk: backup, rs: restore, wipe: () => confirmBox('Apagar tudo?', 'Hábitos, tarefas, dinheiro, escola e conquistas serão apagados deste aparelho. Faça um backup antes se quiser guardar.', 'Apagar tudo', () => { localStorage.removeItem(KEY); S = blank(); save(); applyTheme(); tab = 'hoje'; render(true); }) })[x.dataset.x]?.(); return; }
  const b = e.target.closest('#main [data-a]'); if (!b) return; const f = A[b.dataset.a]; if (f) f(b.dataset.id);
});
document.addEventListener('submit', e => { if (e.target.id !== 'tdf') return; e.preventDefault(); const i = $('#tdi'), t = i.value.trim(); if (!t) return; S.todos.push({ id: uid(), text: t, done: false, date: TODAY() }); save(); render(); const n = $('#tdi'); n && n.focus(); });

/* ---------- arrumação e início ---------- */
(() => { const lim = dk(addD(new Date(), -45)); S.todos = S.todos.filter(t => !t.done || (t.doneAt || t.date) >= lim); })();
let lastDay = TODAY();
document.addEventListener('visibilitychange', () => { if (!document.hidden && TODAY() !== lastDay) { lastDay = TODAY(); render(); } });
setInterval(() => { if (TODAY() !== lastDay) { lastDay = TODAY(); render(); } }, 60000);
applyTheme(); render(); badges();
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
})();

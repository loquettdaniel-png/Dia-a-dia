/* StudyCode · estado, XP, medalhas, sons e textos */
(function () {
  const KEY = 'studycode';
  const today = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const DEF = () => ({ v: 1, name: '', av: '🦊', first: 'py', started: today(), xp: 0, days: {}, done: {}, ex: {}, mistakes: {}, cfg: { theme: 'dark', fs: 16, cfs: 14, autoClose: true, sound: true, vib: true }, snippets: [], pg: { lang: 'py', code: {}, input: {} }, badges: {}, last: '', daily: {}, dailyN: 0, runs: 0, fixed: 0, perfectRun: 0, certs: {} });
  let S;
  try { S = Object.assign(DEF(), JSON.parse(localStorage.getItem(KEY) || '{}')); S.cfg = Object.assign(DEF().cfg, S.cfg); } catch (e) { S = DEF(); }
  if (S.last === 'zelt') S.last = S.first; if (S.first === 'zelt') S.first = 'js'; // a Zelt saiu do app
  // uma vez: tira os emojis do código guardado dos exercícios (os exercícios não usam mais emojis)
  if (!S.noEmo) { const E = /[ \t]?[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{2300}-\u{23FF}\u{FE0F}\u{200D}\u{20E3}]+/gu; for (const k in S.ex) if (S.ex[k] && typeof S.ex[k].code === 'string') S.ex[k].code = S.ex[k].code.replace(E, ''); S.noEmo = 1; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  let saveT = 0;
  const save = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('⚠️ Sem espaço para salvar'); } }, 120); };
  const saveNow = () => { clearTimeout(saveT); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  addEventListener('pagehide', saveNow); document.addEventListener('visibilitychange', () => document.hidden && saveNow());

  const COURSES = {}, ORDER = [];
  function course(c) {
    COURSES[c.id] = c; ORDER.push(c.id); c.all = [];
    c.modules.forEach((m, mi) => { m.course = c.id; m.i = mi; m.lessons.forEach((l, li) => { l.course = c.id; l.mod = m; l.mi = mi; l.li = li; l.gi = c.all.length; c.all.push(l); l.steps.forEach((s, si) => { s.key = l.id + ':' + si; s.lesson = l; }); }); });
  }


  /* --- leitor das aulas (arquivos content/*.txt) --- */
  function parseCourse(txt) {
    const lines = txt.replace(/\r/g, '').split('\n'); const C = { modules: [], glossary: [], cheat: [] };
    let mod = null, les = null, step = null, field = null, buf = [], test = null;
    const trim = a => { while (a.length && !a[a.length - 1].trim()) a.pop(); while (a.length && !a[0].trim()) a.shift(); return a.join('\n'); };
    const flush = () => {
      if (!field) return; const v = trim(buf.slice()); buf = [];
      const [kind, target] = field; field = null;
      if (kind === 'note') les.note = v;
      else if (kind === 'glossary') v.split('\n').forEach(l => { const i = l.indexOf('::'); if (i > 0) C.glossary.push([l.slice(0, i).trim(), l.slice(i + 2).trim()]); });
      else if (kind === 'cheat') C.cheat.push([target, v]);
      else if (kind === 'exp') step.exp = v;
      else if (kind === 'quiz') {
        const q = [], o = []; let a = -1, why = '';
        v.split('\n').forEach(l => { let m; if ((m = l.match(/^\((x| )\) (.*)$/))) { if (m[1] === 'x') a = o.length; o.push(m[2]); } else if ((m = l.match(/^\?\? ?(.*)$/))) why += (why ? ' ' : '') + m[1]; else q.push(l); });
        step.quiz = trim(q); step.o = o; step.a = a; step.why = why;
      }
      else if (kind === 'ex') step.ex = v;
      else if (kind === 'code') step.code = v;
      else if (kind === 'sol') step.sol = v;
      else if (kind === 'out') step.out = v;
      else if (kind === 'in') step.in = v.split('\n');
      else if (kind === 'test') {
        const t = { in: [], out: null }; const ls = v.split('\n'); let oi = -1;
        ls.forEach((l, i) => { if (oi >= 0) return; if (l.startsWith('in:')) { const v = l.slice(3).replace(/^ /, ''); t.in = v.length ? v.split('|') : []; } else if (l.startsWith('add:')) t.add = (t.add ? t.add + '\n' : '') + l.slice(4).trim(); else if (l.startsWith('out:')) oi = i; });
        if (oi >= 0) t.out = ls.slice(oi + 1).join('\n');
        (step.tests = step.tests || []).push(t);
      }
    };
    const newStep = o => { step = o; les.steps.push(step); };
    for (const line of lines) {
      const m = line.match(/^::(\w+)\s*(.*)$/);
      if (!m) { if (field) buf.push(line); continue; }
      flush(); const [, d, rest] = m, parts = rest.split('|').map(x => x.trim());
      switch (d) {
        case 'course': C.id = parts[0]; C.name = parts[1]; C.short = parts[2] || parts[1]; break;
        case 'tag': C.tag = rest; break; case 'why': C.why = rest; break; case 'desc': C.desc = rest; break;
        case 'glossary': field = ['glossary']; break;
        case 'cheat': field = ['cheat', rest]; break;
        case 'module': mod = { e: parts[0], t: parts[1], lv: parts[2] || '', lessons: [] }; C.modules.push(mod); break;
        case 'lesson': les = { id: parts[0], t: parts[1], d: parts[2] || '', proj: parts[3] === 'proj', steps: [] }; mod.lessons.push(les); break;
        case 'note': field = ['note']; break;
        case 'exp': newStep({ t: rest || '' }); field = ['exp']; break;
        case 'quiz': newStep({}); field = ['quiz']; break;
        case 'ex': newStep({ t: rest || '', proj: les.proj }); field = ['ex']; break;
        case 'code': case 'sol': case 'out': case 'in': case 'test': field = [d]; break;
        case 'hint': (step.hint = step.hint || []).push(rest); break;
        case 'need': case 'ban': { const i = rest.indexOf(' :: '); (step[d] = step[d] || []).push([rest.slice(0, i).trim(), rest.slice(i + 4).trim()]); break; }
        case 'web': step.web = true; break;
        case 'html': step.html = true; break;
        case 'check': { const i = rest.lastIndexOf(' :: '); (step.checks = step.checks || []).push([rest.slice(0, i).trim(), rest.slice(i + 4).trim()]); break; }
        case 'free': step.free = true; break;
        case 'after': step.after = rest; break;
        case 'why': step.solWhy = rest; break;
        case 'min': les.min = +rest; break;
      }
    }
    flush();
    if (!C.tests) C.modules.forEach(mo => mo.lessons.forEach(l => l.steps.forEach(st => { if (st.ex != null && st.out != null && st.tests) st.tests.unshift({ in: st.in || [], out: st.out }); })));
    return C;
  }
  const ready = Promise.all(['py', 'js', 'lua', 'site'].map(id => fetch(`content/${id}.txt`).then(r => r.text()))).then(ts => ts.forEach(t => course(parseCourse(t))));

  /* --- XP, nível, sequência --- */
  const lvlOf = xp => Math.floor(Math.sqrt(xp / 60)) + 1;
  const xpFor = n => 60 * (n - 1) * (n - 1);
  const TITLES = [[1, 'Iniciante'], [3, 'Aprendiz'], [5, 'Programador Júnior'], [8, 'Programador'], [12, 'Programador Sênior'], [16, 'Mestre do Código'], [22, 'Lenda do Código']];
  const titleOf = l => TITLES.filter(t => l >= t[0]).pop()[1];
  function streak() {
    let n = 0, d = new Date();
    if (!S.days[today(d)]) d.setDate(d.getDate() - 1);
    while (S.days[today(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function addXP(n) {
    if (!n) return; const before = lvlOf(S.xp);
    S.xp += n; S.days[today()] = (S.days[today()] || 0) + n; save();
    const after = lvlOf(S.xp);
    if (after > before) setTimeout(() => { sound('lvl'); toast(`⭐ Subiu para o nível ${after}! ${titleOf(after)}`); confetti(); }, 500);
    checkBadges();
  }

  /* --- medalhas --- */
  const BADGES = [
    ['first', '🎓', 'Primeira aula', 'Termine sua primeira aula'],
    ['run1', '▶️', 'Primeiro código', 'Rode um código no editor livre'],
    ['l10', '📚', '10 aulas', 'Termine 10 aulas'],
    ['l30', '🏛️', '30 aulas', 'Termine 30 aulas'],
    ['l60', '🚀', '60 aulas', 'Termine 60 aulas'],
    ['s3', '🔥', '3 dias seguidos', 'Estude 3 dias seguidos'],
    ['s7', '☄️', 'Uma semana', 'Estude 7 dias seguidos'],
    ['s30', '🌋', 'Um mês!', 'Estude 30 dias seguidos'],
    ['perf', '💎', 'De primeira', 'Acerte 10 exercícios de primeira'],
    ['bug', '🐛', 'Caçador de bugs', 'Conserte 10 erros nos seus códigos'],
    ['poly', '🌍', 'Poliglota', 'Faça aulas das 3 linguagens'],
    ['owl', '🦉', 'Coruja', 'Estude depois das 22h'],
    ['bird', '🐦', 'Madrugador', 'Estude antes das 7h'],
    ['dly', '📅', 'Desafiante', 'Faça 7 desafios do dia'],
    ['save', '💾', 'Colecionador', 'Salve 5 códigos seus'],
    ['lv5', '⭐', 'Nível 5', 'Chegue ao nível 5'],
    ['lv10', '🌟', 'Nível 10', 'Chegue ao nível 10'],
    ['xp1k', '⚡', '1000 XP', 'Junte 1000 XP'],
    ['js', '🟨', 'Mestre JS', 'Termine o curso de JavaScript'],
    ['py', '🐍', 'Mestre Python', 'Termine o curso de Python'],
    ['lua', '🌙', 'Mestre Lua', 'Termine o curso de Lua'],
  ];
  const doneIn = c => COURSES[c] ? COURSES[c].all.filter(l => S.done[l.id]).length : 0;
  function checkBadges() {
    const nd = Object.keys(S.done).length, st = streak(), lv = lvlOf(S.xp), h = new Date().getHours();
    const cond = {
      first: nd >= 1, run1: S.runs >= 1, l10: nd >= 10, l30: nd >= 30, l60: nd >= 60, s3: st >= 3, s7: st >= 7, s30: st >= 30,
      perf: S.perfectRun >= 10, bug: S.fixed >= 10, poly: ORDER.every(c => doneIn(c) > 0), owl: nd >= 1 && h >= 22 && S.days[today()], bird: nd >= 1 && h < 7 && S.days[today()],
      dly: S.dailyN >= 7, save: S.snippets.length >= 5, lv5: lv >= 5, lv10: lv >= 10, xp1k: S.xp >= 1000,
      js: COURSES.js && doneIn('js') === COURSES.js.all.length, py: COURSES.py && doneIn('py') === COURSES.py.all.length, lua: COURSES.lua && doneIn('lua') === COURSES.lua.all.length
    };
    for (const [id, e, n] of BADGES) if (cond[id] && !S.badges[id]) { S.badges[id] = Date.now(); save(); setTimeout(() => { sound('lvl'); toast(`${e} Medalha nova: ${n}!`); }, 1400); }
  }

  /* --- sons e vibração --- */
  let ac = null;
  function sound(kind) {
    if (!S.cfg.sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const notes = { ok: [[660, 0], [990, .09]], bad: [[220, 0], [180, .12]], tap: [[880, 0]], done: [[523, 0], [659, .1], [784, .2], [1047, .3]], lvl: [[784, 0], [988, .1], [1175, .2], [1568, .32]] }[kind] || [[600, 0]];
      notes.forEach(([f, t]) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = kind === 'bad' ? 'triangle' : 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, ac.currentTime + t); g.gain.linearRampToValueAtTime(.16, ac.currentTime + t + .015); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + t + (kind === 'tap' ? .08 : .25)); o.connect(g).connect(ac.destination); o.start(ac.currentTime + t); o.stop(ac.currentTime + t + .3); });
    } catch (e) {}
    if (S.cfg.vib && navigator.vibrate) try { navigator.vibrate(kind === 'bad' ? [40, 40, 40] : kind === 'tap' ? 8 : 20); } catch (e) {}
  }

  /* --- aviso --- */
  let tT = 0;
  function toast(msg) { const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(tT); tT = setTimeout(() => t.classList.remove('on'), 2600); }

  /* --- confete --- */
  function confetti() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = document.createElement('canvas'); c.id = 'confetti'; document.body.appendChild(c);
    const dpr = Math.min(2, devicePixelRatio || 1); c.width = innerWidth * dpr; c.height = innerHeight * dpr; const x = c.getContext('2d'); x.scale(dpr, dpr);
    const cols = ['#8b5cf6', '#06b6d4', '#facc15', '#22c55e', '#f472b6', '#fb923c', '#fff'];
    const P = Array.from({ length: 140 }, () => ({ x: innerWidth / 2 + (Math.random() - .5) * 80, y: innerHeight * .35, vx: (Math.random() - .5) * 14, vy: -Math.random() * 14 - 4, r: Math.random() * 6 + 4, a: Math.random() * 6, va: (Math.random() - .5) * .4, c: cols[Math.random() * cols.length | 0] }));
    let f = 0; (function loop() { x.clearRect(0, 0, innerWidth, innerHeight); P.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .35; p.vx *= .99; p.a += p.va; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; x.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); x.restore(); }); if (++f < 150) requestAnimationFrame(loop); else c.remove(); })();
  }

  /* --- mini-markdown das aulas --- */
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const inline = s => esc(s).replace(/`([^`]+)`/g, (a, c) => `<code class="i">${c}</code>`).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[\s(])_([^_]+)_(?=[\s.,!?)]|$)/g, '$1<em>$2</em>');
  let blockId = 0; const BLOCKS = {};
  function md(text, lang) {
    const lines = String(text).replace(/^\n+|\s+$/g, '').split('\n'); let h = '', i = 0;
    while (i < lines.length) {
      let l = lines[i];
      if (/^```/.test(l)) {
        const spec = l.slice(3).trim().split(/\s+/), bl = spec[0] || lang, flags = spec.slice(1); const buf = []; i++;
        while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]); i++;
        const code = buf.join('\n'), id = 'b' + (++blockId); BLOCKS[id] = { code, lang: bl, input: (flags.find(f => f.startsWith('in=')) || '').slice(3).split('|').filter(Boolean) };
        const can = ['js', 'py', 'lua', 'web', 'html'].includes(bl) && !flags.includes('norun');
        const name = { js: 'JavaScript', py: 'Python', lua: 'Lua', web: 'JavaScript (página)', html: 'Página (HTML · CSS · JS)', txt: 'Saída', roblox: 'Lua · Roblox Studio' }[bl] || bl;
        h += `<div class="cblock" data-b="${id}"><div class="ch"><span class="dot"></span>${name}<span class="sp"></span>${can ? `<button class="cp" data-cb="try">✏️ Editar</button><button class="run" data-cb="run">▶ Rodar</button>` : `<button class="cp" data-cb="copy">Copiar</button>`}</div><pre>${bl === 'txt' ? esc(code) : CodeEd.hl(code, bl === 'web' ? 'js' : bl === 'roblox' ? 'lua' : bl)}</pre><div class="outw" hidden></div></div>`;
        continue;
      }
      let bm;
      if ((bm = l.match(/^(>|!>|\*>|\?>) ?(.*)$/))) {
        const kind = bm[1], buf = [bm[2]]; i++;
        while (i < lines.length && lines[i].startsWith(kind + ' ')) buf.push(lines[i++].slice(kind.length + 1));
        const e = { '>': '💡', '!>': '⚠️', '*>': '🌍', '?>': '🤔' }[kind], cls = { '>': '', '!>': 'warn', '*>': 'real', '?>': '' }[kind];
        h += `<div class="box ${cls}"><span class="e">${e}</span><div>${buf.map(x => `<p>${inline(x)}</p>`).join('')}</div></div>`; continue;
      }
      if (/^### /.test(l)) { h += `<h3>${inline(l.slice(4))}</h3>`; i++; continue; }
      if (/^\|/.test(l)) {
        const rows = []; while (i < lines.length && /^\|/.test(lines[i])) { if (!/^\|[\s:-]+\|/.test(lines[i]) || /[a-z0-9]/i.test(lines[i])) rows.push(lines[i].replace(/\\\|/g, '\u0001').replace(/^\||\|$/g, '').split('|').map(c => c.trim().replace(/\u0001/g, '|'))); i++; }
        h += '<table>' + rows.map((r, ri) => '<tr>' + r.map(c => ri ? `<td>${inline(c)}</td>` : `<th>${inline(c)}</th>`).join('') + '</tr>').join('') + '</table>'; continue;
      }
      if (/^- /.test(l)) { h += '<ul>'; while (i < lines.length && /^- /.test(lines[i])) h += `<li>${inline(lines[i++].slice(2))}</li>`; h += '</ul>'; continue; }
      if (/^\d+\. /.test(l)) { h += '<ol>'; while (i < lines.length && /^\d+\. /.test(lines[i])) h += `<li>${inline(lines[i++].replace(/^\d+\. /, ''))}</li>`; h += '</ol>'; continue; }
      if (!l.trim()) { i++; continue; }
      const buf = [l]; i++;
      while (i < lines.length && lines[i].trim() && !/^(```|>|!>|\*>|\?>|- |\d+\. |\||### )/.test(lines[i])) buf.push(lines[i++]);
      h += `<p>${buf.map(inline).join('<br>')}</p>`;
    }
    return h;
  }

  function applyCfg() {
    document.documentElement.dataset.theme = S.cfg.theme;
    document.documentElement.style.setProperty('--fs', S.cfg.fs + 'px');
    document.documentElement.style.setProperty('--cfs', S.cfg.cfs + 'px');
    const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = S.cfg.theme === 'light' ? '#f5f6fc' : '#0a0b14';
  }

  window.SC = { ready, parseCourse, get S() { return S; }, set S(v) { S = v; }, DEF, save, saveNow, KEY, today, COURSES, ORDER, course, lvlOf, xpFor, titleOf, streak, addXP, BADGES, checkBadges, doneIn, sound, toast, confetti, md, BLOCKS, esc, inline, applyCfg };
})();

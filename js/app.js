/* StudyCode · telas do app */
(function () {
  const { esc, md } = SC;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const V = $('#view'), LAYER = $('#layer');
  const S = () => SC.S;
  const LOGO = { js: 'icons/js.svg', py: 'icons/py.svg', lua: 'icons/lua.svg', site: 'icons/site.svg', zelt: 'icons/zelt.svg' };
  let tab = 'home', trCourse = null, pgEd = null, lessonState = null;
  SC.applyCfg();

  /* ---------- navegação ---------- */
  function go(t, opts = {}) {
    CodeEd.hideKeybar(); closeSheet(true);
    if (lessonState && !opts.force) return;
    tab = t; document.body.classList.remove('lesson'); delete document.body.dataset.course;
    $$('#tabs button').forEach(b => b.setAttribute('aria-current', b.dataset.tab === t ? 'page' : 'false'));
    V.innerHTML = ''; scrollTo(0, 0);
    ({ home, trilhas, code, zelt, caderno, perfil })[t](opts);
    V.focus({ preventScroll: true });
  }
  $('#tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) { SC.sound('tap'); go(b.dataset.tab); } });

  history.replaceState({ sc: 'root' }, '');
  addEventListener('popstate', () => {
    if (LAYER.firstChild) { closeSheet(true); return; }
    if (lessonState) {
      if (lessonState.finished || lessonState.i === 0 || confirm('Sair da aula? O que você fez nesta aula não vai ser salvo.')) { lessonState = null; go(tab, { force: true }); }
      else history.pushState({ sc: 'lesson' }, '');
    }
  });

  /* ---------- folha (bottom sheet) ---------- */
  function sheet(html, onMount) {
    closeSheet(true);
    LAYER.innerHTML = `<div class="scrim"></div><div class="sheet" role="dialog" aria-modal="true">${html}</div>`;
    LAYER.firstChild.onclick = () => closeSheet();
    history.pushState({ sc: 'sheet' }, '');
    const sh = LAYER.querySelector('.sheet'); onMount && onMount(sh); return sh;
  }
  function closeSheet(silent) { if (!LAYER.firstChild) return; LAYER.innerHTML = ''; if (!silent && history.state && history.state.sc === 'sheet') history.back(); }
  SC.closeSheet = closeSheet;

  /* ---------- progresso ---------- */
  const course = id => SC.COURSES[id];
  const nextLesson = c => course(c).all.find(l => !S().done[l.id]);
  const pct = c => Math.round(SC.doneIn(c) / course(c).all.length * 100);
  function status(l) {
    if (S().done[l.id]) return 'done';
    const n = nextLesson(l.course); return n === l ? 'cur' : 'lock';
  }
  const ring = (p, size = 60) => { const r = size / 2 - 4, c = 2 * Math.PI * r; return `<svg class="ring" viewBox="0 0 ${size} ${size}"><circle class="bgc" cx="${size / 2}" cy="${size / 2}" r="${r}"/><circle class="fgc" cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - p / 100)}"/></svg>`; };

  /* ================= INÍCIO ================= */
  function home() {
    if (!S().name) return onboarding();
    const s = S(), lv = SC.lvlOf(s.xp), a = SC.xpFor(lv), b = SC.xpFor(lv + 1), st = SC.streak();
    const h = new Date().getHours(), hi = h < 5 ? 'Boa madrugada' : h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
    const lastC = s.last && course(s.last) ? s.last : s.first, nl = nextLesson(lastC);
    const dk = SC.today(), dDone = s.daily.date === dk && s.daily.done;
    V.innerHTML = `
      <div class="top"><img class="logo" src="icons/logo.svg" alt=""><div class="brand">Study<span class="grad-tx">Code</span></div>
        <div class="stk"><div class="stat-pill ${st ? '' : 'off'}" title="Dias seguidos">🔥 ${st}</div><div class="stat-pill" title="XP">⚡ ${s.xp}</div></div></div>
      <div class="hero"><div class="hi">${hi}, ${esc(s.name)} ${s.av}</div><h1>Nível ${lv} · ${SC.titleOf(lv)}</h1>
        <div class="lvrow"><span>${s.xp - a} / ${b - a} XP</span><span>Nível ${lv + 1}</span></div><div class="lvbar"><i style="width:${(s.xp - a) / (b - a) * 100}%"></i></div></div>
      ${nl ? `<button class="cont" data-course="${lastC}" id="hCont"><div class="lg"><img src="${LOGO[lastC]}" alt=""></div><div style="flex:1;min-width:0"><div class="small mu" style="font-weight:700">${SC.doneIn(lastC) ? 'Continuar' : 'Começar'} · ${course(lastC).name}</div><div class="t">${esc(nl.t)}</div><div class="small mu">${esc(nl.mod.t)}</div></div><div class="go"><svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg></div></button>`
        : `<button class="cont" data-course="${lastC}" id="hCert"><div class="lg">🏆</div><div style="flex:1"><div class="t">Você terminou ${course(lastC).name}!</div><div class="small mu">Veja seu certificado no Perfil</div></div></button>`}
      <div class="sec"><h2>Desafio do dia</h2><span class="pill">+20 XP</span></div>
      <button class="daily ${dDone ? 'done' : ''}" id="hDaily"><div class="e">${dDone ? '✅' : '🎯'}</div><div><div style="font-weight:800">${dDone ? 'Feito hoje! Volte amanhã' : 'Um exercício surpresa para treinar'}</div><div class="small mu">${dDone ? `Você já fez ${s.dailyN} desafios` : 'Revise o que já aprendeu e ganhe XP extra'}</div></div></button>
      <div class="sec"><h2>Seus cursos</h2></div>
      <div class="courses">${SC.ORDER.map(id => { const c = course(id), p = pct(id); return `<button class="course" data-course="${id}" data-go="${id}"><div class="lg">${ring(p)}<img src="${LOGO[id]}" alt=""></div><div><div class="t">${c.name}</div><div class="d">${c.tag}</div></div><div class="pc">${p}%</div></button>`; }).join('')}</div>
      <div class="sec"><h2>Dica do professor</h2></div>
      ${tipCard()}`;
    $('#hCont') && ($('#hCont').onclick = () => openLesson(nl));
    $('#hCert') && ($('#hCert').onclick = () => go('perfil'));
    $$('[data-go]').forEach(b => b.onclick = () => { trCourse = b.dataset.go; go('trilhas'); });
    $('#hDaily').onclick = () => dDone ? SC.toast('✅ Desafio de hoje feito! Volte amanhã') : daily();
  }
  const TIPS = [
    ['🧠', 'Errar faz parte!', 'Todo programador vê erro o dia inteiro. O segredo é ler a mensagem com calma: ela quase sempre diz a linha e o motivo.'],
    ['⌨️', 'Digite, não copie', 'Copiar e colar não ensina o seu cérebro. Digitar o código, mesmo devagar, faz você lembrar muito mais.'],
    ['🔁', 'Um pouquinho todo dia', '15 minutos por dia vencem 3 horas num dia só. Mantenha sua sequência 🔥!'],
    ['🦆', 'Explique para um patinho', 'Programadores de verdade explicam o código em voz alta (até para um patinho de borracha). Muitas vezes você acha o erro só de explicar.'],
    ['✂️', 'Divida o problema', 'Problema grande? Quebre em pedacinhos pequenos e resolva um de cada vez.'],
    ['🧪', 'Teste sempre', 'Rode o código depois de cada mudança pequena. Assim, se der erro, você sabe exatamente o que causou.'],
    ['📛', 'Nomes bons', 'Use nomes que explicam: `pontos` é melhor que `p`, e `idade_do_jogador` é melhor que `x`.'],
    ['🎮', 'Crie seus projetos', 'Depois de cada módulo, invente um programinha seu no editor livre. É assim que se aprende de verdade.'],
    ['🔍', 'Leia código dos outros', 'Ler código pronto e tentar entender o que cada linha faz é um ótimo treino.'],
    ['😴', 'Travou? Descanse', 'Às vezes a resposta aparece depois de uma pausa. Seu cérebro continua pensando no problema.'],
  ];
  const tipCard = () => { const n = Math.floor(Date.now() / 864e5) % TIPS.length, [e, t, d] = TIPS[n]; return `<div class="tip"><div class="e">${e}</div><div><div style="font-weight:800">${t}</div><div class="mu small" style="font-size:14.5px">${SC.inline(d)}</div></div></div>`; };

  /* ---------- primeira vez ---------- */
  function onboarding(step = 0, tmp = { av: '🦊' }) {
    $('#tabs').hidden = true;
    const AV = ['🦊', '🐱', '🐼', '🦁', '🐸', '🐵', '🦄', '🐲', '🤖', '👾', '🚀', '😎'];
    if (step === 0) {
      V.innerHTML = `<div class="onb step"><img class="logo" src="icons/logo.svg" alt="Logo do StudyCode"><h1>Study<span class="grad-tx">Code</span></h1><p>Aprenda a programar <b>do zero ao avançado</b>, com aulas curtas, exercícios corrigidos na hora e um professor que explica cada erro.</p>
        <div class="row" style="justify-content:center;gap:16px;margin-bottom:28px"><img src="icons/js.svg" width="38" alt="JavaScript"><img src="icons/py.svg" width="38" alt="Python"><img src="icons/lua.svg" width="38" alt="Lua"></div>
        <button class="btn pri block" id="o1">Começar agora</button><div class="credit">Criado por <b>Daniel Loquetti</b></div></div>`;
      $('#o1').onclick = () => onboarding(1, tmp);
    } else if (step === 1) {
      V.innerHTML = `<div class="onb step" style="text-align:left"><h1>Como você se chama?</h1><p style="margin-left:0">Vou usar seu nome nas aulas e no certificado.</p>
        <div class="field"><label for="oN">Seu nome</label><input id="oN" maxlength="30" autocomplete="given-name" value="${esc(tmp.name || '')}" placeholder="Seu nome"></div>
        <div class="field"><label>Escolha um avatar</label><div class="avs">${AV.map(a => `<button data-av="${a}" aria-pressed="${tmp.av === a}">${a}</button>`).join('')}</div></div>
        <button class="btn pri block" id="o2" style="margin-top:16px">Continuar</button></div>`;
      $$('[data-av]').forEach(b => b.onclick = () => { tmp.av = b.dataset.av; $$('[data-av]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
      $('#o2').onclick = () => { const n = $('#oN').value.trim(); if (!n) { $('#oN').focus(); SC.toast('Escreva seu nome 🙂'); return; } tmp.name = n; onboarding(2, tmp); };
    } else if (step === 2) {
      V.innerHTML = `<div class="onb step" style="text-align:left"><h1>Por qual linguagem quer começar?</h1><p style="margin-left:0">Você pode fazer as três! Isso só escolhe a primeira.</p>
        <div class="pick">${SC.ORDER.map(id => `<button class="course" data-course="${id}" data-pk="${id}"><div class="lg"><img src="${LOGO[id]}" alt=""></div><div><div class="t">${course(id).name}</div><div class="d">${course(id).why}</div></div></button>`).join('')}</div>
        <p class="small" style="margin:14px 0 0">💡 Nunca programou? <b>Python</b> é a mais fácil para começar.</p></div>`;
      $$('[data-pk]').forEach(b => b.onclick = () => { tmp.first = b.dataset.pk; onboarding(3, tmp); });
    } else {
      const s = S(); s.name = tmp.name; s.av = tmp.av; s.first = tmp.first; s.last = tmp.first; SC.save();
      $('#tabs').hidden = false; SC.confetti(); SC.sound('done');
      V.innerHTML = `<div class="onb step"><div style="font-size:84px">${tmp.av}</div><h1>Tudo pronto, ${esc(tmp.name)}!</h1><p>Sua primeira aula de <b>${course(tmp.first).name}</b> explica tudo com calma, passo a passo. Bora?</p><button class="btn pri block" id="o4">Fazer a primeira aula</button><button class="btn ghost block" id="o5" style="margin-top:10px">Ver o app primeiro</button></div>`;
      $('#o4').onclick = () => { go('home'); openLesson(course(tmp.first).all[0]); };
      $('#o5').onclick = () => go('home');
    }
  }

  /* ================= TRILHAS ================= */
  function trilhas() {
    const s = S(); trCourse = trCourse || s.last || s.first; const c = course(trCourse);
    document.body.dataset.course = c.id;
    let html = `<div class="ltabs">${SC.ORDER.map(id => `<button data-tc="${id}" aria-pressed="${id === c.id}" data-course="${id}"><img src="${LOGO[id]}" alt="">${course(id).short}</button>`).join('')}</div>
      <div class="trhead"><img src="${LOGO[c.id]}" alt=""><div><h1 style="font-size:24px">${c.name}</h1><div class="mu small">${SC.doneIn(c.id)} de ${c.all.length} aulas · ${pct(c.id)}%</div></div></div>
      <p class="mu" style="margin:0 2px 6px;font-size:15px">${c.desc}</p>`;
    const curL = nextLesson(c.id);
    c.modules.forEach(m => {
      const dn = m.lessons.filter(l => s.done[l.id]).length;
      html += `<div class="modh"><div class="e">${m.e}</div><div style="flex:1;min-width:0"><div class="n">MÓDULO ${m.i + 1} · ${m.lv || ''}</div><div class="t">${esc(m.t)}</div><div class="bar"><i style="width:${dn / m.lessons.length * 100}%"></i></div></div><div class="small mu" style="font-weight:800">${dn}/${m.lessons.length}</div></div><div class="path">`;
      m.lessons.forEach((l, i) => {
        const st = status(l), x = Math.round(Math.sin((l.gi) * 1.1) * 62);
        const icon = st === 'done' ? '✓' : st === 'lock' ? '🔒' : (l.proj ? '🛠️' : '★');
        html += `<div class="node ${st} ${l.proj ? 'proj' : ''}" style="transform:translateX(${x}px)"><button class="bub" data-l="${l.id}" aria-label="${esc(l.t)}">${l.proj && st !== 'lock' ? (st === 'done' ? '🏆' : '🛠️') : icon}</button><div class="lab">${esc(l.t)}</div></div>`;
      });
      html += `</div>`;
    });
    if (!curL) html += `<div class="cert-cta card"><div style="font-size:50px">🏆</div><h2>Curso completo!</h2><p class="mu">Você terminou ${c.name}. Seu certificado está pronto.</p><button class="btn pri" id="tCert">Ver certificado</button></div>`;
    V.innerHTML = html;
    $$('[data-tc]').forEach(b => b.onclick = () => { trCourse = b.dataset.tc; S().last = trCourse; SC.save(); go('trilhas'); });
    $$('[data-l]').forEach(b => b.onclick = () => lessonSheet(findLesson(b.dataset.l)));
    $('#tCert') && ($('#tCert').onclick = () => certificate(c.id));
    const cur = $('.node.cur'); if (cur) setTimeout(() => cur.scrollIntoView({ block: 'center', behavior: 'smooth' }), 120);
  }
  const findLesson = id => { for (const c of SC.ORDER) { const l = course(c).all.find(x => x.id === id); if (l) return l; } };
  function lessonSheet(l) {
    const st = status(l), nEx = l.steps.filter(s => s.ex).length, nQ = l.steps.filter(s => s.quiz).length;
    sheet(`<div data-course="${l.course}"><div class="kicker">${course(l.course).name} · Módulo ${l.mi + 1}</div><h2>${esc(l.t)}</h2><p class="mu" style="margin:6px 0 14px">${esc(l.d || l.mod.t)}</p>
      <div class="row" style="flex-wrap:wrap;gap:8px;margin-bottom:18px"><span class="pill">📖 ${l.steps.length - nEx - nQ} explicações</span>${nQ ? `<span class="pill">🤔 ${nQ} perguntas</span>` : ''}${nEx ? `<span class="pill">💻 ${nEx} exercícios</span>` : ''}${st === 'done' ? '<span class="pill" style="color:var(--ok)">✓ Feita</span>' : ''}</div>
      ${st === 'lock' ? `<p class="small mu" style="margin:-6px 0 14px">🔒 Essa aula vem depois. Recomendo seguir a ordem, mas você pode pular se já sabe o assunto.</p>` : ''}
      <button class="btn ${st === 'lock' ? 'ghost' : 'pri'} block" id="lsGo">${st === 'done' ? '🔁 Refazer aula' : st === 'lock' ? 'Pular para esta aula' : '▶ Começar aula'}</button></div>`, sh => { $('#lsGo', sh).onclick = () => { closeSheet(true); history.replaceState({ sc: 'root' }, ''); openLesson(l); }; });
  }

  /* ================= AULA ================= */
  function openLesson(l, opts = {}) {
    CodeEd.hideKeybar();
    const steps = opts.steps || l.steps.slice();
    lessonState = { l, steps, i: 0, xp: 0, first: 0, wrong: 0, redo: !!S().done[l.id], retry: new Set(), daily: !!opts.daily, finished: false };
    S().last = l.course; SC.save();
    document.body.classList.add('lesson'); document.body.dataset.course = l.course;
    history.pushState({ sc: 'lesson' }, '');
    renderStep();
  }
  const mult = () => lessonState.redo && !lessonState.daily ? .3 : 1;
  function gain(n) { const g = Math.max(1, Math.round(n * mult())); lessonState.xp += g; $('.lbar .xp') && ($('.lbar .xp').textContent = '+' + lessonState.xp + ' XP'); return g; }
  function lessonFrame(inner, foot) {
    const L = lessonState, p = L.i / L.steps.length * 100;
    V.innerHTML = `<div class="lbar"><button class="ib" id="lX" aria-label="Sair da aula"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button><div class="prog"><i style="width:${p}%"></i></div><div class="xp">+${L.xp} XP</div></div><div class="step">${inner}</div><div class="lfoot" id="lF"><div class="fb" id="fb" hidden></div><div class="in">${foot}</div></div>`;
    $('#lX').onclick = () => history.back();
    scrollTo(0, 0); bindBlocks(V, L.l.course);
  }
  function setFoot(kind, fbHtml, btns) {
    const f = $('#lF'); f.className = 'lfoot ' + (kind || '');
    const fb = $('#fb'); fb.hidden = !fbHtml; fb.innerHTML = fbHtml || '';
    if (btns != null) f.querySelector('.in').innerHTML = btns;
  }
  function nextStep() { lessonState.i++; CodeEd.hideKeybar(); renderStep(); }
  function renderStep() {
    const L = lessonState; if (!L) return;
    if (L.i >= L.steps.length) return finishLesson();
    const s = L.steps[L.i], first = L.i === 0;
    if (s.exp != null) {
      lessonFrame(`<div class="kicker">📖 ${first ? esc(L.l.mod.t) : 'Explicação'}</div>${first || s.t ? `<h1>${esc(s.t || L.l.t)}</h1>` : ''}<div class="md">${md(s.exp, L.l.course)}</div>`, `<button class="btn c" id="lC">Continuar</button>`);
      $('#lC').onclick = () => { SC.sound('tap'); nextStep(); };
    } else if (s.quiz != null) renderQuiz(s);
    else if (s.ex != null) renderEx(s);
  }

  /* --- pergunta --- */
  function renderQuiz(s) {
    const L = lessonState, again = L.retry.has(s.key);
    const order = s.o.map((x, i) => i); if (!s.fixed) order.sort(() => Math.random() - .5);
    lessonFrame(`<div class="kicker">🤔 ${again ? 'Vamos tentar de novo' : 'Pergunta'}</div><div class="md" style="font-size:18px;font-weight:700;margin-bottom:6px">${md(s.quiz, L.l.course)}</div>
      <div class="opts">${order.map((i, k) => `<button class="opt" data-o="${i}" aria-pressed="false"><span class="k">${'ABCDE'[k]}</span><span>${SC.inline(s.o[i])}</span></button>`).join('')}</div>`, `<button class="btn c" id="lC" disabled>Verificar</button>`);
    let sel = null, answered = false;
    $$('.opt').forEach(b => b.onclick = () => { if (answered) return; sel = +b.dataset.o; SC.sound('tap'); $$('.opt').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#lC').disabled = false; });
    $('#lC').onclick = () => {
      if (!answered) {
        if (sel == null) return; answered = true; const ok = sel === s.a;
        $$('.opt').forEach(b => { b.disabled = true; if (+b.dataset.o === s.a) b.classList.add('right'); else if (+b.dataset.o === sel) b.classList.add('wrong'); });
        if (ok) { const g = again ? 0 : gain(5); if (!again) L.first++; SC.sound('ok'); setFoot('good', `<div class="e">🎉</div><div>${['Isso aí!', 'Mandou bem!', 'Correto!', 'Perfeito!'][Math.random() * 4 | 0]}${g ? ` +${g} XP` : ''}${s.why ? `<div class="why">${SC.inline(s.why)}</div>` : ''}</div>`); }
        else { L.wrong++; SC.sound('bad'); S().mistakes[s.key] = (S().mistakes[s.key] || 0) + 1; SC.save(); if (!again) { L.retry.add(s.key); L.steps.push(s); } setFoot('bad', `<div class="e">🧑‍🏫</div><div>Não foi dessa vez. ${again ? '' : 'Vou perguntar de novo no fim.'}<div class="why">${s.why ? SC.inline(s.why) : 'A certa está marcada em verde.'}</div></div>`); }
        $('#lC').textContent = 'Continuar'; $('#lC').className = 'btn ' + (ok ? 'ok' : 'c');
      } else nextStep();
    };
  }

  /* --- exercício --- */
  const stripCom = (code, lang) => lang === 'html' ? code.replace(/<!--[\s\S]*?-->/g, '') : lang === 'py' ? code.replace(/#.*$/gm, '') : lang === 'lua' ? code.replace(/--\[\[[\s\S]*?\]\]|--.*$/gm, '') : code.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
  function renderEx(s) {
    const L = lessonState, lang = s.zelt ? 'zelt' : s.html ? 'html' : s.web ? 'web' : L.l.course, edLang = s.web ? 'js' : lang;
    const dz = code => { if (!s.zelt) return { ok: true, html: code }; const r = Zelt.compile(code); if (!r.ok) { ed.markError(r.error.line); $('#eOut').innerHTML = teach(zeltErr(r.error)); sawErr = true; } else ed.markError(0); return r; };
    const saved = S().ex[s.key] && S().ex[s.key].code;
    const tests = s.tests || [{ in: s.in || [], out: s.out }];
    const ins = tests[0].in || [];
    lessonFrame(`<div class="kicker">💻 ${s.proj ? 'Projeto' : 'Exercício'}</div>${s.t ? `<h1>${esc(s.t)}</h1>` : ''}<div class="task"><div class="md">${md(s.ex, L.l.course)}</div>${ins.length ? `<div class="small mu" style="margin-top:10px">⌨️ Vou testar digitando: ${ins.map(x => `<code class="i">${esc(x)}</code>`).join(' ')}</div>` : ''}</div>
      <div id="edh"></div>
      <div class="exbtns"><button class="btn sm ghost" id="eHint">💡 Dica${s.hint ? ` (${s.hint.length})` : ''}</button><button class="btn sm ghost" id="eRun">▶ Testar</button><button class="btn sm ghost" id="eSol" hidden>👀 Ver solução</button><button class="btn sm ghost" id="eReset" title="Voltar ao código inicial">↺</button></div>
      <div id="eHints"></div><div id="eOut"></div>`, `<button class="btn c" id="lC">✅ Verificar</button>`);
    const ed = new CodeEd.Editor($('#edh'), { lang: edLang, code: saved != null && !L.daily ? saved : (s.code || ''), label: s.web ? 'JavaScript (com tela)' : undefined, minLines: Math.max(s.html ? 8 : 4, (s.code || '').split('\n').length + 2), onChange: v => { (S().ex[s.key] = S().ex[s.key] || {}).code = v; SC.save(); }, onRun: () => verify(), runLabel: '✅ Verificar' });
    let hintN = 0, fails = 0, usedSol = false, solved = false, sawErr = false;
    $('#eHint').onclick = () => {
      const hs = s.hint || ['Releia o enunciado com calma e compare com o exemplo da explicação.'];
      if (hintN >= hs.length) { SC.toast('Essas são todas as dicas 🙂'); return; }
      $('#eHints').insertAdjacentHTML('beforeend', `<div class="hint"><span class="e">💡</span><div>${SC.inline(hs[hintN++])}</div></div>`);
      if (hintN >= hs.length && s.sol) $('#eSol').hidden = false;
    };
    $('#eReset').onclick = () => { if (confirm('Voltar para o código inicial do exercício?')) { ed.set(s.code || ''); (S().ex[s.key] = S().ex[s.key] || {}).code = s.code || ''; SC.save(); } };
    $('#eSol').onclick = () => {
      if (!s.sol) return; usedSol = true;
      $('#eHints').insertAdjacentHTML('beforeend', `<div class="teach info"><div class="av">👀</div><div class="tx"><div class="tt">Uma solução possível</div><p>Leia com calma e entenda cada linha. Coloquei no editor: aperte <b>Verificar</b>.</p>${s.solWhy ? `<p>${SC.inline(s.solWhy)}</p>` : ''}</div></div>`);
      ed.set(s.sol); (S().ex[s.key] = S().ex[s.key] || {}).code = s.sol; SC.save(); $('#eSol').hidden = true;
    };
    $('#eRun').onclick = () => runOnce();
    $('#lC').onclick = () => solved ? nextStep() : verify();

    async function runOnce() {
      const code = ed.value; $('#eOut').innerHTML = outCard('Rodando…', true);
      if (s.web || s.html) { const d = dz(code); if (!d.ok) return; return runWeb(d.html, false); }
      const r = await Runner.run(lang, code, ins.slice(), null);
      showRun(r, code, ins);
    }
    function showRun(r, code, inputs) {
      $('#eOut').innerHTML = outCard(r.ok ? 'Saída' : 'Saída · com erro', false, r.out, inputs);
      if (!r.ok) { const e = Runner.explain(lang, r.err, code); ed.markError(r.err.line <= code.split('\n').length ? r.err.line : 0); $('#eOut').insertAdjacentHTML('beforeend', teach(e)); sawErr = true; }
    }
    function runWeb(code, checking) {
      return new Promise(res => {
        const errs = [], outs = []; let chk = null, done = false;
        $('#eOut').innerHTML = `<div class="outcard"><div class="oh">🖥️ ${s.html ? 'Seu site' : 'Tela'}</div><iframe class="webframe${s.html ? ' page' : ''}" sandbox="allow-scripts${checking ? '' : ' allow-modals'}" title="Resultado"></iframe><div class="out" id="wOut"></div></div>`;
        const fr = $('#eOut iframe');
        const fin = () => { if (done) return; done = true; removeEventListener('message', h); if (errs.length) { const e = Runner.explain('js', { kind: 'Error', msg: errs[0].msg, line: 0 }, code.replace(/^[\s\S]*<script[^>]*>/i, '')); $('#eOut').insertAdjacentHTML('beforeend', teach(e)); } res({ ok: !errs.length, errs, outs, chk }); };
        const h = e => { if (e.source !== fr.contentWindow || !e.data || !e.data.sc) return; if (e.data.t === 'err') errs.push(JSON.parse(e.data.s)); else if (e.data.t === 'chk') { chk = JSON.parse(e.data.s); if (checking) setTimeout(fin, 50); return; } else if (e.data.t === 'ls') return; else outs.push([e.data.t, e.data.s]); const w = $('#wOut'); if (w) w.innerHTML = outs.map(([t, x]) => `<div class="${t}">${esc(x)}</div>`).join(''); };
        addEventListener('message', h);
        fr.srcdoc = Runner.webDoc(code, !!s.html, checking && s.html ? (s.checks || []) : null);
        setTimeout(fin, checking ? (s.html && s.checks ? 3000 : 1400) : 1200);
        // continua ouvindo saídas para animações, sem corrigir
      });
    }
    async function verify() {
      if (solved) return;
      const code = ed.value; CodeEd.hideKeybar(); ed.ta.blur();
      const c = stripCom(code, s.web || s.zelt ? 'js' : lang);
      if (s.html && !s.zelt && !/<[a-z]/i.test(c)) { setFoot('bad', `<div class="e">✍️</div><div>Escreva o código do seu site no editor primeiro.</div>`); return; }
      if (!c.trim()) { setFoot('bad', `<div class="e">✍️</div><div>Escreva seu código no editor primeiro.</div>`); return; }
      for (const [re, msg] of (s.need || [])) if (!new RegExp(re, 'm').test(c)) return fail(`<div class="e">🧑‍🏫</div><div>Quase! ${SC.inline(msg)}</div>`, null);
      for (const [re, msg] of (s.ban || [])) if (new RegExp(re, 'm').test(c)) return fail(`<div class="e">🧑‍🏫</div><div>Opa! ${SC.inline(msg)}</div>`, null);
      $('#lC').disabled = true; $('#lC').innerHTML = '<span class="spin"></span> Corrigindo…';
      if (lang === 'py' && Runner.pyState !== 'ready') $('#eOut').innerHTML = outCard('🐍 Preparando o Python (só demora na primeira vez)…', true);
      let ok = true, info = '';
      if (s.html) {
        const d = dz(code); if (!d.ok) { $('#lC').disabled = false; $('#lC').innerHTML = '✅ Verificar'; return fail(`<div class="e">🧑‍🏫</div><div>Ainda não.<div class="why">Tem um erro na linha ${d.error.line}. Veja a explicação abaixo.</div></div>`); }
        const r = await runWeb(d.html, true); ok = r.ok; if (!ok) info = 'Deu erro no JavaScript da página. Veja a explicação abaixo.';
        if (ok && s.checks) { if (!r.chk) { ok = false; info = 'A página demorou demais para abrir. Confira se não tem um loop infinito.'; } else { const i = r.chk.indexOf(false); if (i >= 0) { ok = false; info = SC.inline(s.checks[i][1]); } } }
      } else if (s.web) {
        const r = await runWeb(code, true); ok = r.ok; if (!ok) info = 'Deu erro na página. Veja a explicação abaixo.';
        if (ok && s.webOut) { const got = r.outs.filter(o => o[0] === 'o').map(o => o[1]).join('\n'); const cm = Runner.compare(got, s.webOut); if (!cm.ok) { ok = false; info = 'A saída não ficou igual à esperada.'; } }
      } else {
        for (const t of tests) {
          const full = t.add ? code + '\n' + t.add : code;
          const r = await Runner.run(lang, full, (t.in || []).slice(), null);
          if (!r.ok) {
            ok = false; showRun(r, code, t.in);
            if (t.add && r.err.line > code.split('\n').length) $('#eOut').insertAdjacentHTML('beforeend', `<div class="teach info"><div class="av">🧪</div><div class="tx"><div class="tt">O erro apareceu no meu teste</div><p>Eu testei sua função assim:</p><p><code>${esc(t.add)}</code></p><p>Confira o nome da função e quantos valores ela recebe.</p></div></div>`);
            info = 'Seu código deu erro. Leia a explicação do professor abaixo.'; break;
          }
          const got = Runner.plainOut(r.out);
          if (s.free) { if (!got.trim() && t.out == null) { ok = false; info = 'Seu programa rodou, mas não mostrou nada na tela. Use ' + (lang === 'py' ? '`print()`' : lang === 'lua' ? '`print()`' : '`console.log()`') + '.'; $('#eOut').innerHTML = outCard('Saída', false, r.out, t.in); break; } if (t.out == null) { $('#eOut').innerHTML = outCard('Saída', false, r.out, t.in); continue; } }
          if (s.check) { const msg = s.check(got, code); if (msg) { ok = false; info = msg; $('#eOut').innerHTML = outCard('Saída', false, r.out, t.in); break; } continue; }
          if (t.out == null) { $('#eOut').innerHTML = outCard('Saída', false, r.out, t.in); continue; }
          const cm = Runner.compare(got, t.out);
          if (!cm.ok) {
            ok = false;
            $('#eOut').innerHTML = outCard('Saída', false, r.out, t.in) + `<div class="diff"><div><b>Esperado</b><pre>${esc(String(t.out).replace(/\n+$/, ''))}</pre></div><div><b>Seu programa</b><pre class="bad">${esc(got.replace(/\n+$/, '')) || '<i>(nada)</i>'}</pre></div></div>`;
            info = cm.close ? 'Está quase! Só muda alguma <b>letra maiúscula, acento ou espaço</b>. Compare os dois quadros.' : (t.in && t.in.length && tests.length > 1 ? `Com as entradas <code>${esc(t.in.join(', '))}</code> o resultado não bateu.` : 'O resultado não ficou igual ao esperado. Compare os dois quadros abaixo.');
            break;
          }
        }
      }
      $('#lC').disabled = false; $('#lC').innerHTML = '✅ Verificar';
      if (!ok) return fail(`<div class="e">🧑‍🏫</div><div>Ainda não.<div class="why">${info}</div></div>`);
      solved = true; ed.markError(0);
      if (sawErr || fails) S().fixed++;
      const rec = S().ex[s.key] = S().ex[s.key] || {}; rec.ok = true;
      const firstTry = !fails && !usedSol && !hintN;
      if (firstTry) { S().perfectRun++; L.first++; }
      const g = L.retry.has(s.key) ? 0 : gain(usedSol ? 2 : firstTry ? 15 : 10);
      SC.sound('ok'); SC.save();
      setFoot('good', `<div class="e">${firstTry ? '💎' : '🎉'}</div><div>${firstTry ? 'De primeira! Incrível!' : usedSol ? 'Agora você conhece uma solução.' : 'Conseguiu! Muito bem!'}${g ? ` +${g} XP` : ''}${s.after ? `<div class="why">${SC.inline(s.after)}</div>` : ''}</div>`, `<button class="btn ok" id="lC">Continuar</button>`);
      $('#lC').onclick = () => nextStep();
      if (s.html) $('#eOut').insertAdjacentHTML('afterbegin', `<div class="teach good"><div class="av">✅</div><div class="tx"><div class="tt">Seu site passou na correção</div><p>Conferi tudo o que o exercício pedia. Mexa à vontade na página aqui embaixo!</p></div></div>`);
      if (!s.web && !s.html) { const okHtml = `<div class="teach good"><div class="av">✅</div><div class="tx"><div class="tt">Todos os testes passaram</div><p>${tests.length > 1 ? `Testei ${tests.length} vezes com valores diferentes e deu certo em todas.` : 'O resultado ficou igualzinho ao esperado.'}</p></div></div>`; $('#eOut').insertAdjacentHTML('afterbegin', okHtml); }
    }
    function fail(html) {
      fails++; L.wrong++; SC.sound('bad'); S().mistakes[s.key] = (S().mistakes[s.key] || 0) + 1; SC.save();
      if (fails >= 3 && s.sol) $('#eSol').hidden = false;
      setFoot('bad', html);
      if (fails === 2 && s.hint && hintN === 0) setTimeout(() => SC.toast('💡 Que tal pedir uma dica?'), 900);
      const o = $('#eOut'); if (o && o.firstChild) setTimeout(() => o.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 80);
    }
  }
  function outCard(title, loading, out = [], inputs) {
    const body = loading ? `<div class="out"><span class="spin"></span></div>` : `<div class="out">${out.length ? out.map(([t, x]) => `<div class="${t}">${esc(x) || '&nbsp;'}</div>`).join('') : '<div class="empty">(o programa não mostrou nada)</div>'}</div>`;
    return `<div class="outcard"><div class="oh">${loading ? '' : '🖥️'} ${title}${inputs && inputs.length ? `<span class="t">entradas: ${inputs.map(esc).join(', ')}</span>` : ''}</div>${body}</div>`;
  }
  const teach = e => `<div class="teach"><div class="av">🧑‍🏫</div><div class="tx"><div class="tt">${e.t}</div>${e.x}</div></div>`;

  /* --- blocos de código das explicações: ▶ Rodar e ✏️ Editar --- */
  function bindBlocks(root, defLang) {
    $$('.cblock', root).forEach(cb => {
      const B = SC.BLOCKS[cb.dataset.b]; if (!B) return;
      cb.querySelectorAll('[data-cb]').forEach(btn => btn.onclick = async () => {
        const k = btn.dataset.cb;
        if (k === 'copy') { navigator.clipboard && navigator.clipboard.writeText(B.code); SC.toast('📋 Copiado'); return; }
        if (k === 'try') { openPlay(B.lang === 'web' ? 'web' : B.lang, B.code, B.input); return; }
        const ow = cb.querySelector('.outw'); ow.hidden = false;
        if (B.lang === 'zelt') { const r = Zelt.compile(B.code); if (!r.ok) { ow.innerHTML = teach(zeltErr(r.error)); return; } ow.innerHTML = `<iframe class="webframe page" sandbox="allow-scripts allow-modals" title="Resultado"></iframe>`; ow.firstChild.srcdoc = Runner.webDoc(r.html, true); return; }
        if (B.lang === 'web' || B.lang === 'html') { ow.innerHTML = `<iframe class="webframe${B.lang === 'html' ? ' page' : ''}" sandbox="allow-scripts allow-modals" title="Resultado"></iframe>`; ow.firstChild.srcdoc = Runner.webDoc(B.code, B.lang === 'html'); return; }
        ow.innerHTML = `<div class="out"><span class="spin"></span>${B.lang === 'py' && Runner.pyState !== 'ready' ? ' <span class="mu">Preparando o Python…</span>' : ''}</div>`;
        const r = await Runner.run(B.lang, B.code, B.input.slice());
        ow.innerHTML = `<div class="out">${r.out.map(([t, x]) => `<div class="${t}">${esc(x) || '&nbsp;'}</div>`).join('') || '<div class="empty">(sem saída)</div>'}</div>` + (r.ok ? '' : teach(Runner.explain(B.lang, r.err, B.code)));
      });
    });
  }
  // mini editor numa folha, para brincar com o exemplo
  function openPlay(lang, code, input = []) {
    sheet(`<h2>✏️ Mexa no exemplo</h2><p class="mu small" style="margin:4px 0 12px">Mude o que quiser e rode. Não vale nota, é só para experimentar!</p><div id="ppEd"></div><div class="inbox" id="ppIn" ${/input\(|prompt\(|io\.read/.test(code) ? '' : 'hidden'}><label>⌨️ Entradas (uma por linha)</label><textarea id="ppInT">${esc(input.join('\n'))}</textarea></div><div class="pgbtns"><button class="btn ok" id="ppRun">▶ Rodar</button><button class="btn ghost" id="ppOpen">Abrir no editor livre</button></div><div id="ppOut"></div>`, sh => {
      const L = lang === 'web' ? 'js' : lang;
      const ed = new CodeEd.Editor($('#ppEd', sh), { lang: L, code, minLines: 4, label: lang === 'web' ? 'JavaScript (com tela)' : undefined, onRun: () => go2() });
      const go2 = async () => {
        CodeEd.hideKeybar();
        if (lang === 'zelt') { const r = Zelt.compile(ed.value); if (!r.ok) { ed.markError(r.error.line); $('#ppOut', sh).innerHTML = teach(zeltErr(r.error)); return; } ed.markError(0); $('#ppOut', sh).innerHTML = `<div class="outcard"><iframe class="webframe page" sandbox="allow-scripts allow-modals"></iframe></div>`; $('#ppOut iframe', sh).srcdoc = Runner.webDoc(r.html, true); return; }
        if (lang === 'web' || lang === 'html') { $('#ppOut', sh).innerHTML = `<div class="outcard"><iframe class="webframe${lang === 'html' ? ' page' : ''}" sandbox="allow-scripts allow-modals"></iframe></div>`; $('#ppOut iframe', sh).srcdoc = Runner.webDoc(ed.value, lang === 'html'); return; }
        $('#ppOut', sh).innerHTML = outCard('Rodando…', true);
        const inp = ($('#ppInT', sh).value || '').split('\n').filter((x, i, a) => x !== '' || i < a.length - 1);
        const r = await Runner.run(L, ed.value, inp);
        $('#ppOut', sh).innerHTML = outCard('Saída', false, r.out) + (r.ok ? '' : teach(Runner.explain(L, r.err, ed.value)));
        if (!r.ok) ed.markError(r.err.line); if (!r.ok && r.err.kind === 'SemEntrada') $('#ppIn', sh).hidden = false;
      };
      $('#ppRun', sh).onclick = go2;
      $('#ppOpen', sh).onclick = () => { const s = S(); if (lang === 'zelt') { s.zeltNova = ed.value; SC.save(); closeSheet(true); if (lessonState) SC.toast('Salvei na aba Zelt. Abra depois.'); else go('zelt'); return; } if (lang === 'html') lang = 'site'; s.pg.lang = lang; s.pg.code[lang] = ed.value; SC.save(); closeSheet(true); if (lessonState) { SC.toast('Salvei no editor livre. Abra depois na aba Código.'); } else go('code'); };
    });
  }

  function finishLesson() {
    const L = lessonState; L.finished = true; const s = S(), l = L.l;
    if (L.daily) { s.daily = { date: SC.today(), done: true }; s.dailyN++; gain(5); }
    else { const was = !!s.done[l.id]; if (!was) gain(15); s.done[l.id] = { at: Date.now(), xp: L.xp }; }
    if (!L.daily && window.Resumo) Resumo.send(l, s, course(l.course).name);
    SC.addXP(L.xp); SC.save();
    const total = L.steps.filter(x => x.quiz != null || x.ex != null).length, acc = total ? Math.round(L.first / new Set(L.steps.filter(x => x.quiz != null || x.ex != null).map(x => x.key)).size * 100) : 100;
    const nl = nextLesson(l.course), courseDone = !nl && !L.daily;
    SC.sound('done'); SC.confetti();
    V.innerHTML = `<div class="done-scr step"><div class="trophy">${courseDone ? '🏆' : L.daily ? '🎯' : acc === 100 ? '🌟' : '🎉'}</div><h1>${courseDone ? 'Curso completo!' : L.daily ? 'Desafio feito!' : 'Aula concluída!'}</h1><p class="mu">${esc(L.daily ? 'Volte amanhã para um novo desafio.' : l.t)}</p>
      <div class="dstats"><div class="a"><span>XP</span><b>+${L.xp}</b></div><div class="b"><span>Acertos</span><b>${Math.min(100, acc)}%</b></div><div class="c"><span>Sequência</span><b>🔥 ${SC.streak()}</b></div></div>
      ${L.redo && !L.daily ? '<p class="small mu">Aula refeita: vale menos XP, mas treinar sempre vale a pena!</p>' : ''}
      ${courseDone ? `<button class="btn pri block" id="dCert">🎓 Ver meu certificado</button>` : nl && !L.daily ? `<button class="btn c block" id="dNext">Próxima aula: ${esc(nl.t)}</button>` : ''}
      <button class="btn ghost block" id="dBack" style="margin-top:10px">Voltar</button></div>`;
    document.body.classList.remove('lesson');
    const leave = t => { lessonState = null; history.replaceState({ sc: 'root' }, ''); go(t, { force: true }); };
    $('#dBack').onclick = () => leave(L.daily ? 'home' : 'trilhas');
    $('#dNext') && ($('#dNext').onclick = () => { lessonState = null; history.replaceState({ sc: 'root' }, ''); openLesson(nl); });
    $('#dCert') && ($('#dCert').onclick = () => { leave('perfil'); certificate(l.course); });
  }

  /* --- desafio do dia --- */
  function daily() {
    const s = S();
    const pool = []; SC.ORDER.forEach(c => course(c).all.forEach(l => { if (s.done[l.id]) l.steps.forEach(st => { if ((st.ex != null && !st.web && !st.html && !st.proj) || st.quiz != null) pool.push(st); }); }));
    if (!pool.length) { const c = course(s.last || s.first); c.all[0].steps.forEach(st => { if (st.quiz != null || st.ex != null) pool.push(st); }); }
    if (!pool.length) return;
    let seed = [...SC.today()].reduce((a, ch) => a * 31 + ch.charCodeAt(0) >>> 0, 7);
    const rnd = () => (seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296;
    const exs = pool.filter(p => p.ex != null), qs = pool.filter(p => p.quiz != null);
    const pick = []; if (qs.length) pick.push(qs[rnd() * qs.length | 0]); if (exs.length) pick.push(exs[rnd() * exs.length | 0]); if (qs.length > 1) { const q2 = qs[rnd() * qs.length | 0]; if (!pick.includes(q2)) pick.unshift(q2); }
    const l = pick[pick.length - 1].lesson;
    openLesson(l, { daily: true, steps: [{ exp: `Hoje o desafio é sobre **${l.t}** (${course(l.course).name}).\n\nSão ${pick.length} perguntinhas de revisão. Valendo XP extra! 💪`, t: '🎯 Desafio do dia', key: 'daily:intro' }, ...pick] });
  }

  /* ================= CÓDIGO (editor livre) ================= */
  const EXAMPLES = {
    site: [["Página em branco", "<!DOCTYPE html>\n<html lang=\"pt-BR\">\n<head>\n    <meta charset=\"UTF-8\">\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n    <title>Meu site</title>\n    <style>\n        body {\n            font-family: sans-serif;\n            background: #f4f4f8;\n            color: #222;\n            padding: 20px;\n        }\n        h1 {\n            color: #7c3aed;\n        }\n    </style>\n</head>\n<body>\n    <h1>Meu primeiro site 🚀</h1>\n    <p>Mude este texto e aperte Rodar!</p>\n\n    <script>\n        console.log(\"O site abriu!\");\n    </script>\n</body>\n</html>"], ["Cartão de perfil", "<!DOCTYPE html>\n<html lang=\"pt-BR\">\n<head>\n    <meta charset=\"UTF-8\">\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n    <title>Meu perfil</title>\n    <style>\n        body {\n            font-family: sans-serif;\n            background: linear-gradient(135deg, #7c3aed, #ec4899);\n            min-height: 100vh;\n            margin: 0;\n            display: flex;\n            align-items: center;\n            justify-content: center;\n        }\n        .cartao {\n            background: white;\n            padding: 24px;\n            border-radius: 20px;\n            text-align: center;\n            width: 260px;\n            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);\n        }\n        .foto {\n            font-size: 64px;\n        }\n        .tag {\n            display: inline-block;\n            background: #ede9fe;\n            color: #6d28d9;\n            padding: 4px 10px;\n            border-radius: 99px;\n            margin: 3px;\n            font-size: 14px;\n        }\n    </style>\n</head>\n<body>\n    <div class=\"cartao\">\n        <div class=\"foto\">🐲</div>\n        <h1>Daniel</h1>\n        <p>Estou aprendendo a programar!</p>\n        <span class=\"tag\">JavaScript</span>\n        <span class=\"tag\">Python</span>\n        <span class=\"tag\">Jogos</span>\n    </div>\n</body>\n</html>"], ["Contador com botões", "<!DOCTYPE html>\n<html lang=\"pt-BR\">\n<head>\n    <meta charset=\"UTF-8\">\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n    <title>Contador</title>\n    <style>\n        body { font-family: sans-serif; text-align: center; padding: 30px; }\n        #numero { font-size: 80px; font-weight: bold; color: #7c3aed; }\n        button { font-size: 24px; padding: 12px 24px; border: 0; border-radius: 14px; margin: 6px; color: white; }\n        #mais { background: #22c55e; }\n        #menos { background: #ef4444; }\n    </style>\n</head>\n<body>\n    <h1>Contador</h1>\n    <div id=\"numero\">0</div>\n    <button id=\"menos\">− 1</button>\n    <button id=\"mais\">+ 1</button>\n\n    <script>\n        let total = 0;\n        const numero = document.querySelector(\"#numero\");\n        document.querySelector(\"#mais\").addEventListener(\"click\", () => {\n            total++;\n            numero.textContent = total;\n        });\n        document.querySelector(\"#menos\").addEventListener(\"click\", () => {\n            total--;\n            numero.textContent = total;\n        });\n    </script>\n</body>\n</html>"], ["Lista de tarefas (salva sozinha)", "<!DOCTYPE html>\n<html lang=\"pt-BR\">\n<head>\n    <meta charset=\"UTF-8\">\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n    <title>Minhas tarefas</title>\n    <style>\n        body { font-family: sans-serif; background: #0f172a; color: white; padding: 20px; }\n        .linha { display: flex; gap: 8px; }\n        input { flex: 1; font-size: 18px; padding: 10px; border-radius: 10px; border: 0; }\n        button { font-size: 18px; padding: 10px 16px; border: 0; border-radius: 10px; background: #8b5cf6; color: white; }\n        li { background: #1e293b; margin: 8px 0; padding: 12px; border-radius: 10px; list-style: none; }\n        li.feita { text-decoration: line-through; opacity: 0.5; }\n        ul { padding: 0; }\n    </style>\n</head>\n<body>\n    <h1>✅ Minhas tarefas</h1>\n    <div class=\"linha\">\n        <input id=\"texto\" placeholder=\"Nova tarefa...\">\n        <button id=\"add\">Adicionar</button>\n    </div>\n    <ul id=\"lista\"></ul>\n\n    <script>\n        let tarefas = JSON.parse(localStorage.getItem(\"minhas-tarefas\")) || [];\n        const lista = document.querySelector(\"#lista\");\n        const texto = document.querySelector(\"#texto\");\n\n        function salvar() {\n            localStorage.setItem(\"minhas-tarefas\", JSON.stringify(tarefas));\n        }\n\n        function mostrar() {\n            lista.innerHTML = \"\";\n            tarefas.forEach((t, i) => {\n                const li = document.createElement(\"li\");\n                li.textContent = t.nome;\n                if (t.feita) li.classList.add(\"feita\");\n                li.addEventListener(\"click\", () => {\n                    tarefas[i].feita = !tarefas[i].feita;\n                    salvar();\n                    mostrar();\n                });\n                lista.append(li);\n            });\n        }\n\n        document.querySelector(\"#add\").addEventListener(\"click\", () => {\n            if (texto.value.trim() === \"\") return;\n            tarefas.push({ nome: texto.value, feita: false });\n            texto.value = \"\";\n            salvar();\n            mostrar();\n        });\n\n        mostrar();\n    </script>\n</body>\n</html>"]],
    py: [['Olá, mundo', 'print("Olá, mundo! 🌎")'], ['Tabuada', 'n = 7\nfor i in range(1, 11):\n    print(f"{n} x {i} = {n * i}")'], ['Adivinhe o número', 'import random\n\nsecreto = random.randint(1, 10)\ntentativa = int(input("Chute um número de 1 a 10: "))\n\nif tentativa == secreto:\n    print("Acertou! 🎉")\nelse:\n    print("Errou! Era", secreto)', ['5']], ['Desenho com texto', 'for i in range(1, 6):\n    print(" " * (5 - i) + "*" * (2 * i - 1))'], ['Calculadora de média', 'notas = [7.5, 8, 6.5, 9]\nmedia = sum(notas) / len(notas)\nprint(f"Média: {media:.1f}")\nprint("Aprovado! ✅" if media >= 6 else "Recuperação 📚")']],
    js: [['Olá, mundo', 'console.log("Olá, mundo! 🌎");'], ['Tabuada', 'const n = 7;\nfor (let i = 1; i <= 10; i++) {\n    console.log(`${n} x ${i} = ${n * i}`);\n}'], ['Adivinhe o número', 'const secreto = Math.floor(Math.random() * 10) + 1;\nconst chute = Number(prompt("Chute de 1 a 10:"));\n\nif (chute === secreto) {\n    console.log("Acertou! 🎉");\n} else {\n    console.log("Errou! Era " + secreto);\n}', ['5']], ['Lista de compras', 'const lista = ["arroz", "feijão", "ovo"];\nlista.push("banana");\nlista.forEach((item, i) => console.log(`${i + 1}. ${item}`));']],
    lua: [['Olá, mundo', 'print("Olá, mundo! 🌎")'], ['Tabuada', 'local n = 7\nfor i = 1, 10 do\n    print(n .. " x " .. i .. " = " .. n * i)\nend'], ['Placar de pontos', 'local placar = {}\n\nlocal function darPontos(jogador, qtd)\n    placar[jogador] = (placar[jogador] or 0) + qtd\n    print(jogador .. " ganhou " .. qtd .. " pontos! Total: " .. placar[jogador])\nend\n\ndarPontos("Daniel", 10)\ndarPontos("Ana", 5)\ndarPontos("Daniel", 15)'], ['Adivinhe o número', 'math.randomseed(os.time())\nlocal secreto = math.random(1, 10)\nio.write("Chute de 1 a 10: ")\nlocal chute = tonumber(io.read())\nif chute == secreto then\n    print("Acertou! 🎉")\nelse\n    print("Errou! Era " .. secreto)\nend', ['5']]],
    web: [['Bolinha quicando', 'const tela = document.getElementById("tela");\nconst ctx = tela.getContext("2d");\nlet x = 50, y = 50, vx = 3, vy = 2;\n\nfunction desenhar() {\n    ctx.fillStyle = "#111";\n    ctx.fillRect(0, 0, 320, 320);\n    ctx.fillStyle = "#facc15";\n    ctx.beginPath();\n    ctx.arc(x, y, 15, 0, Math.PI * 2);\n    ctx.fill();\n    x += vx; y += vy;\n    if (x < 15 || x > 305) vx = -vx;\n    if (y < 15 || y > 305) vy = -vy;\n    requestAnimationFrame(desenhar);\n}\ndesenhar();'], ['Desenhe com o dedo', 'const tela = document.getElementById("tela");\nconst ctx = tela.getContext("2d");\nctx.fillStyle = "#111"; ctx.fillRect(0, 0, 320, 320);\nctx.strokeStyle = "#22d3ee"; ctx.lineWidth = 6; ctx.lineCap = "round";\nlet desenhando = false;\ntela.addEventListener("pointerdown", e => { desenhando = true; ctx.beginPath(); ctx.moveTo(e.offsetX, e.offsetY); });\ntela.addEventListener("pointermove", e => { if (desenhando) { ctx.lineTo(e.offsetX, e.offsetY); ctx.stroke(); } });\ntela.addEventListener("pointerup", () => desenhando = false);'], ['Botão contador', 'const saida = document.getElementById("saida");\nconst botao = document.createElement("button");\nbotao.textContent = "Clique em mim!";\nbotao.style.fontSize = "20px";\nlet cliques = 0;\nbotao.onclick = () => {\n    cliques++;\n    saida.textContent = "Cliques: " + cliques;\n};\ndocument.body.prepend(botao);']]
  };
  const PGL = { site: ['Site', 'html'], py: ['Python', 'py'], js: ['JS', 'js'], lua: ['Lua', 'lua'], web: ['Tela', 'js'] };
  function code() {
    const s = S(); const lang = s.pg.lang in PGL ? s.pg.lang : 'site';
    document.body.dataset.course = lang === 'web' ? 'js' : lang;
    const isSite = lang === 'site';
    const cur = s.pg.code[lang] != null ? s.pg.code[lang] : EXAMPLES[lang][0][1];
    V.innerHTML = `<div class="pgh"><h1>Editor livre</h1><span class="sp"></span><button class="ib" id="pgEx" aria-label="Exemplos">✨</button><button class="ib" id="pgMy" aria-label="Meus códigos">📂</button></div>
      <div class="ltabs">${Object.entries(PGL).map(([k, [n]]) => `<button data-pl="${k}" data-course="${k === 'web' ? 'js' : k}" aria-pressed="${k === lang}">${k === 'web' ? '🎨' : `<img src="${LOGO[k]}" alt="">`}${n}</button>`).join('')}</div>
      <div id="pgEd"></div>
      <div class="inbox" id="pgIn" ${lang === 'web' || isSite ? 'hidden' : ''}><label>⌨️ Entradas <span class="mu" style="font-weight:500">(o que o usuário digitaria, uma por linha)</span></label><textarea id="pgInT" placeholder="Ex.: Daniel&#10;12">${esc(s.pg.input[lang] || '')}</textarea></div>
      <div class="pgbtns"><button class="btn ok" id="pgRun">▶ Rodar</button><button class="btn ghost" id="pgSave">💾 Salvar</button><button class="btn ghost" id="pgShare" aria-label="Compartilhar">📤</button></div>${isSite ? `<div class="pgbtns"><button class="btn ghost" id="pgFull">⛶ Tela cheia</button><button class="btn ghost" id="pgDown">⬇️ Baixar index.html</button></div>` : ''}
      <div id="pgOut"></div><div id="pyst" class="small mu" style="margin-top:10px"></div>`;
    pgEd = new CodeEd.Editor($('#pgEd'), { lang: PGL[lang][1], code: cur, minLines: 10, label: lang === 'web' ? 'JavaScript · com tela (#tela) e #saida' : isSite ? 'Meu site · HTML + CSS + JS' : undefined, onChange: v => { s.pg.code[lang] = v; SC.save(); }, onRun: () => run() });
    $('#pgInT') && ($('#pgInT').oninput = e => { s.pg.input[lang] = e.target.value; SC.save(); });
    $$('[data-pl]').forEach(b => b.onclick = () => { s.pg.lang = b.dataset.pl; SC.save(); go('code'); });
    $('#pgRun').onclick = () => run();
    $('#pgEx').onclick = () => sheet(`<h2>✨ Exemplos de ${PGL[lang][0]}</h2><p class="mu small" style="margin:4px 0 12px">Abra, rode e mude para ver o que acontece.</p><div class="list">${EXAMPLES[lang].map((e, i) => `<button class="li" data-ex="${i}"><span class="e">📄</span><span class="t">${e[0]}</span><span class="x">›</span></button>`).join('')}</div>`, sh => $$('[data-ex]', sh).forEach(b => b.onclick = () => { const e = EXAMPLES[lang][+b.dataset.ex]; if (pgEd.value.trim() && pgEd.value !== e[1] && !confirm('Trocar o código atual pelo exemplo?')) return; s.pg.code[lang] = e[1]; if (e[2]) s.pg.input[lang] = e[2].join('\n'); SC.save(); closeSheet(); go('code'); }));
    $('#pgMy').onclick = () => mySnips(lang);
    if (isSite) {
      $('#pgFull').onclick = () => { CodeEd.hideKeybar(); const d = document.createElement('div'); d.className = 'fullsite'; d.innerHTML = `<iframe sandbox="allow-scripts allow-modals" title="Seu site"></iframe><button class="fsx" aria-label="Fechar">✕ Fechar</button>`; document.body.appendChild(d); d.querySelector('iframe').srcdoc = Runner.webDoc(pgEd.value, true); d.querySelector('.fsx').onclick = () => d.remove(); };
      $('#pgDown').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([pgEd.value], { type: 'text/html' })); a.download = 'index.html'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); SC.toast('⬇️ Baixei o index.html (veja em Downloads)'); };
    }
    $('#pgSave').onclick = () => {
      const n = prompt('Nome do código:', s.pg.name || ''); if (!n) return;
      const ex = s.snippets.find(x => x.name === n && x.lang === lang);
      if (ex) { ex.code = pgEd.value; ex.input = s.pg.input[lang] || ''; ex.at = Date.now(); } else s.snippets.unshift({ id: Date.now().toString(36), name: n, lang, code: pgEd.value, input: s.pg.input[lang] || '', at: Date.now() });
      s.pg.name = n; SC.save(); SC.checkBadges(); SC.toast('💾 Salvo em Meus códigos');
    };
    $('#pgShare').onclick = () => { const txt = pgEd.value; if (navigator.share) navigator.share({ title: 'Meu código (StudyCode)', text: txt }).catch(() => {}); else { navigator.clipboard.writeText(txt); SC.toast('📋 Código copiado'); } };
    const st = () => { const e = $('#pyst'); if (e) e.innerHTML = lang === 'py' ? ({ off: '🐍 O Python liga quando você rodar (na 1ª vez baixa uns 12 MB, depois funciona sem internet).', loading: '<span class="spin"></span> Preparando o Python…', ready: '🐍 Python pronto!' })[Runner.pyState] : ''; };
    st(); Runner.onPy(st);
    if (lang === 'py') Runner.bootPy().catch(() => {});
    async function run() {
      CodeEd.hideKeybar(); pgEd.ta.blur(); s.runs++; SC.save(); SC.checkBadges();
      if (lang === 'web' || isSite) { $('#pgOut').innerHTML = `<div class="outcard"><div class="oh">🖥️ ${isSite ? 'Seu site' : 'Tela'}</div><iframe class="webframe${isSite ? ' page' : ''}" sandbox="allow-scripts allow-modals" title="Resultado"></iframe><div class="out" id="wOut"></div></div>`; const fr = $('#pgOut iframe'), outs = []; const h = e => { if (e.source !== fr.contentWindow || !e.data || !e.data.sc) return; if (e.data.t === 'ls' || e.data.t === 'chk') return; if (e.data.t === 'err') { const er = JSON.parse(e.data.s); $('#pgOut').insertAdjacentHTML('beforeend', teach(Runner.explain('js', { kind: 'Error', msg: er.msg, line: 0 }, pgEd.value))); } else { outs.push([e.data.t, e.data.s]); const w = $('#wOut'); if (w) w.innerHTML = outs.slice(-200).map(([t, x]) => `<div class="${t}">${esc(x)}</div>`).join(''); } }; addEventListener('message', h); fr.srcdoc = Runner.webDoc(pgEd.value, isSite); setTimeout(() => fr.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 100); return; }
      $('#pgOut').innerHTML = outCard('Rodando…', true);
      const inp = ($('#pgInT').value || '').split('\n'); while (inp.length && inp[inp.length - 1] === '') inp.pop();
      const r = await Runner.run(PGL[lang][1], pgEd.value, inp);
      $('#pgOut').innerHTML = outCard(r.ok ? `Saída · ${Math.round(r.time || 0)} ms` : 'Saída · com erro', false, r.out) + (r.ok ? '' : teach(Runner.explain(PGL[lang][1], r.err, pgEd.value)));
      pgEd.markError(r.ok ? 0 : r.err.line);
      if (!r.ok && r.err.kind === 'SemEntrada') $('#pgInT').focus();
      $('#pgOut').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }
  /* ---------- aba Zelt: a linguagem do Daniel ---------- */
  const zeltErr = e => ({ t: `Linha ${e.line}: ${SC.inline(e.t).replace(/^<p>|<\/p>$/g, '')}`, x: e.x ? `<p>${SC.inline(e.x)}</p>` : '' });
  const Zelt_EX = [
      [
          "Meu primeiro site",
          "site {\n    nome \"Meu primeiro site\"\n    fdo claro\n}\n\ntit \"Olá, mundo! 👋\" { cor roxo }\ntxt \"Este é o meu primeiro site feito em Zelt.\"\n\ncx {\n    fdo branco\n    esp 16\n    brd 12\n    som leve\n    sub \"Sobre mim\"\n    txt \"Tenho 12 anos e gosto de programar e jogar.\"\n}\n\nlst {\n    item \"Jogos\"\n    item \"Programação\"\n    item \"Minecraft\"\n}\n"
      ],
      [
          "Clique rápido",
          "site {\n    nome \"Clique rápido\"\n    fdo escuro\n    cor branco\n    cen\n}\n\n.roxo {\n    fdo roxo\n    cor branco\n    brd 12\n    tam 22\n    passar { fdo rosa }\n}\n\nv pontos = 0\nc meta = 10\n\ntit \"Clique rápido! 🎯\"\ntxt \"Pontos: [pontos] de [meta]\" { tam 24 }\n\nbot \"+1\" .roxo {\n    clicar {\n        pontos + 1\n        se pontos = meta { msg \"Ganhou! 🏆\" } sen { msg \"Continua!\" }\n    }\n}\nbot \"Zerar\" .roxo {\n    clicar { pontos = 0 }\n}\n"
      ],
      [
          "Perguntas",
          "site {\n    nome \"Perguntas\"\n    fdo claro\n}\n\nv nome = perg \"Qual é o seu nome?\"\n\ntit \"Oi, [nome]! 😄\"\ntxt \"Quantos anos você tem?\"\nv idade = cmp {\n    dica \"Sua idade\"\n    tipo numero\n}\ntxt \"Daqui 10 anos você vai ter [idade + 10] anos.\"\n"
      ],
      [
          "Meu jogo (3 páginas)",
          "site {\n    nome \"Meu jogo\"\n    fdo escuro\n    cor branco\n}\n\n.menu {\n    fdo azul\n    cor branco\n    passar { fdo ciano }\n}\n\npag #inicio {\n    tit \"🎮 Meu jogo\"\n    txt \"Bem-vindo! Escolha uma opção:\"\n    lin {\n        bot \"Como jogar\" .menu { clicar { ir #regras } }\n        bot \"Créditos\" .menu { clicar { ir #creditos } }\n    }\n}\n\npag #regras {\n    tit \"📜 Como jogar\"\n    txt \"Clique o mais rápido que puder!\"\n    bot \"Voltar\" .menu { clicar { ir #inicio } }\n}\n\npag #creditos {\n    tit \"⭐ Créditos\"\n    txt \"Criado por Daniel Loquetti\"\n    bot \"Voltar\" .menu { clicar { ir #inicio } }\n}\n"
      ],
      [
          "Segredo",
          "site {\n    nome \"Segredo\"\n    fdo claro\n}\n\ntit \"Quer ver um segredo? 🤫\"\ntxt \"O segredo é: programar é muito legal!\" #segredo {\n    fdo amarelo\n    esp 12\n    brd 10\n}\n\nlin {\n    bot \"Esconder\" {\n        clicar { #segredo esconder }\n    }\n    bot \"Mostrar\" {\n        clicar {\n            #segredo mostrar\n            #segredo anim tremer\n        }\n    }\n}\n"
      ],
      [
          "Cartão de perfil",
          "site {\n    nome \"Meu perfil\"\n    grad roxo rosa\n    cen\n}\n\ncx {\n    fdo branco\n    esp 30\n    brd 20\n    lar 280\n    som forte\n    anim surgir\n    passar { subir 6 }\n\n    tit \"Daniel\" { cor roxo }\n    txt \"Programador e gamer 🎮\" { cor cinza }\n    lin {\n        bot \"Seguir\" #seguir {\n            fdo roxo\n            cor branco\n            clicar {\n                msg \"Agora você me segue!\"\n                fdo verde\n            }\n        }\n    }\n}\n"
      ],
      [
          "Site profissional",
          "site {\n    nome \"Pulso Eventos\"\n    icone \"🎧\"\n    fdo #0b1120\n    cor branco\n}\n\n.foto {\n    brd 18\n    som forte\n    alt 340\n}\n\n.botao {\n    fdo ciano\n    cor escuro\n    neg\n    mai\n    esl 1\n    passar { subir 3; som neon }\n}\n\ntop {\n    txt \"PULSO\" { ico fone; neg; tam 22; esl 3; cor ciano }\n    men {\n        lnk \"Início\" { ir #inicio }\n        lnk \"Serviços\" { ir #servicos }\n        lnk \"Fotos\" { ir #fotos }\n        lnk \"Contato\" { ir #contato }\n    }\n}\n\ncx #inicio {\n    fdo img \"https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=1600\" escurecer\n    alt tela\n    cen\n    etq \"Som, luz e estrutura\" { cor ciano }\n    tit \"Seu evento com *energia de show*\" { tam 46; mai; des ciano }\n    txt \"Som, luz, telão e palco para festas, formaturas e empresas.\" { tam 18; opa 85 }\n    lin {\n        bot \"Pedir orçamento\" .botao { ico whatsapp; wpp \"11999999999\" \"Oi! Quero um orçamento para meu evento.\" }\n        bot \"Ver serviços\" { fdo transparente; cor branco; bor 2 branco; ir #servicos }\n    }\n}\n\ntxt \"Nossas soluções\" #servicos { cen; mai; esl 4; cor ciano; rol surgir }\nsub \"Tudo para o seu evento\" { cen; tam 34; trc ciano; rol surgir }\n\ncar {\n    auto\n    cx { fdo img \"https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=900\" escurecer; alt 380; brd 20; esp 24\n        sub \"Som profissional\" { mrg 0 }\n        txt \"Caixas potentes para qualquer tamanho de festa.\" }\n    cx { fdo img \"https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=900\" escurecer; alt 380; brd 20; esp 24\n        sub \"Iluminação\" { mrg 0 }\n        txt \"Luzes, lasers e fumaça para deixar tudo incrível.\" }\n    cx { fdo img \"https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=900\" escurecer; alt 380; brd 20; esp 24\n        sub \"Palco e telão\" { mrg 0 }\n        txt \"Estrutura completa montada pela nossa equipe.\" }\n}\n\ngra 3 {\n    cx { fdo #111c33; esp 24; brd 16; rol subir\n        txt \"\" { ico estrela; tam 30; cor ciano }\n        sub \"10 anos\" { mrg 0 }\n        txt \"de experiência em eventos.\" { opa 70 } }\n    cx { fdo #111c33; esp 24; brd 16; rol subir\n        txt \"\" { ico check; tam 30; cor ciano }\n        sub \"800 eventos\" { mrg 0 }\n        txt \"feitos com sucesso.\" { opa 70 } }\n    cx { fdo #111c33; esp 24; brd 16; rol subir\n        txt \"\" { ico relogio; tam 30; cor ciano }\n        sub \"24 horas\" { mrg 0 }\n        txt \"de suporte no dia do evento.\" { opa 70 } }\n}\n\nsub \"Veja como fica\" { cen; tam 30; trc ciano; rol surgir }\nvid \"https://www.youtube.com/watch?v=jfKfPfyJRdk\" { rol zoom }\n\nsub \"Fotos\" #fotos { cen; tam 30; trc ciano }\ngra 4 {\n    jun\n    img \"https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=600\" { amp; alt 220 }\n    img \"https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?w=600\" { amp; alt 220 }\n    img \"https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=600\" { amp; alt 220 }\n    img \"https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=600\" { amp; alt 220 }\n}\n\ncx #contato { fdo #111c33; esp 30; brd 20; cen; rol surgir\n    sub \"Fale com a gente\" { mrg 0 }\n    v nome = cmp { dica \"Seu nome\" }\n    v data = cmp { dica \"Data do evento\" }\n    bot \"Mandar no WhatsApp\" .botao { ico whatsapp; wpp \"11999999999\" \"Oi, sou [nome]! Quero um evento no dia [data].\" }\n}\n\nrod {\n    fdo #050913\n    gra 3 {\n        cx { txt \"PULSO\" { ico fone; neg; cor ciano; esl 3 }\n            txt \"Som e luz para eventos.\" { opa 70 } }\n        cx { txt \"Links\" { neg }\n            lnk \"Serviços\" { ir #servicos; cor branco }\n            lnk \"Fotos\" { ir #fotos; cor branco } }\n        cx { txt \"Contato\" { neg }\n            txt \"(11) 99999-9999\" { ico telefone; opa 80 }\n            txt \"Rua do Som, 123\" { ico local; opa 80 } }\n    }\n}\n\nbot \"\" { ico whatsapp; flu; fdo verde; cor branco; brd 100; esp 16; tam 26; som forte; wpp \"11999999999\" \"Oi!\" }\n"
      ]
  ];
  const Zelt_TAB = "### O arquivo\n| Zelt | O que faz | No HTML |\n| `site { }` | configurações do site todo, sempre no começo | `<head>` e `<body>` |\n| `nome \"...\"` | nome na aba do navegador (dentro do `site`) | `<title>` |\n| `icone \"🔥\"` | ícone da aba (dentro do `site`) | `<link rel=\"icon\">` |\n| `{ }` | o \"dentro\" de um elemento | — |\n| `;` | separa coisas na mesma linha | — |\n| `// texto` | comentário, o programa ignora | `<!-- -->` |\n### Elementos\n| Zelt | O que é | No HTML |\n| `tit` | título | `<h1>` |\n| `sub` | subtítulo | `<h2>` |\n| `txt` | texto | `<p>` |\n| `bot` | botão | `<button>` |\n| `img \"link\"` | imagem | `<img>` |\n| `lnk` | link (com `ir \"endereço\"`) | `<a>` |\n| `cx { }` | caixa: junta coisas | `<div>` |\n| `lin { }` | lado a lado | `display: flex` |\n| `lst { }` | lista | `<ul>` |\n| `item` | item da lista | `<li>` |\n| `pag #nome { }` | uma página do site | `<section>` |\n### Nomes e estilos com ponto\n| Zelt | O que faz | No HTML/CSS |\n| `txt \"Oi\" #ola` | dá um nome ao elemento | `id=\"ola\"` |\n| `.roxo { fdo roxo }` | cria um estilo com nome | `.roxo { }` |\n| `bot \"Oi\" .roxo` | usa o estilo | `class=\"roxo\"` |\n### Cores\n| Zelt | O que faz | No CSS |\n| `cor` | cor da letra | `color` |\n| `fdo` | cor do fundo | `background` |\n| `grad roxo azul` | fundo degradê | `linear-gradient` |\n| `opa 50` | transparência (0 a 100) | `opacity` |\nCores: `branco` `preto` `cinza` `vermelho` `verde` `azul` `amarelo` `laranja` `roxo` `rosa` `marrom` `ciano` `dourado` `escuro` `claro`, ou um código tipo `#8b5cf6`.\n### Texto\n| Zelt | O que faz | No CSS |\n| `tam 30` | tamanho da letra | `font-size` |\n| `neg` | negrito | `font-weight: bold` |\n| `ita` | itálico | `font-style: italic` |\n| `cen` | centraliza | `text-align: center` |\n| `fnt divertida` | fonte: `moderna` `classica` `mono` `divertida` `grossa` | `font-family` |\n### Tamanho e espaço\n| Zelt | O que faz | No CSS |\n| `lar` | largura | `width` |\n| `alt` | altura | `height` |\n| `esp` | espaço por dentro | `padding` |\n| `mrg` | espaço por fora | `margin` |\n| `brd` | cantos arredondados | `border-radius` |\n| `bor 2 preto` | borda | `border` |\n| `som` | sombra: `leve` `forte` `brilho` `neon` | `box-shadow` |\n### Efeitos\n| Zelt | O que faz | No CSS |\n| `passar { }` | muda quando passa o mouse | `:hover` |\n| `subir 5` | sobe um pouco | `transform` |\n| `anim nome` | animação: `surgir` `pular` `girar` `tremer` `pulsar` `deslizar` `piscar` `zoom` `subir` | `animation` |\n### Quando clicar\n| Zelt | O que faz | No JavaScript |\n| `clicar { }` | o que acontece ao clicar | `addEventListener(\"click\")` |\n| `msg \"Oi\"` | mostra uma mensagem | aviso na tela |\n| `fdo verde` | dentro do `clicar`: muda o próprio elemento | `style` |\n| `#ola esconder` | esconde outro elemento | `display: none` |\n| `#ola mostrar` | mostra de novo | `display` |\n| `#ola cor azul` | muda o estilo de outro elemento | `style` |\n| `ir #pagina` | vai para outra página | — |\n| `ir \"link\"` | abre um site | `window.open` |\n### Variáveis\n| Zelt | O que faz | No JavaScript |\n| `v pontos = 0` | variável (pode mudar) | `let` |\n| `c meta = 10` | constante (nunca muda) | `const` |\n| `\"Oi [nome]\"` | coloca a variável no texto | `${nome}` |\n| `pontos + 1` | soma | `pontos += 1` |\n| `pontos - 1` | tira | `pontos -= 1` |\n| `pontos = 0` | troca o valor | `pontos = 0` |\n| `v nome = perg \"...\"` | pergunta numa janelinha | `prompt()` |\n| `v nome = cmp { }` | campo para digitar | `<input>` |\n| `dica \"...\"` | texto cinza do campo | `placeholder` |\n| `tipo numero` | tipo do campo: `texto` `numero` `email` `senha` `data` `cor` | `type` |\n### Comparar\n| Zelt | O que significa | No JavaScript |\n| `se pontos = 10 { }` | se for igual | `if (pontos === 10)` |\n| `sen { }` | senão | `else` |\n| `!=` `>` `<` `>=` `<=` | diferente, maior, menor... | iguais |\n| `e` / `ou` | juntar condições | `&&` / `\\|\\|` |\n| `rep 5 { }` | repete 5 vezes | `for` |\n### Site profissional\n| Zelt | O que faz | No HTML / CSS |\n| `top { }` | topo que fica grudado lá em cima | `<header>` `position: sticky` |\n| `men { }` | menu: no celular vira o botão ☰ | `<nav>` |\n| `fdo img \"link\" escurecer` | foto de fundo, escurecida pra ler o texto | `background-image` |\n| `alt tela` | ocupa a tela inteira | `min-height: 100vh` |\n| `etq \"texto\"` | etiqueta pequena (pílula) | `<span>` |\n| `\"Oi *você*\"` + `des cor` | pinta a parte entre `*` | `<span>` colorido |\n| `mai` | tudo em maiúscula | `text-transform` |\n| `esl 4` | espaço entre as letras | `letter-spacing` |\n| `trc cor` | linha colorida embaixo do título | `::after` |\n| `car { }` | carrossel de arrastar, com bolinhas | `scroll-snap` |\n| `auto` | dentro do `car`: passa sozinho | `setInterval` |\n| `gra 3 { }` | grade com 3 colunas (no celular, 1) | `display: grid` |\n| `jun` | dentro da `gra` ou `car`: sem espaço | `gap: 0` |\n| `rod { }` | rodapé do site | `<footer>` |\n| `flu` | botão flutuante no canto | `position: fixed` |\n| `ico nome` | ícone: `whatsapp` `carrinho` `menu` `chave` `telefone` `email` `seta` `casa` `estrela` `coracao` `local` `relogio` `usuario` `busca` `play` `fone` `check` `instagram` | `<svg>` |\n| `rol surgir` | aparece com efeito quando você rola até ele | `IntersectionObserver` |\n| `vid \"link do YouTube\"` | coloca um vídeo | `<iframe>` |\n| `wpp \"número\" \"msg\"` | abre o WhatsApp com a mensagem | `wa.me` |\n| `amp` | na `img`: clica e a foto abre grande | — |\n";
  let zeltEd = null;
  function zeltShow(html) {
    sheet(`<h2>🔎 Ver por dentro</h2><p class="mu small" style="margin:4px 0 12px">Isto é o que o seu código Zelt virou: HTML, CSS e JavaScript de verdade. É isso que o navegador entende!</p><div id="dzIn"></div>`, sh => { new CodeEd.Editor($('#dzIn', sh), { lang: 'html', code: html, minLines: 4, readOnly: true, label: 'index.html (gerado pela Zelt)' }); const ta = $('#dzIn textarea', sh); if (ta) ta.readOnly = true; });
  }
  function zelt() {
    const s = S(); document.body.dataset.course = 'zelt';
    const cur = s.zeltNova != null ? s.zeltNova : Zelt_EX[0][1];
    V.innerHTML = `<div class="dzhead"><img src="${LOGO.zelt}" alt=""><div><h1 style="font-size:24px">Linguagem Zelt</h1><div class="mu small">Criada por Daniel Loquetti · vira HTML, CSS e JS</div></div></div>
      <div class="pgbtns dz3"><button class="btn ghost" id="dzTab">📖 Tabela</button><button class="btn ghost" id="dzEx">✨ Exemplos</button><button class="btn ghost" id="dzAulas">🎓 Aulas</button></div>
      <div id="dzEd"></div>
      <div class="pgbtns"><button class="btn ok" id="dzRun">▶ Rodar</button><button class="btn ghost" id="dzIn">🔎 Ver por dentro</button></div>
      <div class="pgbtns dz4"><button class="btn ghost" id="dzFull">⛶ Tela cheia</button><button class="btn ok" id="dzLink">🌐 Link do site</button><button class="btn ghost" id="dzDown">⬇️ Site</button><button class="btn ghost" id="zeltSrc">💾 .zelt</button></div>
      <div id="dzOut"></div>`;
    zeltEd = new CodeEd.Editor($('#dzEd'), { lang: 'zelt', code: cur, minLines: 12, label: 'Meu site · Zelt', onChange: v => { s.zeltNova = v; SC.save(); }, onRun: () => run() });
    const comp = () => { const r = Zelt.compile(zeltEd.value); if (!r.ok) { zeltEd.markError(r.error.line); $('#dzOut').innerHTML = teach(zeltErr(r.error)); setTimeout(() => $('#dzOut').scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 80); return null; } zeltEd.markError(0); return r.html; };
    const SBX = 'allow-scripts allow-modals allow-popups allow-popups-to-escape-sandbox';
    const fit = () => { const box = $('#dzOut .dzview'); if (!box) return; const f = box.firstChild, pc = box.classList.contains('pc'); if (pc) { const k = box.clientWidth / 1280; f.style.transform = `scale(${k})`; box.style.height = Math.round(800 * k) + 'px'; } else { f.style.transform = ''; box.style.height = ''; } };
    const run = (quiet) => { CodeEd.hideKeybar(); const h = comp(); if (!h) return; const pc = s.zeltView === 'pc'; $('#dzOut').innerHTML = `<div class="outcard"><div class="oh dzoh"><span>🖥️ Seu site</span><span class="dzsz"><button data-vw="cel" class="${pc ? '' : 'on'}">📱 Celular</button><button data-vw="pc" class="${pc ? 'on' : ''}">💻 PC</button></span></div><div class="dzview ${pc ? 'pc' : 'cel'}"><iframe class="webframe page" sandbox="${SBX}" title="Resultado"></iframe></div></div>`; $('#dzOut iframe').srcdoc = Runner.webDoc(h, true); fit();
      $$('#dzOut [data-vw]').forEach(b => b.onclick = () => { s.zeltView = b.dataset.vw; SC.save(); $$('#dzOut [data-vw]').forEach(x => x.classList.toggle('on', x === b)); const box = $('#dzOut .dzview'); box.classList.toggle('pc', b.dataset.vw === 'pc'); box.classList.toggle('cel', b.dataset.vw !== 'pc'); fit(); }); if (quiet !== true) setTimeout(() => $('#dzOut iframe').scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 100); if (!s.badges.run1) { s.runs++; SC.save(); } };
    $('#dzRun').onclick = () => run();
    $('#dzIn').onclick = () => { const h = comp(); if (h) zeltShow(h); };
    $('#dzTab').onclick = () => sheet(`<h2>📖 Tabela da Zelt</h2><p class="mu small" style="margin:4px 0 8px">Todas as palavras da linguagem e o que elas viram no HTML, CSS e JavaScript.</p><div class="md">${md(Zelt_TAB)}</div>`);
    $('#dzEx').onclick = () => sheet(`<h2>✨ Exemplos em Zelt</h2><p class="mu small" style="margin:4px 0 12px">Abra, rode e mude para ver o que acontece.</p><div class="list">${Zelt_EX.map((e, i) => `<button class="li" data-ex="${i}"><span class="e">📄</span><span class="t">${e[0]}</span><span class="x">›</span></button>`).join('')}</div>`, sh => $$('[data-ex]', sh).forEach(b => b.onclick = () => { const e = Zelt_EX[+b.dataset.ex]; if (zeltEd.value.trim() && zeltEd.value !== e[1] && !confirm('Trocar o código atual pelo exemplo?')) return; s.zeltNova = e[1]; SC.save(); closeSheet(); go('zelt'); setTimeout(() => $('#dzRun') && $('#dzRun').click(), 50); }));
    $('#dzAulas').onclick = () => { trCourse = 'zelt'; go('trilhas'); };
    $('#dzFull').onclick = () => { const h = comp(); if (!h) return; CodeEd.hideKeybar(); const d = document.createElement('div'); d.className = 'fullsite'; d.innerHTML = `<iframe sandbox="${SBX}" title="Seu site"></iframe><button class="fsx" aria-label="Fechar">✕ Fechar</button>`; document.body.appendChild(d); d.querySelector('iframe').srcdoc = Runner.webDoc(h, true); d.querySelector('.fsx').onclick = () => d.remove(); };
    $('#dzDown').onclick = () => { const h = comp(); if (!h) return; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([h], { type: 'text/html' })); a.download = 'index.html'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); SC.toast('⬇️ Baixei o index.html (veja em Downloads)'); };
    $('#zeltSrc').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([zeltEd.value], { type: 'text/plain' })); a.download = 'meu-site.zelt'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); SC.toast('💾 Baixei o meu-site.zelt (veja em Downloads)'); };
    $('#dzLink').onclick = async () => { const r = Zelt.compile(zeltEd.value); if (!r.ok) { comp(); SC.toast('Arrume o erro antes de criar o link.'); return; }
      let url; try { const z = new Uint8Array(await new Response(new Blob([zeltEd.value]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()); let b = ''; z.forEach(c => b += String.fromCharCode(c)); url = new URL('ver.html', location.href).href + '#z=' + btoa(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); } catch (e) { SC.toast('Este navegador não consegue criar o link.'); return; }
      sheet(`<h2>🌐 Link do seu site</h2><p class="mu small" style="margin:4px 0 12px">Seu site já está na internet! Mande este link para quem você quiser: ele abre no celular ou no computador de qualquer pessoa.</p><div class="dzlink">${esc(url)}</div><div class="pgbtns" style="margin-top:12px"><button class="btn ok" id="lkCopy">📋 Copiar link</button>${navigator.share ? '<button class="btn ghost" id="lkShare">📤 Mandar</button>' : ''}<button class="btn ghost" id="lkOpen">↗️ Abrir</button></div><p class="mu small" style="margin-top:12px">💡 O site fica guardado dentro do próprio link. Se você mudar o código, crie um link novo.</p>`, sh => {
        $('#lkCopy', sh).onclick = async () => { try { await navigator.clipboard.writeText(url); } catch (e) { const ta = document.createElement('textarea'); ta.value = url; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); } SC.toast('📋 Link copiado!'); };
        if ($('#lkShare', sh)) $('#lkShare', sh).onclick = () => navigator.share({ title: 'Meu site feito em Zelt', url }).catch(() => {});
        $('#lkOpen', sh).onclick = () => window.open(url, '_blank'); });
    };
    addEventListener('resize', fit);
    run(true);
  }

  function mySnips(lang) {
    const s = S(), list = s.snippets;
    sheet(`<h2>📂 Meus códigos</h2><p class="mu small" style="margin:4px 0 12px">${list.length ? 'Toque para abrir. Segure o 🗑️ para apagar.' : 'Você ainda não salvou nenhum código. Use 💾 Salvar no editor.'}</p><div class="list">${list.map((x, i) => `<div class="li"><span class="e">${x.lang === 'web' ? '🌐' : `<img src="${LOGO[x.lang]}" width="24" alt="">`}</span><button style="flex:1;text-align:left" data-sn="${i}"><div class="t">${esc(x.name)}</div><div class="d">${PGL[x.lang][0]} · ${new Date(x.at).toLocaleDateString('pt-BR')}</div></button><button class="x" data-del="${i}" aria-label="Apagar">🗑️</button></div>`).join('')}</div>`, sh => {
      $$('[data-sn]', sh).forEach(b => b.onclick = () => { const x = list[+b.dataset.sn]; s.pg.lang = x.lang; s.pg.code[x.lang] = x.code; s.pg.input[x.lang] = x.input || ''; s.pg.name = x.name; SC.save(); closeSheet(); go('code'); });
      $$('[data-del]', sh).forEach(b => b.onclick = () => { const x = list[+b.dataset.del]; if (confirm(`Apagar “${x.name}”?`)) { list.splice(+b.dataset.del, 1); SC.save(); closeSheet(true); mySnips(lang); } });
    });
  }

  /* ================= CADERNO ================= */
  let nbTab = 'res';
  function caderno() {
    const s = S(); const c = course(trCourse || s.last || s.first); document.body.dataset.course = c.id;
    const doneL = c.all.filter(l => s.done[l.id] && l.note);
    V.innerHTML = `<div class="pgh"><h1>Caderno</h1></div>
      <div class="ltabs">${SC.ORDER.map(id => `<button data-nc="${id}" data-course="${id}" aria-pressed="${id === c.id}"><img src="${LOGO[id]}" alt="">${course(id).short}</button>`).join('')}</div>
      <div class="chips" style="margin-bottom:14px">${[['res', '📒 Resumos'], ['glo', '📖 Glossário'], ['err', '🔁 Revisar erros'], ['cola', '🧾 Cola rápida']].map(([k, n]) => `<button class="chip" data-nt="${k}" aria-pressed="${nbTab === k}">${n}</button>`).join('')}</div>
      <div class="search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="nbQ" placeholder="Procurar no caderno…" aria-label="Procurar"></div><div id="nbB"></div>`;
    $$('[data-nc]').forEach(b => b.onclick = () => { trCourse = b.dataset.nc; go('caderno'); });
    $$('[data-nt]').forEach(b => b.onclick = () => { nbTab = b.dataset.nt; go('caderno'); });
    const render = q => {
      q = (q || '').toLowerCase(); let h = '';
      if (nbTab === 'res') {
        const items = doneL.filter(l => !q || (l.t + l.note).toLowerCase().includes(q));
        h = items.length ? items.map(l => `<div class="nb-item"><h3>✅ ${esc(l.t)}</h3><div class="md">${md(l.note, c.id)}</div></div>`).join('') : `<div class="empty-st"><div class="e">📒</div>${doneL.length ? 'Nada encontrado.' : 'Os resumos aparecem aqui conforme você termina as aulas de ' + c.name + '.'}</div>`;
      } else if (nbTab === 'glo') {
        const g = (c.glossary || []).filter(([t, d]) => !q || (t + d).toLowerCase().includes(q));
        h = `<div class="card"><dl class="gl" style="margin:0">${g.map(([t, d]) => `<dt>${SC.inline(t)}</dt><dd>${SC.inline(d)}</dd>`).join('')}</dl></div>`;
      } else if (nbTab === 'err') {
        const ks = Object.entries(s.mistakes).filter(([k]) => k.startsWith(c.id + '-') || c.all.some(l => k.startsWith(l.id + ':'))).sort((a, b) => b[1] - a[1]);
        const ls = []; ks.forEach(([k, n]) => { const l = c.all.find(l => k.startsWith(l.id + ':')); if (l && !ls.find(x => x.l === l)) ls.push({ l, n }); });
        const f = ls.filter(x => !q || x.l.t.toLowerCase().includes(q));
        h = f.length ? `<p class="mu small" style="margin:0 2px 10px">Aulas onde você errou alguma coisa. Refazer é o melhor jeito de fixar!</p><div class="list">${f.map(x => `<button class="li" data-rl="${x.l.id}"><span class="e">🔁</span><div><div class="t">${esc(x.l.t)}</div><div class="d">${x.n} erro${x.n > 1 ? 's' : ''} · Módulo ${x.l.mi + 1}</div></div><span class="x">›</span></button>`).join('')}</div>` : `<div class="empty-st"><div class="e">🎯</div>Nenhum erro para revisar em ${c.name}. Mandou bem!</div>`;
      } else {
        const ch = (c.cheat || []).filter(([t, x]) => !q || (t + x).toLowerCase().includes(q));
        h = ch.map(([t, x]) => `<div class="nb-item"><h3>${esc(t)}</h3><div class="md">${md('```' + c.id + ' norun\n' + x + '\n```', c.id)}</div></div>`).join('');
      }
      $('#nbB').innerHTML = h; bindBlocks($('#nbB'), c.id);
      $$('[data-rl]').forEach(b => b.onclick = () => openLesson(findLesson(b.dataset.rl)));
    };
    $('#nbQ').oninput = e => render(e.target.value); render('');
  }

  /* ================= PERFIL ================= */
  function perfil() {
    const s = S(), lv = SC.lvlOf(s.xp), nd = Object.keys(s.done).length, nEx = Object.values(s.ex).filter(x => x.ok).length;
    const certs = SC.ORDER.filter(c => SC.doneIn(c) === course(c).all.length);
    V.innerHTML = `<div class="prof"><div class="av">${s.av}</div><h1>${esc(s.name)}</h1><div class="mu" style="font-weight:700">Nível ${lv} · ${SC.titleOf(lv)}</div><button class="btn sm ghost" id="pEdit" style="margin-top:10px">✏️ Editar perfil</button></div>
      <div class="grid3" style="margin-top:18px"><div class="stat"><b>⚡ ${s.xp}</b><span>XP total</span></div><div class="stat"><b>🔥 ${SC.streak()}</b><span>Dias seguidos</span></div><div class="stat"><b>📚 ${nd}</b><span>Aulas feitas</span></div></div>
      <div class="grid3" style="margin-top:10px"><div class="stat"><b>💻 ${nEx}</b><span>Exercícios</span></div><div class="stat"><b>🐛 ${s.fixed}</b><span>Erros consertados</span></div><div class="stat"><b>▶️ ${s.runs}</b><span>Códigos rodados</span></div></div>
      <div class="sec"><h2>Progresso</h2></div><div class="card">${SC.ORDER.map(id => `<div class="row" data-course="${id}" style="margin:6px 0 12px"><img src="${LOGO[id]}" width="30" alt=""><div style="flex:1"><div class="row" style="justify-content:space-between"><b>${course(id).name}</b><span class="small mu">${SC.doneIn(id)}/${course(id).all.length}</span></div><div class="lvbar" style="background:var(--s3);height:8px;margin-top:6px"><i style="width:${pct(id)}%;background:var(--c)"></i></div></div></div>`).join('')}${week()}</div>
      <div class="sec"><h2>Certificados</h2></div>${certs.length ? `<div class="list">${certs.map(c => `<button class="li" data-cert="${c}"><span class="e">🎓</span><div><div class="t">${course(c).name}</div><div class="d">Toque para ver e compartilhar</div></div><span class="x">›</span></button>`).join('')}</div>` : `<div class="card mu" style="font-size:15px">🎓 Termine um curso inteiro para ganhar seu certificado com seu nome.</div>`}
      <div class="sec"><h2>Medalhas</h2><span class="pill">${Object.keys(s.badges).length}/${SC.BADGES.length}</span></div>
      <div class="badges">${SC.BADGES.map(([id, e, n, d]) => `<button class="badge ${s.badges[id] ? 'on' : 'off'}" data-bd="${id}"><div class="e">${e}</div><span>${n}</span></button>`).join('')}</div>
      <div class="sec"><h2>Configurações</h2></div>
      <div class="card" style="padding:6px 16px">
        <div class="set"><div style="flex:1"><div class="t">Tema</div></div><div class="seg" id="sTheme"><button data-v="dark" aria-pressed="${s.cfg.theme === 'dark'}">🌙 Escuro</button><button data-v="light" aria-pressed="${s.cfg.theme === 'light'}">☀️ Claro</button></div></div>
        <div class="set"><div style="flex:1"><div class="t">Tamanho do texto</div></div><div class="seg" id="sFs">${[[15, 'P'], [16, 'M'], [18, 'G']].map(([v, n]) => `<button data-v="${v}" aria-pressed="${s.cfg.fs === v}">${n}</button>`).join('')}</div></div>
        <div class="set"><div style="flex:1"><div class="t">Tamanho do código</div></div><div class="seg" id="sCfs">${[[13, 'P'], [14, 'M'], [16, 'G']].map(([v, n]) => `<button data-v="${v}" aria-pressed="${s.cfg.cfs === v}">${n}</button>`).join('')}</div></div>
        <div class="set"><div style="flex:1"><div class="t">Fechar parênteses sozinho</div><div class="d">Ao digitar ( [ { o editor já coloca o par</div></div><button class="sw" data-sw="autoClose" aria-pressed="${s.cfg.autoClose}" aria-label="Fechar parênteses sozinho"></button></div>
        <div class="set"><div style="flex:1"><div class="t">Sons</div></div><button class="sw" data-sw="sound" aria-pressed="${s.cfg.sound}" aria-label="Sons"></button></div>
        <div class="set"><div style="flex:1"><div class="t">Vibração</div></div><button class="sw" data-sw="vib" aria-pressed="${s.cfg.vib}" aria-label="Vibração"></button></div>
      </div>
      <div class="sec"><h2>Seus dados</h2></div>
      <div class="list"><button class="li" id="pBk"><span class="e">📤</span><div><div class="t">Fazer backup</div><div class="d">Salva seu progresso num arquivo</div></div></button><button class="li" id="pRs"><span class="e">📥</span><div><div class="t">Restaurar backup</div><div class="d">Volta o progresso de um arquivo</div></div></button><button class="li" id="pDel"><span class="e">🗑️</span><div><div class="t" style="color:var(--bad)">Apagar todo o progresso</div></div></button></div>
      <input type="file" id="pFile" accept=".json,application/json" hidden>
      <div class="credit">StudyCode · criado por <b>Daniel Loquetti</b><br>Python por Pyodide · Lua por Fengari</div>`;
    $('#pEdit').onclick = editProfile;
    $$('[data-cert]').forEach(b => b.onclick = () => certificate(b.dataset.cert));
    $$('[data-bd]').forEach(b => b.onclick = () => { const B = SC.BADGES.find(x => x[0] === b.dataset.bd); SC.toast(`${B[1]} ${B[2]}: ${s.badges[B[0]] ? 'conquistada em ' + new Date(s.badges[B[0]]).toLocaleDateString('pt-BR') : B[3]}`); });
    const seg = (id, key, num) => $$(`#${id} button`).forEach(b => b.onclick = () => { s.cfg[key] = num ? +b.dataset.v : b.dataset.v; SC.save(); SC.applyCfg(); go('perfil'); });
    seg('sTheme', 'theme'); seg('sFs', 'fs', 1); seg('sCfs', 'cfs', 1);
    $$('[data-sw]').forEach(b => b.onclick = () => { const k = b.dataset.sw; s.cfg[k] = !s.cfg[k]; b.setAttribute('aria-pressed', s.cfg[k]); SC.save(); });
    $('#pBk').onclick = backup;
    $('#pRs').onclick = () => $('#pFile').click();
    $('#pFile').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { const d = JSON.parse(await f.text()); if (!d || d.app !== 'studycode' || !d.data) throw 0; if (!confirm('Trocar o progresso atual pelo do backup?')) return; SC.S = Object.assign(SC.DEF(), d.data); SC.saveNow(); SC.applyCfg(); SC.toast('✅ Backup restaurado'); go('perfil'); } catch (x) { SC.toast('⚠️ Esse arquivo não é um backup do StudyCode'); } };
    $('#pDel').onclick = () => { if (confirm('Apagar TODO o progresso, XP e medalhas? Não dá para desfazer.') && confirm('Tem certeza mesmo?')) { localStorage.removeItem(SC.KEY); SC.S = SC.DEF(); SC.saveNow(); location.reload(); } };
  }
  function week() {
    const d = new Date(), ds = []; for (let i = 6; i >= 0; i--) { const x = new Date(d); x.setDate(d.getDate() - i); ds.push(x); }
    const max = Math.max(30, ...ds.map(x => S().days[SC.today(x)] || 0));
    return `<div style="margin-top:14px"><b style="font-size:14px">XP nos últimos 7 dias</b><div style="display:flex;gap:8px;align-items:flex-end;height:90px;margin-top:10px">${ds.map(x => { const v = S().days[SC.today(x)] || 0; return `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;height:100%;justify-content:flex-end"><span class="small mu" style="font-size:11px">${v || ''}</span><div style="width:100%;border-radius:8px;background:${v ? 'var(--grad)' : 'var(--s3)'};height:${Math.max(6, v / max * 60)}px"></div><span class="small mu" style="font-size:11px;font-weight:700">${'DSTQQSS'[x.getDay()]}</span></div>`; }).join('')}</div></div>`;
  }
  function editProfile() {
    const s = S(), AV = ['🦊', '🐱', '🐼', '🦁', '🐸', '🐵', '🦄', '🐲', '🤖', '👾', '🚀', '😎']; let av = s.av;
    sheet(`<h2>Editar perfil</h2><div class="field"><label for="eN">Nome</label><input id="eN" maxlength="30" value="${esc(s.name)}"></div><div class="field"><label>Avatar</label><div class="avs">${AV.map(a => `<button data-av="${a}" aria-pressed="${a === av}">${a}</button>`).join('')}</div></div><button class="btn pri block" id="eOk" style="margin-top:10px">Salvar</button>`, sh => {
      $$('[data-av]', sh).forEach(b => b.onclick = () => { av = b.dataset.av; $$('[data-av]', sh).forEach(x => x.setAttribute('aria-pressed', x === b)); });
      $('#eOk', sh).onclick = () => { const n = $('#eN', sh).value.trim(); if (!n) return; s.name = n; s.av = av; SC.save(); closeSheet(); go('perfil'); };
    });
  }
  function backup() {
    const blob = new Blob([JSON.stringify({ app: 'studycode', v: 1, at: new Date().toISOString(), data: S() })], { type: 'application/json' });
    const name = `studycode-backup-${SC.today()}.json`, file = new File([blob], name, { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file], title: 'Backup do StudyCode' }).catch(() => {});
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
  }

  /* --- certificado --- */
  async function certificate(cid) {
    const c = course(cid), s = S(); const W = 1600, H = 1130;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
    await document.fonts.ready.catch(() => {});
    const bg = x.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#120f2e'); bg.addColorStop(1, '#0a1a2e'); x.fillStyle = bg; x.fillRect(0, 0, W, H);
    const gr = x.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, '#8b5cf6'); gr.addColorStop(.5, '#6366f1'); gr.addColorStop(1, '#06b6d4');
    x.strokeStyle = gr; x.lineWidth = 18; x.strokeRect(40, 40, W - 80, H - 80); x.lineWidth = 2; x.globalAlpha = .5; x.strokeRect(70, 70, W - 140, H - 140); x.globalAlpha = 1;
    const img = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
    const lg = await img('icons/logo.svg'), cl = await img(LOGO[cid]);
    if (lg) x.drawImage(lg, W / 2 - 70, 120, 140, 140);
    x.textAlign = 'center'; x.fillStyle = '#fff';
    x.font = '800 40px Jakarta, sans-serif'; x.fillText('StudyCode', W / 2, 310);
    x.font = '700 30px Jakarta, sans-serif'; x.fillStyle = '#a5b4fc'; x.fillText('C E R T I F I C A D O', W / 2, 390);
    x.fillStyle = '#cbd5e1'; x.font = '400 34px Jakarta, sans-serif'; x.fillText('Certificamos que', W / 2, 480);
    x.fillStyle = gr; x.font = '800 96px Jakarta, sans-serif'; x.fillText(s.name, W / 2, 590);
    x.fillStyle = '#cbd5e1'; x.font = '400 34px Jakarta, sans-serif'; x.fillText(`concluiu o curso completo de`, W / 2, 670);
    if (cl) x.drawImage(cl, W / 2 - 230, 712, 64, 64);
    x.fillStyle = '#fff'; x.font = '800 62px Jakarta, sans-serif'; x.textAlign = 'left'; x.fillText(c.name, W / 2 - 150, 768); x.textAlign = 'center';
    x.fillStyle = '#94a3b8'; x.font = '400 28px Jakarta, sans-serif'; x.fillText(`${c.all.length} aulas · ${c.modules.length} módulos · do básico ao avançado`, W / 2, 840);
    const last = Math.max(...c.all.map(l => (s.done[l.id] || {}).at || 0));
    x.font = '600 28px Jakarta, sans-serif'; x.fillStyle = '#e2e8f0'; x.fillText(new Date(last || Date.now()).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' }), W / 2 - 380, 980);
    x.fillText('StudyCode · Daniel Loquetti', W / 2 + 380, 980);
    x.strokeStyle = '#475569'; x.lineWidth = 2; x.beginPath(); x.moveTo(W / 2 - 560, 935); x.lineTo(W / 2 - 200, 935); x.moveTo(W / 2 + 200, 935); x.lineTo(W / 2 + 560, 935); x.stroke();
    x.font = '400 22px Jakarta, sans-serif'; x.fillStyle = '#64748b'; x.fillText('Data de conclusão', W / 2 - 380, 1015); x.fillText('Plataforma', W / 2 + 380, 1015);
    const url = cv.toDataURL('image/png');
    sheet(`<h2>🎓 Certificado · ${c.name}</h2><img src="${url}" alt="Certificado" style="width:100%;border-radius:14px;margin:12px 0;box-shadow:var(--sh)"><button class="btn pri block" id="cSh">📤 Compartilhar / salvar</button>`, sh => {
      $('#cSh', sh).onclick = () => cv.toBlob(b => { const f = new File([b], `certificado-${cid}.png`, { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f], title: 'Meu certificado StudyCode' }).catch(() => {}); else { const a = document.createElement('a'); a.href = url; a.download = f.name; a.click(); } });
    });
  }

  /* ---------- começar ---------- */
  window.__sc = { go, openLesson, findLesson, get lesson() { return lessonState; } };
  // uma vez: manda para o Pastas Online o resumo das aulas do curso de sites feitas antes do resumo automático existir (o Módulo 1 já está lá)
  const backfill = () => { const s = S(); if (s.resumoBack2 || !window.Resumo) return; const c = course('site'); if (!c) return;
    const ls = c.all.filter(l => l.mi > 0 && s.done[l.id]).sort((a, b) => (s.done[a.id].at || 0) - (s.done[b.id].at || 0));
    Promise.all(ls.map(l => Resumo.send(l, s, c.name, s.done[l.id].at))).then(r => { if (r.every(Boolean)) { s.resumoBack2 = 1; SC.save(); } }); };
  SC.ready.then(() => { SC.checkBadges(); try { backfill(); } catch (e) {} go('home'); }).catch(e => { V.innerHTML = `<div class="empty-st"><div class="e">📡</div>Não consegui carregar as aulas. Confira a internet e abra de novo.<br><small>${esc(e.message)}</small></div>`; });
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();

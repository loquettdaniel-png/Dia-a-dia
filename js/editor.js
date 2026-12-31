/* StudyCode · editor de código com cores, números de linha e teclado de símbolos */
(function () {
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const W = s => new Set(s.split(' '));
  const LANGS = {
    js: {
      kw: W('break case catch class const continue default delete do else export extends finally for function if import in instanceof let new of return switch this throw try typeof var void while yield async await static get set super'),
      lit: W('true false null undefined NaN Infinity'),
      bi: W('console Math JSON Array Object String Number Boolean prompt alert document window parseInt parseFloat setTimeout setInterval clearInterval clearTimeout Date Promise Map Set Symbol requestAnimationFrame isNaN'),
      re: /(\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|(`(?:\\[\s\S]|[^`\\])*`?|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)|(\b\d+(?:\.\d+)?(?:e[+-]?\d+)?\b|\b0x[\da-f]+\b)|([A-Za-z_$][\w$]*)|(=>|===|!==|[-+*/%=<>!&|?:^~]+)/gi
    },
    py: {
      kw: W('and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case'),
      lit: W('True False None'),
      bi: W('print input len range int float str list dict set tuple type sum min max abs round sorted enumerate zip map filter open isinstance bool chr ord any all reversed self super format math random'),
      re: /(#[^\n]*)|([rRbBfF]{0,2}(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?))|(\b\d+(?:\.\d+)?(?:e[+-]?\d+)?\b)|([A-Za-z_][\w]*)|(==|!=|<=|>=|\*\*|\/\/|->|[-+*/%=<>!&|^~@:]+)/g
    },
    lua: {
      kw: W('and break do else elseif end for function goto if in local not or repeat return then until while'),
      lit: W('true false nil'),
      bi: W('print io string table math os pairs ipairs tostring tonumber type pcall error select setmetatable getmetatable require rawget rawset next assert unpack coroutine self game workspace script Instance Vector3 Color3 task wait'),
      re: /(--\[\[[\s\S]*?(?:\]\]|$)|--[^\n]*)|(\[\[[\s\S]*?(?:\]\]|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)|(\b\d+(?:\.\d+)?(?:e[+-]?\d+)?\b|\b0x[\da-f]+\b)|([A-Za-z_][\w]*)|(==|~=|<=|>=|\.\.\.?|[-+*/%^#=<>:]+)/gi
    },
    html: {}
  };
  function hl(code, lang) {
    if (lang === 'zelt') return window.Zelt ? Zelt.hl(code) : esc(code);
    const L = LANGS[lang];
    if (!L || !L.re) return hlHtml(code);
    let out = '', last = 0, m; const re = new RegExp(L.re.source, L.re.flags);
    while ((m = re.exec(code))) {
      if (m.index > last) out += esc(code.slice(last, m.index));
      const t = m[0]; let cls = '';
      if (m[1]) cls = 'com'; else if (m[2]) cls = 'str'; else if (m[3]) cls = 'num';
      else if (m[4]) { if (L.kw.has(t)) cls = 'kw'; else if (L.lit.has(t)) cls = 'lit'; else if (L.bi.has(t)) cls = 'bi'; else if (/^\s*\(/.test(code.slice(re.lastIndex, re.lastIndex + 3))) cls = 'fn'; }
      else if (m[5]) cls = 'op';
      out += cls ? `<span class="k-${cls}">${esc(t)}</span>` : esc(t);
      last = re.lastIndex; if (!t.length) re.lastIndex++;
    }
    return out + esc(code.slice(last));
  }
  function hlCss(code) {
    return esc(code).replace(/(\/\*[\s\S]*?\*\/)|([\w-]+)(\s*:)([^;{}]*)|([^{};]+)(?=\{)/g, (all, com, prop, colon, val, sel) => {
      if (com) return `<span class="k-com">${com}</span>`;
      if (sel) return `<span class="k-tag">${sel}</span>`;
      return `<span class="k-at">${prop}</span>${colon}<span class="k-str">${val}</span>`;
    });
  }
  function hlHtml(code) {
    let out = '', last = 0; const re = /(<(style|script)\b[^>]*>)([\s\S]*?)(<\/\2>|$)/gi; let m;
    while ((m = re.exec(code))) { out += hlTags(code.slice(last, m.index)) + hlTags(m[1]) + (m[2].toLowerCase() === 'style' ? hlCss(m[3]) : hl(m[3], 'js')) + hlTags(m[4]); last = re.lastIndex; if (!m[0].length) re.lastIndex++; }
    return out + hlTags(code.slice(last));
  }
  function hlTags(code) {
    return esc(code).replace(/(&lt;!--[\s\S]*?--&gt;)|(&lt;\/?)([a-z][\w-]*)([^&]*?)(\/?&gt;)/gi, (all, com, a, tag, attrs, b) => {
      if (com) return `<span class="k-com">${com}</span>`;
      const at = attrs.replace(/([\w-]+)(=)("[^"]*"|'[^']*')?/g, (x, n, eq, v) => `<span class="k-at">${n}</span>${eq}${v ? `<span class="k-str">${v}</span>` : ''}`);
      return `<span class="k-op">${a}</span><span class="k-tag">${tag}</span>${at}<span class="k-op">${b}</span>`;
    });
  }

  /* --- teclado de símbolos (fica em cima do teclado do celular) --- */
  const KEYS = {
    js: ['⇥', '>=', '!==', '<=', '===', '>', '<', '=', '(', ')', '{', '}', '[', ']', '"', "'", '`', ';', '+', '-', '*', '/', '!', '&&', '||', '.', ',', ':', '=>', '$', '_', '%'],
    py: ['⇥', '>=', '!=', '<=', '==', '>', '<', '=', '(', ')', ':', '"', "'", '[', ']', '{', '}', '+', '-', '*', '/', '.', ',', '#', '_', '%', 'f"'],
    lua: ['⇥', '>=', '~=', '<=', '==', '>', '<', '(', ')', '"', "'", '..', '=', '{', '}', '[', ']', '#', '+', '-', '*', '/', '.', ',', ':', '_', '%', 'end'],
    zelt: ['⇥', '{', '}', '"', ';', '#', '.', '[', ']', '=', '+', '-', '>', '<', '!=', '>=', '<=', '//', '%', '*', '/'],
    html: ['⇥', '<', '>', '</', '"', '=', '{', '}', ':', ';', '(', ')', '.', '#', "'", '`', '${', '>=', '!==', '<=', '===', '=>', '+', '-', '!', '&&', '||', ',', '_', '%']
  };
  let active = null;
  const kb = () => document.getElementById('keybar');
  function placeKeybar() {
    const k = kb(); if (!k || k.hidden) return;
    const vv = window.visualViewport;
    const bottom = vv ? Math.max(0, window.innerHeight - (vv.height + vv.offsetTop)) : 0;
    k.style.bottom = bottom + 'px';
  }
  if (window.visualViewport) { visualViewport.addEventListener('resize', placeKeybar); visualViewport.addEventListener('scroll', placeKeybar); }
  function showKeybar(ed) {
    const k = kb(); if (!k) return; active = ed;
    const keys = KEYS[ed.lang] || KEYS.js;
    k.innerHTML = `<button class="w" data-k="undo" aria-label="Desfazer">↶</button><button class="w" data-k="left" aria-label="Esquerda">←</button><button class="w" data-k="right" aria-label="Direita">→</button>` + keys.map(x => `<button data-k="${esc(x)}">${x === '⇥' ? '⇥ Tab' : esc(x)}</button>`).join('') + (ed.onRun ? `<button class="w run" data-k="run">${esc(ed.runLabel || '▶ Rodar')}</button>` : '') + `<button class="w" data-k="hide" aria-label="Fechar teclado">⌄</button>`;
    k.hidden = false; document.body.classList.add('kb'); placeKeybar();
  }
  function hideKeybar() { const k = kb(); if (k) k.hidden = true; document.body.classList.remove('kb'); active = null; }
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest('#keybar button'); if (!b || !active) return;
    e.preventDefault(); const k = b.dataset.k, ed = active, ta = ed.ta;
    if (k === 'hide') { ta.blur(); return; }
    if (k === 'run') { ta.blur(); ed.onRun && ed.onRun(); return; }
    if (k === 'undo') { document.execCommand('undo'); ed.refresh(); return; }
    if (k === 'left' || k === 'right') { const p = Math.max(0, Math.min(ta.value.length, ta.selectionStart + (k === 'left' ? -1 : 1))); ta.setSelectionRange(p, p); return; }
    if (k === '⇥') { ed.insert('    '); return; }
    const pairs = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'", '`': '`' };
    if (pairs[k] && ed.autoClose()) { const s = ta.selectionStart, e2 = ta.selectionEnd, sel = ta.value.slice(s, e2); ed.insert(k + sel + pairs[k]); ta.setSelectionRange(s + 1 + sel.length, s + 1 + sel.length); return; }
    if (k === '${') { ed.insert('${}'); const p = ta.selectionStart - 1; ta.setSelectionRange(p, p); return; }
    if (k === 'f"') { ed.insert('f""'); const p = ta.selectionStart - 1; ta.setSelectionRange(p, p); return; }
    if (k === 'end') { ed.insert('end'); return; }
    ed.insert(k);
  });

  class Editor {
    constructor(host, { lang = 'js', code = '', onChange, onRun, runLabel, label, minLines = 5, readOnly = false } = {}) {
      this.runLabel = runLabel; this.lang = lang; this.onChange = onChange; this.onRun = onRun; this.minLines = minLines;
      host.innerHTML = `<div class="editor"><div class="eh"><span class="dot"></span><span class="lbl">${esc(label || ({ js: 'JavaScript', py: 'Python', lua: 'Lua', html: 'Site · HTML + CSS + JS', zelt: 'Zelt' })[lang])}</span><span class="sp"></span><button data-e="copy">Copiar</button><button data-e="clear">Limpar</button></div><div class="eb"><div class="gut"></div><div class="ew"><pre class="hl" aria-hidden="true"></pre><textarea class="code" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="Editor de código"></textarea></div></div></div>`;
      this.el = host.firstChild; this.ta = this.el.querySelector('textarea'); this.pre = this.el.querySelector('pre'); this.gut = this.el.querySelector('.gut'); this.ew = this.el.querySelector('.ew');
      this.ta.value = code; this.ta.readOnly = readOnly; this.errLine = 0;
      this.ta.addEventListener('input', () => { this.errLine = 0; this.refresh(); this.onChange && this.onChange(this.ta.value); });
      this.ta.addEventListener('scroll', () => { this.pre.style.transform = `translateX(${-this.ta.scrollLeft}px)`; const el = this.ew.querySelector('.errl'); if (el) el.style.transform = ''; });
      this.ta.addEventListener('focus', () => showKeybar(this));
      // se tocar numa linha que só tem comentário (ex.: "# escreva aqui embaixo"), leva o cursor para a linha de baixo
      this.ta.addEventListener('pointerup', () => setTimeout(() => {
        const ta = this.ta, v = ta.value, c = ta.selectionStart; if (c !== ta.selectionEnd) return;
        const a = v.lastIndexOf('\n', c - 1) + 1, b = v.indexOf('\n', c), line = v.slice(a, b < 0 ? v.length : b).trim();
        if (!/^(#|\/\/|--)/.test(line) || (b >= 0 && v.slice(b + 1).trim() !== '')) return;
        if (b < 0) { ta.setSelectionRange(v.length, v.length); this.insert('\n'); } else ta.setSelectionRange(b + 1, b + 1);
      }, 0));
      this.ta.addEventListener('blur', () => setTimeout(() => { if (active === this && document.activeElement !== this.ta) hideKeybar(); }, 60));
      this.ta.addEventListener('beforeinput', e => this.before(e));
      this.ta.addEventListener('keydown', e => { if (e.key === 'Tab') { e.preventDefault(); this.insert('    '); } if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); this.onRun && this.onRun(); } });
      this.el.querySelector('[data-e=copy]').onclick = () => { navigator.clipboard && navigator.clipboard.writeText(this.ta.value).then(() => window.SC && SC.toast('📋 Código copiado')); };
      this.el.querySelector('[data-e=clear]').onclick = () => { if (!this.ta.value || confirm('Apagar todo o código deste editor?')) { this.ta.focus(); this.ta.select(); document.execCommand('delete'); if (this.ta.value) this.set(''); this.onChange && this.onChange(''); } };
      this.refresh();
    }
    autoClose() { return !(window.SC && SC.S && SC.S.cfg && SC.S.cfg.autoClose === false); }
    get value() { return this.ta.value; }
    set(v) { this.ta.value = v; this.errLine = 0; this.refresh(); }
    insert(text) {
      const ta = this.ta; ta.focus();
      if (!document.execCommand('insertText', false, text)) { const s = ta.selectionStart; ta.setRangeText(text, s, ta.selectionEnd, 'end'); }
      this.refresh(); this.onChange && this.onChange(ta.value);
    }
    before(e) {
      const ta = this.ta; if (ta.readOnly) return;
      const t = e.inputType, s = ta.selectionStart, v = ta.value;
      if (t === 'insertLineBreak' || t === 'insertParagraph' || (t === 'insertText' && e.data === '\n')) {
        e.preventDefault();
        const ls = v.lastIndexOf('\n', s - 1) + 1, line = v.slice(ls, s), ind = line.match(/^[ \t]*/)[0], tr = line.trimEnd();
        let extra = '';
        if (this.lang === 'py' && /:\s*(#.*)?$/.test(tr)) extra = '    ';
        if ((this.lang === 'js' || this.lang === 'html' || this.lang === 'zelt') && /[{[(]$/.test(tr)) extra = '    ';
        if (this.lang === 'html' && /<(html|head|body|div|section|ul|ol|nav|header|footer|main|style|script|form|table|tr|article|label|button)\b[^>]*>$/i.test(tr)) { const tg = tr.match(/<(\w+)[^>]*>$/)[1]; if (v.slice(s).startsWith('</' + tg)) { this.insert('\n' + ind + '    ' + '\n' + ind); const p = s + 1 + ind.length + 4; ta.setSelectionRange(p, p); return; } extra = '    '; }
        if (this.lang === 'lua' && (/\b(then|do|else|repeat)\s*$/.test(tr) || /\bfunction\b[^)]*\)\s*$/.test(tr) || /[{(]$/.test(tr))) extra = '    ';
        const next = v[s];
        if (extra && ((next === '}' || next === ']' || next === ')') && /[{[(]$/.test(tr))) { this.insert('\n' + ind + extra + '\n' + ind); const p = s + 1 + ind.length + extra.length; ta.setSelectionRange(p, p); return; }
        this.insert('\n' + ind + extra); return;
      }
      if (t === 'insertText' && e.data === '>' && this.lang === 'html' && this.autoClose() && s === ta.selectionEnd) {
        const m = v.slice(0, s).match(/<([a-zA-Z][\w-]*)(\s[^<>]*)?$/);
        if (m && !/^(br|img|input|meta|link|hr|area|base|col|embed|source|track|wbr)$/i.test(m[1]) && !/\/$/.test(m[2] || '')) { e.preventDefault(); this.insert('></' + m[1] + '>'); ta.setSelectionRange(s + 1, s + 1); return; }
      }
      // '}' sozinho na linha volta um nível (fica alinhado com quem abriu)
      if (t === 'insertText' && e.data === '}' && s === ta.selectionEnd && (this.lang === 'zelt' || this.lang === 'js') && v[s] !== '}') {
        const ls = v.lastIndexOf('\n', s - 1) + 1, before = v.slice(ls, s);
        const m = /^ *$/.test(before) && v.slice(s).match(/^[ \t]*\n([ \t]*)\}/);
        if (m) { e.preventDefault(); ta.setSelectionRange(ls, s + m[0].length); document.execCommand('insertText', false, m[1] + '}'); this.refresh(); this.onChange && this.onChange(ta.value); return; }
        if (before.length >= 4 && /^ +$/.test(before)) { e.preventDefault(); ta.setSelectionRange(s - 4, s); document.execCommand('insertText', false, '}'); this.refresh(); this.onChange && this.onChange(ta.value); return; }
      }
      if (t === 'insertText' && e.data && e.data.length === 1 && this.autoClose()) {
        const c = e.data, pairs = { '(': ')', '[': ']', '{': '}' }, next = v[s];
        if (pairs[c] && s === ta.selectionEnd && (!next || /[\s)\]};,]/.test(next))) { e.preventDefault(); this.insert(c + pairs[c]); ta.setSelectionRange(s + 1, s + 1); return; }
        if ((c === ')' || c === ']' || c === '}') && next === c && s === ta.selectionEnd) { e.preventDefault(); ta.setSelectionRange(s + 1, s + 1); return; }
        if ((c === '"' || c === "'") && next === c && s === ta.selectionEnd) { e.preventDefault(); ta.setSelectionRange(s + 1, s + 1); return; }
      }
      if (t === 'deleteContentBackward' && s === ta.selectionEnd && s > 0) {
        const ls = v.lastIndexOf('\n', s - 1) + 1, before = v.slice(ls, s);
        if (before.length >= 4 && /^ +$/.test(before) && before.length % 4 === 0) { e.preventDefault(); ta.setSelectionRange(s - 4, s); document.execCommand('delete'); this.refresh(); this.onChange && this.onChange(ta.value); return; }
        const pc = v[s - 1], nc = v[s], pr = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'" };
        if (pr[pc] && pr[pc] === nc) { e.preventDefault(); ta.setSelectionRange(s - 1, s + 1); document.execCommand('delete'); this.refresh(); this.onChange && this.onChange(ta.value); }
      }
    }
    refresh() {
      const v = this.ta.value, n = v.split('\n').length, lines = Math.max(this.minLines, n);
      this.pre.innerHTML = hl(v, this.lang) + '\n';
      let g = ''; for (let i = 1; i <= lines; i++) g += (i === this.errLine ? `<span class="er">${i}</span>` : i) + '\n';
      this.gut.innerHTML = g;
      const lh = parseFloat(getComputedStyle(this.ta).lineHeight) || 22;
      this.ta.style.height = (lines * lh + 24 + 14) + 'px';
      const old = this.ew.querySelector('.errl'); if (old) old.remove();
      if (this.errLine) { const d = document.createElement('div'); d.className = 'errl'; d.style.top = (12 + (this.errLine - 1) * lh) + 'px'; this.ew.appendChild(d); }
    }
    markError(line) { this.errLine = line || 0; this.refresh(); }
  }

  window.CodeEd = { Editor, hl, esc, hideKeybar };
})();

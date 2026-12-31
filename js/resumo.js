/* Resumo automático para o Pastas Online: quando você termina uma aula, o resumo dela
   (sem emojis, texto em itálico, códigos em negrito e exemplos no quadrado de código)
   fica guardado aqui no aparelho, e o Pastas Online coloca na página sozinho. */
(() => {
  'use strict';
  const EMO = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{2300}-\u{23FF}\u{FE0F}\u{200D}\u{20E3}\u{2190}-\u{21FF}\u{2705}\u{274C}]/gu;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const noEmo = s => String(s || '').replace(EMO, '').replace(/[ \t]{2,}/g, ' ').trim();
  // texto normal em itálico, `código` em negrito
  const inl = s => { const parts = noEmo(s).split(/(`[^`]+`)/); return parts.map(p => /^`[^`]+`$/.test(p) ? '<b>' + esc(p.slice(1, -1)) + '</b>' : esc(p.replace(/\*\*|__/g, '').replace(/(^|\W)[_*]([^_*]+)[_*](?=\W|$)/g, '$1$2'))).join(''); };
  const P = s => { const t = inl(s); return t.trim() ? '<p><i>' + t + '</i></p>' : ''; };
  const LANG = { html: 'html', js: 'js', javascript: 'js', py: 'py', python: 'py', css: 'css' };
  function mdToHtml(md) {
    const out = [], L = md.split('\n'); let i = 0;
    while (i < L.length) {
      const l = L[i];
      if (/^```/.test(l)) { const lg = (l.slice(3).trim().split(/\s+/)[0] || '').toLowerCase(); const code = []; i++; while (i < L.length && !/^```/.test(L[i])) code.push(L[i++]); i++;
        const c = noEmo(code.join('\n')) ? code.join('\n').replace(EMO, '').replace(/[ \t]+$/gm, '') : ''; if (c.trim()) out.push(`<pre${LANG[lg] ? ` data-fix="${LANG[lg]}"` : ''}>${esc(c.replace(/^\n+|\n+$/g, ''))}</pre>`); continue; }
      if (/^\|/.test(l)) { const rows = []; while (i < L.length && /^\|/.test(L[i])) rows.push(L[i++].replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map(c => c.replace(/\\\|/g, '|').trim())); 
        rows.slice(1).forEach(r => { const f = r.filter(c => noEmo(c)); if (f.length) out.push(P(f[0] + (f.length > 1 ? ': ' + f.slice(1).join(' · ') : ''))); }); continue; }
      if (/^\?>/.test(l)) { i++; continue; } // desafio "teste você mesmo"
      const m = l.match(/^(?:[!*]?>|-|\d+\.)\s?(.*)$/); if (m) { out.push(P((/^\d+\./.test(l) ? l.match(/^\d+\./)[0] + ' ' : '') + m[1])); i++; continue; }
      if (l.trim()) { let t = l; i++; while (i < L.length && L[i].trim() && !/^(```|\||[!*?]?>|-\s|\d+\.\s)/.test(L[i])) t += ' ' + L[i++]; out.push(P(t)); continue; }
      i++;
    }
    return out.join('');
  }
  const GENERIC = /erros|cuidado|teste|dica|desafio|resumo|por que|como funciona/i;
  function lessonHtml(l, st) {
    let h = '';
    for (const s of l.steps) {
      if (s.exp != null) { const t = noEmo(s.t); if (/teste você mesmo/i.test(t)) continue;
        const title = !t ? l.t : GENERIC.test(t) ? l.t + ': ' + t : t; const body = mdToHtml(s.exp); if (!body) continue;
        h += '<hr><h2>' + esc(noEmo(title)) + '</h2>' + body; }
      else if (s.ex != null) { const r = st.ex && st.ex[s.key]; const code = r && r.ok && r.code ? r.code : null; if (!code || !code.trim()) continue;
        h += '<hr><h2>' + esc('Meu exercício: ' + noEmo(s.t || l.t)) + '</h2>' + P(s.ex.split('\n')[0]) + `<pre${s.zelt ? "" : s.html ? ' data-fix="html"' : l.course === 'js' ? ' data-fix="js"' : l.course === 'py' ? ' data-fix="py"' : ''}>${esc(code.replace(EMO, '').replace(/\n+$/, ''))}</pre>`; }
    }
    return h;
  }
  const KEY = 'po-inbox';
  // caixa de entrada também no IndexedDB (o localStorage pode estar cheio)
  const idbBox = (fn) => new Promise(res => { try { const r = indexedDB.open('po-inbox', 1); r.onupgradeneeded = () => r.result.createObjectStore('box'); r.onsuccess = () => { const db = r.result; const t = db.transaction('box', 'readwrite'); fn(t.objectStore('box')); t.oncomplete = () => { db.close(); res(true); }; t.onerror = t.onabort = () => { db.close(); res(false); }; }; r.onerror = () => res(false); } catch (e) { res(false); } });
  window.Resumo = {
    lessonHtml, mdToHtml,
    send(l, st, courseName, t) {
      let item; try { const html = lessonHtml(l, st); if (!html) return Promise.resolve(true);
        item = { id: l.course + ':' + l.id, course: l.course, courseName, mod: noEmo(l.mod.t), modKey: l.course + ':' + l.mi, lesson: noEmo(l.t), html, t: t || Date.now() }; } catch (e) { return Promise.resolve(false); }
      let ok = false; try { const box = JSON.parse(localStorage.getItem(KEY) || '[]').filter(x => x.id !== item.id); box.push(item); localStorage.setItem(KEY, JSON.stringify(box.slice(-60))); ok = true; } catch (e) {}
      return idbBox(o => o.put(item, item.id)).then(r => r || ok);
    }
  };
})();

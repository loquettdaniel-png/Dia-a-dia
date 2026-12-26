/* StudyCode · roda código (JS, Python, Lua) em Workers e explica erros em português */
(function () {
  const LIMIT = { js: 4000, lua: 4000, py: 7000 };
  let pyW = null, pyReady = null, pyState = 'off';
  const listeners = new Set();
  const notify = () => listeners.forEach(f => f(pyState));

  function bootPy() {
    if (pyW) return pyReady;
    pyState = 'loading'; notify();
    pyW = new Worker('workers/py.js', { type: 'module' });
    pyReady = new Promise((res, rej) => {
      const h = e => { if (e.data.t === 'ready') { pyW.removeEventListener('message', h); pyState = 'ready'; notify(); res(); } if (e.data.t === 'fatal') { pyW.removeEventListener('message', h); pyState = 'off'; notify(); const w = pyW; pyW = null; w.terminate(); rej(new Error(e.data.msg)); } };
      pyW.addEventListener('message', h);
      pyW.addEventListener('error', ev => { pyState = 'off'; notify(); pyW = null; rej(new Error('Não deu para carregar o Python. ' + (ev.message || ''))); });
    });
    return pyReady;
  }
  function killPy() { if (pyW) { pyW.terminate(); pyW = null; pyReady = null; pyState = 'off'; notify(); } }

  /* run(lang, code, input, onOut) → Promise<{ ok, out:[[t,s]], err?, time }> */
  async function run(lang, code, input = [], onOut) {
    const out = [], t0 = performance.now();
    if (lang === 'py') {
      try { await bootPy(); } catch (e) { return { ok: false, out, err: { kind: 'Carregar', msg: e.message, line: 0 } }; }
      const w = pyW;
      return new Promise(res => {
        let done = false;
        const timer = setTimeout(() => { if (done) return; done = true; w.removeEventListener('message', h); killPy(); res({ ok: false, out, err: { kind: 'Tempo', msg: 'Demorou demais', line: 0 } }); }, LIMIT.py);
        const h = e => { const d = e.data; if (d.t === 'out') { out.push(...d.l); onOut && onOut(d.l); return; } if (d.t === 'done' || d.t === 'err') { if (done) return; done = true; clearTimeout(timer); w.removeEventListener('message', h); res({ ok: d.t === 'done', out, err: d.t === 'err' ? d : null, time: performance.now() - t0 }); } };
        w.addEventListener('message', h);
        w.postMessage({ code, input });
      });
    }
    const w = new Worker(lang === 'lua' ? 'workers/lua.js' : 'workers/js.js');
    return new Promise(res => {
      let done = false;
      const fin = r => { if (done) return; done = true; clearTimeout(timer); setTimeout(() => w.terminate(), lang === 'js' ? 0 : 0); res({ ...r, out, time: performance.now() - t0 }); };
      const timer = setTimeout(() => fin({ ok: false, err: { kind: 'Tempo', msg: 'Demorou demais', line: 0 } }), LIMIT[lang]);
      w.onmessage = e => { const d = e.data; if (d.t === 'out') { out.push(...d.l); onOut && onOut(d.l); } else if (d.t === 'done') fin({ ok: true }); else if (d.t === 'err') fin({ ok: false, err: d }); };
      w.onerror = ev => { ev.preventDefault(); fin({ ok: false, err: { kind: 'Error', msg: ev.message || 'erro', line: 0 } }); };
      w.postMessage({ code, input });
    });
  }

  /* --- compara saídas --- */
  const norm = s => String(s).replace(/\r/g, '').split('\n').map(l => l.replace(/\s+$/, '')).join('\n').replace(/\n+$/, '').replace(/^\n+/, '');
  function outText(out, withInputs = false) { return out.filter(([t]) => t === 'o' || t === 'q' || (withInputs && t === 'i')).map(([t, s]) => s).join('\n').replace(/\n(?=)/g, '\n'); }
  // para corrigir, só vale o que o programa escreveu (as perguntas do input não contam)
  function plainOut(out) {
    let s = '';
    for (const [t, x] of out) if (t === 'o') s += x + '\n';
    return s;
  }
  function compare(got, want) {
    const a = norm(got), b = norm(want);
    if (a === b) return { ok: true };
    const soft = x => x.toLowerCase().replace(/[ \t]+/g, ' ').replace(/ ?([,.:!?]) ?/g, '$1').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (soft(a) === soft(b)) return { ok: false, close: 'quase' };
    const al = a.split('\n'), bl = b.split('\n');
    let line = 0; while (line < al.length && line < bl.length && al[line] === bl[line]) line++;
    return { ok: false, line: line + 1, gotN: al.length, wantN: bl.length };
  }

  /* --- professor: explica erros --- */
  const lev = (a, b) => { const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]); for (let j = 1; j <= n; j++) d[0][j] = j; for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[m][n]; };
  const KNOWN = {
    js: 'console log prompt alert Math random floor ceil round max min abs sqrt pow length push pop shift unshift slice splice indexOf includes join split map filter reduce forEach find sort reverse toUpperCase toLowerCase trim replace Number String parseInt parseFloat JSON stringify parse Object keys values entries let const function return true false null undefined document getElementById addEventListener querySelector innerText textContent setTimeout setInterval class constructor this new',
    py: 'print input int float str len range list dict set tuple append pop insert remove sort sorted reverse upper lower strip split join replace format sum min max abs round True False None def return import random math randint choice keys values items enumerate zip isinstance type class self while for if elif else',
    lua: 'print io write read string format upper lower len sub rep gsub find table insert remove concat sort math floor ceil random max min abs sqrt pairs ipairs tostring tonumber local function return end then do true false nil type pcall error setmetatable self'
  };
  function suggest(lang, name, code) {
    const pool = new Set([...KNOWN[lang].split(' '), ...(String(code).match(/[A-Za-z_]\w*/g) || [])]); pool.delete(name);
    let best = null, bd = 9;
    for (const w of pool) { if (Math.abs(w.length - name.length) > 2) continue; const d = lev(name.toLowerCase(), w.toLowerCase()); const lim = name.length <= 3 ? 1 : 2; if (d <= lim && d < bd) { bd = d; best = w; } }
    return best;
  }
  const C = s => `<code>${CodeEd.esc(String(s))}</code>`;
  function explain(lang, err, code) {
    const k = err.kind || '', m = err.msg || '', L = err.line ? ` na <b>linha ${err.line}</b>` : '';
    const lineTxt = err.line ? (String(code).split('\n')[err.line - 1] || '').trim() : '';
    let t = 'Deu um erro' + L, x = '';
    const sug = n => { const s = suggest(lang, n, code); return s ? `<p>👉 Você quis dizer ${C(s)}?</p>` : ''; };
    if (k === 'Tempo') return { t: 'Seu programa não parou ⏳', x: `<p>Ele rodou por muito tempo sem terminar. Quase sempre é um <b>loop infinito</b>: um <code>while</code> cuja condição nunca fica falsa, ou um contador que você esqueceu de aumentar.</p><p>Confira se dentro do loop alguma coisa muda até a condição ficar falsa.</p>` };
    if (k === 'SemEntrada') return { t: 'Faltou uma entrada ⌨️', x: `<p>O programa pediu para o usuário digitar algo (${lang === 'py' ? C('input()') : lang === 'lua' ? C('io.read()') : C('prompt()')}), mas a caixinha <b>Entradas</b> estava vazia (ou acabou).</p><p>Escreva as respostas na caixa <b>Entradas</b>, <b>uma por linha</b>, e rode de novo.</p>` };
    if (k === 'Limite') return { t: 'Saída grande demais 📜', x: `<p>Seu programa escreveu milhares de linhas. Talvez um loop esteja rodando mais vezes do que você queria.</p>` };
    if (k === 'Carregar') return { t: 'Não consegui ligar o Python', x: `<p>Na primeira vez o Python precisa baixar (uns 12 MB). Confira a internet e tente de novo. Depois disso ele funciona até sem internet.</p>` };
    let mm;
    if (lang === 'js') {
      if ((mm = m.match(/^(\S+) is not defined/))) { t = `Não conheço ${C(mm[1])}` + L; x = `<p>Você usou ${C(mm[1])}, mas o JavaScript não sabe o que é isso. Ou você esqueceu de criar a variável com ${C('let')}/${C('const')}, ou escreveu o nome diferente. <b>Maiúsculas e minúsculas contam!</b></p>` + sug(mm[1]); if (/^[a-záéíóúãõç]+$/i.test(mm[1]) && lineTxt.includes(mm[1]) && !/["'`]/.test(lineTxt)) x += `<p>Se era para ser um <b>texto</b>, coloque entre aspas: ${C('"' + mm[1] + '"')}</p>`; }
      else if ((mm = m.match(/Cannot access '(\w+)' before initialization/))) { t = `Usou ${C(mm[1])} antes de criar` + L; x = `<p>O código usa ${C(mm[1])} numa linha <b>antes</b> da linha que cria ela com ${C('let')}/${C('const')}. O computador lê de cima para baixo: crie primeiro, use depois.</p>`; }
      else if ((mm = m.match(/(\S+) is not a function/))) { t = `${C(mm[1])} não é uma função` + L; x = `<p>Você colocou ${C('( )')} depois de ${C(mm[1])} como se fosse uma função, mas não é. Talvez o nome esteja errado, ou esse valor é um número/texto.</p>` + sug(mm[1].split('.').pop()); }
      else if ((mm = m.match(/Cannot read properties of (undefined|null) \(reading '(.+)'\)/))) { t = `Tentou pegar ${C('.' + mm[2])} de algo vazio` + L; x = `<p>Você tentou acessar ${C('.' + mm[2])}, mas o valor antes do ponto é ${C(mm[1])} (vazio). Por exemplo: uma posição de lista que não existe, ou uma variável sem valor.</p>`; }
      else if (/Cannot set properties of (undefined|null)/.test(m)) { t = 'Tentou mudar algo vazio' + L; x = `<p>Você quis mudar uma propriedade de um valor ${C('undefined')}/${C('null')}. Confira se a variável tem mesmo um objeto/elemento antes do ponto.</p>`; }
      else if (/Assignment to constant variable/.test(m)) { t = 'Não dá para mudar uma const' + L; x = `<p>Uma variável criada com ${C('const')} não pode receber outro valor. Se ela precisa mudar, crie com ${C('let')}.</p>`; }
      else if ((mm = m.match(/Identifier '(\w+)' has already been declared/))) { t = `${C(mm[1])} já existe`; x = `<p>Você criou ${C(mm[1])} duas vezes com ${C('let')}/${C('const')}. Para mudar o valor depois, escreva só ${C(mm[1] + ' = ...')} sem o ${C('let')}.</p>`; }
      else if (/missing \) after argument list/.test(m)) { t = 'Faltou fechar um parêntese ou separar com vírgula' + L; x = `<p>Algum ${C('(')} não foi fechado com ${C(')')}, ou faltou ${C('+')} / vírgula entre dois valores, ou faltou aspas num texto.</p>`; }
      else if (/Unexpected end of input/.test(m)) { t = 'O código acabou antes da hora'; x = `<p>Faltou fechar alguma coisa: provavelmente uma chave ${C('}')}, um parêntese ${C(')')} ou um colchete ${C(']')}. Conte quantos você abriu e quantos fechou.</p>`; }
      else if (/Invalid or unexpected token/.test(m)) { t = 'Tem um símbolo estranho ou aspas abertas' + L; x = `<p>Geralmente é um texto que começou com aspas e não terminou (${C('"oi')} em vez de ${C('"oi"')}), ou aspas “curvas” copiadas de outro lugar.</p>`; }
      else if ((mm = m.match(/Unexpected token '?([^']+)'?/))) { t = `Não esperava ${C(mm[1])} aí` + L; x = `<p>O JavaScript se perdeu na hora de ler ${C(mm[1])}. Confira se ficou faltando ou sobrando ${C('(')} ${C(')')} ${C('{')} ${C('}')}, vírgula ou aspas perto desse lugar.</p>`; }
      else if (/Unexpected identifier|Unexpected string|Unexpected number/.test(m)) { t = 'Faltou algo entre duas coisas' + L; x = `<p>Tem duas palavras/valores um do lado do outro sem nada ligando. Talvez falte ${C('+')} para juntar textos, uma vírgula, ou aspas.</p>`; }
      else if (/Maximum call stack size exceeded/.test(m)) { t = 'Função chamando ela mesma para sempre 🔁'; x = `<p>Sua função recursiva nunca chega no <b>caso base</b> (a parte que para). Confira se existe um ${C('if')} que dá ${C('return')} sem chamar a função de novo.</p>`; }
      else if (/is not iterable/.test(m)) { t = 'Isso não dá para percorrer' + L; x = `<p>Você usou ${C('for...of')} (ou espalhou com ${C('...')}) em algo que não é lista nem texto.</p>`; }
      else if (/Invalid array length/.test(m)) { t = 'Tamanho de lista inválido'; x = `<p>Uma lista não pode ter tamanho negativo ou gigante.</p>`; }
      else { t = `${k}` + L; x = `<p>${CodeEd.esc(m)}</p><p>Leia a linha indicada com calma: confira nomes, aspas, parênteses e chaves.</p>`; }
    }
    if (lang === 'py') {
      if ((mm = m.match(/name '(\w+)' is not defined/))) { t = `Não conheço ${C(mm[1])}` + L; x = `<p>Você usou ${C(mm[1])}, mas o Python não sabe o que é. Ou a variável ainda não foi criada (crie com ${C(mm[1] + ' = ...')} antes), ou o nome está escrito diferente. <b>Maiúsculas contam!</b></p>` + sug(mm[1]); if (lineTxt.includes(mm[1]) && !/["']/.test(lineTxt)) x += `<p>Se era para ser um <b>texto</b>, coloque entre aspas: ${C('"' + mm[1] + '"')}</p>`; }
      else if (/expected ':'/.test(m)) { t = 'Faltou os dois-pontos :' + L; x = `<p>No Python, linhas com ${C('if')}, ${C('elif')}, ${C('else')}, ${C('for')}, ${C('while')}, ${C('def')} e ${C('class')} terminam com ${C(':')}.</p>`; }
      else if (k === 'IndentationError' || /indent/.test(m)) {
        if (/expected an indented block/.test(m)) { t = 'Faltou o espaço na frente (indentação)' + L; x = `<p>Depois de uma linha que termina com ${C(':')}, as linhas de dentro precisam começar com <b>4 espaços</b> (use o botão ${C('⇥ Tab')}).</p>`; }
        else if (/unexpected indent/.test(m)) { t = 'Espaço sobrando no começo da linha' + L; x = `<p>Essa linha começa com espaços, mas não está dentro de nenhum ${C('if')}/${C('for')}/${C('def')}. Apague os espaços do começo.</p>`; }
        else { t = 'Os espaços não batem' + L; x = `<p>As linhas de um mesmo bloco precisam ter <b>exatamente</b> o mesmo tanto de espaço no começo. Use sempre 4 espaços.</p>`; }
      }
      else if (/unterminated string|EOL while scanning/.test(m)) { t = 'Texto sem fechar as aspas' + L; x = `<p>Um texto começou com aspas e não terminou. Escreva ${C('"assim"')} com aspas nos dois lados.</p>`; }
      else if ((mm = m.match(/'(.)' was never closed/))) { t = `Faltou fechar ${C(mm[1])}` + L; x = `<p>Você abriu ${C(mm[1])} e não fechou. Conte os parênteses/colchetes da linha.</p>`; }
      else if ((mm = m.match(/unmatched '(.)'/))) { t = `${C(mm[1])} sobrando` + L; x = `<p>Tem um ${C(mm[1])} fechando algo que não foi aberto.</p>`; }
      else if (/Missing parentheses in call to 'print'/.test(m)) { t = 'O print precisa de parênteses' + L; x = `<p>No Python 3 é ${C('print("oi")')}, com parênteses.</p>`; }
      else if (/invalid syntax\. Maybe you meant '==' or ':=' instead of '='\?|cannot assign to/.test(m)) { t = 'Use == para comparar' + L; x = `<p>Um ${C('=')} <b>guarda</b> um valor. Para <b>comparar</b> se é igual, use ${C('==')}.</p>`; }
      else if (k === 'SyntaxError') { t = 'O Python não entendeu essa linha' + L; x = `<p>${CodeEd.esc(m)}</p><p>Confira: dois-pontos no fim de ${C('if')}/${C('for')}/${C('def')}, aspas fechadas, parênteses fechados, e vírgulas entre os itens.</p>`; }
      else if ((mm = m.match(/can only concatenate str \(not "(\w+)"\) to str/))) { t = 'Juntou texto com número' + L; x = `<p>Você tentou somar um texto com um ${C(mm[1])}. Transforme o número em texto com ${C('str(numero)')}, ou use vírgula no ${C('print(a, b)')}, ou uma f-string: ${C('f"Tenho {idade} anos"')}.</p>`; }
      else if (/unsupported operand type\(s\) for [+\-*/]+: '(int|float)' and 'str'|'str' and '(int|float)'/.test(m)) { t = 'Conta com texto' + L; x = `<p>Você fez uma conta entre número e texto. Lembre: ${C('input()')} sempre devolve <b>texto</b>. Converta com ${C('int(...)')} ou ${C('float(...)')}.</p>`; }
      else if ((mm = m.match(/'(\w+)' object is not callable/))) { t = `Um ${C(mm[1])} não é função` + L; x = `<p>Você colocou ${C('( )')} depois de algo que não é função. Talvez tenha dado a uma variável o mesmo nome de uma função (por exemplo ${C('print = 5')} ou ${C('input = ...')}).</p>`; }
      else if ((mm = m.match(/(\w+)\(\) missing (\d+) required positional argument/))) { t = `Faltou informação para ${C(mm[1] + '()')}` + L; x = `<p>A função ${C(mm[1])} precisa de mais ${mm[2]} valor(es) entre os parênteses.</p>`; }
      else if ((mm = m.match(/(\w+)\(\) takes (\d+) positional arguments? but (\d+) (?:was|were) given/))) { t = `Valores demais para ${C(mm[1] + '()')}` + L; x = `<p>A função recebe ${mm[2]} valor(es), mas você mandou ${mm[3]}.</p>`; }
      else if (/invalid literal for int\(\)/.test(m)) { t = 'Isso não é um número inteiro' + L; x = `<p>${C('int()')} só transforma textos como ${C('"42"')}. Um texto com letras, espaço ou vírgula não dá. Para números com vírgula use ${C('float()')} e escreva com ponto: ${C('3.5')}.</p>`; }
      else if (/could not convert string to float/.test(m)) { t = 'Isso não é um número' + L; x = `<p>${C('float()')} precisa de um texto que seja número, com <b>ponto</b> (${C('3.5')}), não vírgula.</p>`; }
      else if (/index out of range/.test(m)) { t = 'Posição que não existe' + L; x = `<p>Você pediu uma posição além do fim. Lembre: a primeira posição é ${C('0')} e a última é ${C('len(lista) - 1')}.</p>`; }
      else if (k === 'KeyError') { t = `A chave ${C(m)} não existe` + L; x = `<p>Esse dicionário não tem essa chave. Confira o nome (com aspas e maiúsculas) ou use ${C('.get(chave)')}.</p>`; }
      else if (k === 'ZeroDivisionError') { t = 'Divisão por zero' + L; x = `<p>Não existe divisão por zero. Confira se o número de baixo pode virar 0 e trate isso com um ${C('if')}.</p>`; }
      else if ((mm = m.match(/'(\w+)' object has no attribute '(\w+)'/))) { t = `${C(mm[1])} não tem ${C('.' + mm[2])}` + L; x = `<p>Esse tipo de valor (${C(mm[1])}) não tem ${C(mm[2])}.</p>` + sug(mm[2]); }
      else if (k === 'RecursionError') { t = 'Função chamando ela mesma para sempre 🔁'; x = `<p>Sua função recursiva nunca chega no <b>caso base</b>. Garanta um ${C('if')} que dá ${C('return')} sem chamar de novo.</p>`; }
      else if (k === 'ModuleNotFoundError') { t = 'Esse módulo não existe aqui' + L; x = `<p>${CodeEd.esc(m)}. Use módulos da biblioteca padrão, como ${C('math')}, ${C('random')}, ${C('time')}.</p>`; }
      else if (k === 'TypeError') { t = 'Tipo errado' + L; x = `<p>${CodeEd.esc(m)}</p><p>Algum valor é de um tipo diferente do que a operação espera (texto × número × lista).</p>`; }
      else { t = `${k}` + L; x = `<p>${CodeEd.esc(m)}</p>`; }
    }
    if (lang === 'lua') {
      if ((mm = m.match(/attempt to call a nil value \((?:global|field|method) '(\w+)'\)/))) { t = `${C(mm[1])} não existe` + L; x = `<p>Você chamou ${C(mm[1] + '()')}, mas não existe função com esse nome. Talvez esteja escrito diferente, ou a função foi criada <b>depois</b> dessa linha.</p>` + sug(mm[1]); }
      else if ((mm = m.match(/attempt to index a nil value(?: \((?:global|field|local) '(\w+)'\))?/))) { t = `Usou ponto/colchete em algo vazio` + L; x = `<p>${mm[1] ? C(mm[1]) : 'O valor'} é ${C('nil')} (vazio), então não dá para pegar algo dentro dele com ${C('.')} ou ${C('[ ]')}.</p>` + (mm[1] ? sug(mm[1]) : ''); }
      else if ((mm = m.match(/attempt to perform arithmetic on a (\w+) value(?: \((?:global|local|field) '(\w+)'\))?/))) { t = `Conta com ${mm[1] === 'nil' ? 'algo vazio (nil)' : 'um ' + mm[1]}` + L; x = mm[1] === 'nil' ? `<p>${mm[2] ? C(mm[2]) : 'Uma variável'} está ${C('nil')}: não tem valor. Crie a variável antes ou confira o nome.</p>` + (mm[2] ? sug(mm[2]) : '') : `<p>Você fez uma conta com um ${C(mm[1])}. Para texto vire número com ${C('tonumber(...)')}.</p>`; }
      else if ((mm = m.match(/attempt to concatenate a (\w+) value(?: \((?:global|local|field) '(\w+)'\))?/))) { t = 'Juntou texto com algo que não é texto' + L; x = `<p>O ${C('..')} junta textos. ${mm[2] ? C(mm[2]) + ' é' : 'Um dos lados é'} ${C(mm[1])}. ${mm[1] === 'nil' ? 'Ele está vazio: confira o nome.' : 'Use ' + C('tostring(valor)') + '.'}</p>`; }
      else if (/attempt to compare/.test(m)) { t = 'Comparação impossível' + L; x = `<p>Você comparou valores de tipos diferentes (por exemplo número com texto, ou com ${C('nil')}). Use ${C('tonumber()')} se veio do ${C('io.read()')}.</p>`; }
      else if ((mm = m.match(/'end' expected(?: \(to close '(\w+)' at line (\d+)\))?/))) { t = `Faltou um ${C('end')}` + (mm[2] ? ` para fechar o ${C(mm[1])} da linha ${mm[2]}` : ''); x = `<p>Todo ${C('if')}, ${C('for')}, ${C('while')} e ${C('function')} precisa terminar com ${C('end')}.</p>`; }
      else if (/'then' expected/.test(m)) { t = `Faltou o ${C('then')}` + L; x = `<p>No Lua é: ${C('if condicao then')} ... ${C('end')}.</p>`; }
      else if (/'do' expected/.test(m)) { t = `Faltou o ${C('do')}` + L; x = `<p>Loops são: ${C('for i = 1, 10 do')} ... ${C('end')} e ${C('while condicao do')} ... ${C('end')}.</p>`; }
      else if (/'=' expected/.test(m)) { t = 'O Lua esperava um =' + L; x = `<p>Talvez você escreveu duas palavras seguidas, como um texto sem aspas, ou esqueceu ${C('..')} para juntar.</p>`; }
      else if (/unfinished string/.test(m)) { t = 'Texto sem fechar as aspas' + L; x = `<p>Feche o texto com aspas: ${C('"assim"')}.</p>`; }
      else if (/unexpected symbol/.test(m)) { t = 'Símbolo inesperado' + L; x = `<p>${CodeEd.esc(m)}</p><p>Confira aspas, parênteses e se usou ${C('~=')} para “diferente” (no Lua não é ${C('!=')}).</p>`; }
      else if (/stack overflow/.test(m)) { t = 'Função chamando ela mesma para sempre 🔁'; x = `<p>A recursão nunca chega no caso base. Coloque um ${C('if')} que retorna sem chamar de novo.</p>`; }
      else if ((mm = m.match(/bad argument #(\d+) to '(\w+)'/))) { t = `Valor errado para ${C(mm[2])}` + L; x = `<p>O ${mm[1]}º valor que você passou para ${C(mm[2])} é do tipo errado. ${CodeEd.esc(m.replace(/^.*?\((.*)\)$/, '$1'))}</p>`; }
      else if (k === 'SyntaxError') { t = 'O Lua não entendeu essa linha' + L; x = `<p>${CodeEd.esc(m)}</p>`; }
      else { t = 'Erro' + L; x = `<p>${CodeEd.esc(m)}</p>`; }
    }
    return { t, x };
  }

  /* --- página web (HTML/JS com tela) --- */
  // guarda o localStorage das páginas (a página roda isolada e não pode usar o de verdade)
  const LSK = 'studycode-sites';
  addEventListener('message', e => { const d = e.data; if (d && d.sc && d.t === 'ls') { try { localStorage.setItem(LSK, d.s); } catch (er) {} } });
  function webDoc(code, isHtml, checks) {
    let lsd = '{}'; try { lsd = localStorage.getItem(LSK) || '{}'; } catch (e) {}
    const shim = `const D=${lsd.replace(/</g, '\\u003c')};const ls={getItem:k=>Object.prototype.hasOwnProperty.call(D,k)?D[k]:null,setItem:(k,v)=>{D[k]=String(v);P('ls',JSON.stringify(D));},removeItem:k=>{delete D[k];P('ls',JSON.stringify(D));},clear:()=>{for(const k in D)delete D[k];P('ls','{}');},key:i=>Object.keys(D)[i]??null,get length(){return Object.keys(D).length;}};try{Object.defineProperty(window,'localStorage',{value:ls,configurable:true});}catch(e){}`;
    const chk = checks && checks.length ? `addEventListener('load',()=>setTimeout(()=>{const C=${JSON.stringify(checks.map(c => c[0])).replace(/</g, '\\u003c')};const r=[];for(const c of C){let v=false;try{v=!!(0,eval)(c);}catch(e){v=false;}r.push(v);}P('chk',JSON.stringify(r));},350));` : '';
    const base = isHtml ? '' : `html,body{margin:0;font-family:system-ui,sans-serif;background:#fff;color:#111}#tela{display:block;margin:0 auto;background:#111;touch-action:none;max-width:100%}#saida{padding:8px 12px;font:14px/1.5 monospace;white-space:pre-wrap}`;
    const pre = `<meta charset="utf-8"><meta name=viewport content="width=device-width,initial-scale=1"><style>${base}</style><script>(function(){const P=(t,s)=>parent.postMessage({sc:1,t,s},'*');${shim}${chk}const f=a=>a.map(x=>typeof x==='string'?x:JSON.stringify(x)).join(' ');console.log=(...a)=>P('o',f(a));console.error=(...a)=>P('e',f(a));window.onerror=(m,u,l)=>{P('err',JSON.stringify({msg:String(m).replace(/^Uncaught \\w+: /,''),line:l}));};window.alert=m=>P('o',String(m));})();<\/script>`;
    if (isHtml) {
      // coloca o "ajudante" dentro do <head>, para a página continuar no modo certo (com <!DOCTYPE html>)
      let m = code.match(/<head\b[^>]*>/i) || code.match(/<html\b[^>]*>/i);
      if (m) return code.slice(0, m.index + m[0].length) + pre + code.slice(m.index + m[0].length);
      m = code.match(/<!DOCTYPE[^>]*>/i);
      if (m) return code.slice(0, m.index + m[0].length) + pre + code.slice(m.index + m[0].length);
      return '<!DOCTYPE html>' + pre + code;
    }
    return pre + `<canvas id="tela" width="320" height="320"></canvas><div id="saida"></div><script>${code.replace(/<\/script/gi, '<\\/script')}<\/script>`;
  }

  window.Runner = { run, compare, plainOut, explain, bootPy, killPy, webDoc, onPy: f => { listeners.add(f); return () => listeners.delete(f); }, get pyState() { return pyState; } };
})();

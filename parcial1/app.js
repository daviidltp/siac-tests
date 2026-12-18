(function () {
  const B = window.BANCO || {}, app = document.getElementById('app');
  const temas = Object.keys(B).sort((a, b) => (a[0] === 'p') - (b[0] === 'p') || (a < b ? -1 : 1));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const L = ['A', 'B', 'C'];
  const KEY = 'siac-test-teoria-v1';
  const guardar = () => { try { S ? localStorage.setItem(KEY, JSON.stringify(S)) : localStorage.removeItem(KEY); } catch (e) {} };
  let S = null, ac;
  function tic() {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const nota = (f, t0, d) => [1, 2.01].forEach((m, j) => {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = 'sine'; o.frequency.value = f * m;
        g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(j ? .06 : .22, t0 + .01); g.gain.exponentialRampToValueAtTime(.0001, t0 + d);
        o.connect(g).connect(ac.destination); o.start(t0); o.stop(t0 + d + .02);
      });
      const t = ac.currentTime;
      nota(784, t, .28); nota(1175, t + .11, .5);
    } catch (e) {}
  }

  function inicio() {
    S = null; guardar();
    const total = temas.reduce((n, t) => n + B[t].preguntas.length, 0);
    app.innerHTML = `<div class="top"><div class="glass pill">SIAC · Teoría T02–T07 y P01–P04</div><div class="glass pill">${total} preguntas</div></div>
    <div class="card"><h1>Test de teoría</h1><p class="sub">Tres opciones por pregunta, orden aleatorio. Las respuestas no siguen ningún patrón de longitud ni de posición.</p>
    <b>Temas</b><div class="chips">${temas.map(t => `<label class="chip"><input type="checkbox" value="${t}" checked>${B[t].titulo.split(' · ')[0]} <small>${B[t].preguntas.length}</small></label>`).join('')}</div>
    <label class="row">Nº de preguntas <input id="n" type="number" min="1" value="30"> <small class="tag">(0 = todas las de los temas elegidos)</small></label>
    <label class="row"><input id="fb" type="checkbox" checked> Ver la corrección al responder</label>
    <div class="nav"><span></span><button class="main" id="go">Empezar</button></div></div>`;
    document.getElementById('go').onclick = () => {
      const sel = [...app.querySelectorAll('.chip input:checked')].map(i => i.value);
      if (!sel.length) return alert('Elige al menos un tema');
      let pool = [];
      sel.forEach(t => B[t].preguntas.forEach(p => pool.push({ ...p, t })));
      pool = shuffle(pool);
      const n = +document.getElementById('n').value;
      if (n > 0) pool = pool.slice(0, n);
      pool = pool.map(p => { const idx = shuffle([0, 1, 2]); return { ...p, o: idx.map(i => p.o[i]), a: idx.indexOf(p.a) }; });
      S = { q: pool, i: 0, r: [], fb: document.getElementById('fb').checked };
      pregunta();
    };
  }

  function pregunta() {
    guardar();
    const p = S.q[S.i], r = S.r[S.i], hecho = r !== undefined;
    app.innerHTML = `<div class="top"><div class="glass pill">${B[p.t].titulo.split(' · ')[0]} · ${S.i + 1}/${S.q.length}</div><button id="salir">Salir</button></div>
    <div class="bar"><i style="width:${S.i / S.q.length * 100}%"></i></div>
    <div class="qwrap"><div class="plano"><h2 class="big">${esc(p.q)}</h2>
    ${p.o.map((o, k) => `<button class="opt ${hecho && S.fb ? (k === p.a ? 'ok' : k === r ? 'bad' : '') : (hecho && k === r ? 'ok' : '')}${hecho && S.fb ? ' lock' : ''}" data-k="${k}"><b>${L[k]}.</b> ${esc(o)}</button>`).join('')}
    ${hecho && S.fb ? `<div class="exp fija ${r === p.a ? 'ok' : 'bad'}"><b>${r === p.a ? 'Correcto.' : 'Incorrecto.'}</b> ${esc(p.e)}</div>` : ''}
    <div class="nav"><button id="ant" ${S.i ? '' : 'disabled'}>Atrás</button><button class="main" id="sig" ${hecho ? '' : 'disabled'}>${S.i === S.q.length - 1 ? 'Terminar' : 'Siguiente'}</button></div><p class="tag" style="text-align:center;margin-top:22px">1·2·3 o A·B·C responder &nbsp;·&nbsp; ← → moverse &nbsp;·&nbsp; Enter siguiente</p></div></div>`;
    app.querySelectorAll('.opt').forEach(b => b.onclick = () => { if (S.fb && hecho) return; S.r[S.i] = +b.dataset.k; if (S.fb && S.r[S.i] === p.a) tic(); pregunta(); });
    document.getElementById('ant').onclick = () => { S.i--; pregunta(); };
    document.getElementById('sig').onclick = () => { if (S.i === S.q.length - 1) fin(); else { S.i++; pregunta(); } };
    document.getElementById('salir').onclick = () => confirm('¿Salir del test?') && inicio();
  }

  function fin() {
    S.done = true; guardar();
    const ok = S.q.filter((p, i) => S.r[i] === p.a).length, n = S.q.length;
    const fallos = S.q.map((p, i) => ({ p, r: S.r[i] })).filter(x => x.r !== x.p.a);
    const por = {};
    S.q.forEach((p, i) => { const t = B[p.t].titulo.split(' · ')[0]; (por[t] = por[t] || [0, 0])[1]++; if (S.r[i] === p.a) por[t][0]++; });
    app.innerHTML = `<div class="top"><div class="glass pill">Resultado</div></div><div class="card">
    <div class="score">${(ok / n * 10).toFixed(1)}<small style="font-size:20px"> / 10</small></div>
    <p class="sub">${ok} de ${n} correctas · ${Object.entries(por).map(([t, v]) => `${t}: ${v[0]}/${v[1]}`).join(' · ')}</p>
    <div class="nav"><button id="rep">Repetir solo los fallos</button><button class="main" id="nuevo">Nuevo test</button></div>
    <h2>${fallos.length ? 'Preguntas falladas' : '¡Sin fallos!'}</h2>
    ${fallos.map(({ p, r }) => `<div class="rev"><div class="tag">${B[p.t].titulo.split(' · ')[0]}</div>${esc(p.q)}<br>
      ${r === undefined ? '<b>Sin responder</b>' : `<b>Tu respuesta:</b> ${esc(p.o[r])}`}<br><span class="g">Correcta:</span> ${esc(p.o[p.a])}<div class="exp">${esc(p.e)}</div></div>`).join('')}</div>`;
    document.getElementById('nuevo').onclick = inicio;
    document.getElementById('rep').onclick = () => { if (!fallos.length) return inicio(); S = { q: shuffle(fallos.map(f => f.p)), i: 0, r: [], fb: S.fb }; pregunta(); };
  }
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key, $ = id => document.getElementById(id);
    if ($('go')) { if (k === 'Enter' && e.target.tagName !== 'BUTTON') { e.preventDefault(); $('go').click(); } return; }
    if ($('sig')) {
      const i = '123'.indexOf(k) >= 0 && k ? '123'.indexOf(k) : 'abc'.indexOf(k.toLowerCase());
      if (k.length === 1 && i >= 0) { const b = app.querySelectorAll('.opt')[i]; if (b && !b.classList.contains('lock')) { e.preventDefault(); b.click(); } }
      else if (k === 'ArrowRight' || k === 'Enter') { e.preventDefault(); if (!$('sig').disabled) $('sig').click(); }
      else if (k === 'ArrowLeft') { e.preventDefault(); if (!$('ant').disabled) $('ant').click(); }
      return;
    }
    if ($('nuevo') && k === 'Enter') { e.preventDefault(); $('nuevo').click(); }
  });
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
  if (S && Array.isArray(S.q) && S.q.length && S.i < S.q.length && S.q.every(p => B[p.t])) S.done ? fin() : pregunta(); else inicio();
})();
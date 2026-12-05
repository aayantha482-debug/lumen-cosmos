/* Shared overlay UI: code typing, title reveal, poem rotation, music, controls */
(function () {
  'use strict';
  const S = window.SCENE;
  const $ = id => document.getElementById(id);
  const q = new URLSearchParams(location.search);
  const skip = parseFloat(q.get('t') || '0') || 0;

  // ---------- boot renderer ----------
  try {
    window.LUMEN = window.Lumen.Engine($('gl'), S.engine);
    if (window.LUMEN) S.setup(window.LUMEN);
  } catch (e) { console.error(e); }

  let toName = q.get('to') || (function () { try { return localStorage.getItem('xmas_to'); } catch (_) { return null; } })() || S.to;

  // ---------- code typing with lightweight highlighting ----------
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function highlight(line) {
    const ci = line.indexOf('//');
    let code = ci >= 0 ? line.slice(0, ci) : line;
    const comment = ci >= 0 ? line.slice(ci) : '';
    code = esc(code)
      .replace(/("[^"]*"?|'[^']*'?)/g, '<span class="s">$1</span>')
      .replace(/\b(const|let|await|async|function|return|new|for|of|while|if)\b/g, '<span class="k">$1</span>');
    return code + (comment ? '<span class="c">' + esc(comment) + '</span>' : '');
  }
  const codeLines = () => S.code.map(l => l.replace(/\{TO\}/g, toName));
  let typer = null;
  function typeCode(instant) {
    clearInterval(typer);
    $('file').textContent = S.file;
    const lines = codeLines();
    const full = lines.join('\n');
    let n = instant ? full.length : 0;
    const render = () => {
      const shown = full.slice(0, n).split('\n');
      $('codeBody').innerHTML = shown.map((l, i) =>
        '<div><span class="ln">' + (i + 1) + '</span>' + highlight(l) + (i === shown.length - 1 ? '<span class="caret"></span>' : '') + '</div>'
      ).join('');
    };
    render();
    if (instant) return;
    setTimeout(() => {
      typer = setInterval(() => {
        n += 1;
        render();
        if (n >= full.length) clearInterval(typer);
      }, 38);
    }, 600);
  }

  // ---------- title ----------
  function splitWords(el, text) {
    el.innerHTML = '';
    text.split(' ').forEach((w, i, arr) => {
      const s = document.createElement('span');
      s.textContent = w + (i < arr.length - 1 ? '\u00a0' : '');
      s.style.transitionDelay = (0.25 + i * 0.22) + 's';
      el.appendChild(s);
    });
  }
  $('eyebrow').textContent = S.eyebrow;
  splitWords($('headline'), S.headline);
  const setTo = () => { $('to').textContent = 'TO\u2002' + toName; };
  setTo();
  $('stamp').textContent = S.stamp || '';

  let poemIdx = 0, poemTimer = null, titleTimer = null;
  $('poem').textContent = S.poems[0];
  function rotatePoems() {
    clearInterval(poemTimer);
    poemTimer = setInterval(() => {
      const p = $('poem');
      p.classList.add('out');
      setTimeout(() => { poemIdx = (poemIdx + 1) % S.poems.length; p.textContent = S.poems[poemIdx]; p.classList.remove('out'); }, 1000);
    }, 8000);
  }

  function start(fromSkip) {
    const t = $('title');
    t.classList.remove('show');
    clearTimeout(titleTimer);
    const instant = fromSkip >= S.titleAt;
    typeCode(fromSkip > 4);
    if (instant) { t.classList.add('show'); }
    else titleTimer = setTimeout(() => t.classList.add('show'), (S.titleAt - fromSkip) * 1000);
    rotatePoems();
  }
  start(skip);

  // ---------- music: soft music-box with generated reverb ----------
  let ac = null, master = null, playing = false, schedTimer = null, nextTime = 0, step = 0;
  function initAudio() {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    master = ac.createGain(); master.gain.value = 0.0;
    const comp = ac.createDynamicsCompressor();
    const verb = ac.createConvolver();
    const len = ac.sampleRate * 3.2, buf = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
    }
    verb.buffer = buf;
    const wet = ac.createGain(); wet.gain.value = 0.55;
    const dry = ac.createGain(); dry.gain.value = 0.7;
    master.connect(dry); master.connect(verb); verb.connect(wet);
    dry.connect(comp); wet.connect(comp); comp.connect(ac.destination);
  }
  function note(freq, when, dur, vel) {
    const partials = S.music.timbre || [[1, 1], [2, 0.32], [3, 0.12], [4.2, 0.05]];
    const out = ac.createGain();
    out.gain.setValueAtTime(0, when);
    out.gain.linearRampToValueAtTime(vel, when + 0.008);
    out.gain.exponentialRampToValueAtTime(0.0008, when + Math.max(1.6, dur * 2.2));
    out.connect(master);
    partials.forEach(([m, a]) => {
      const o = ac.createOscillator();
      o.type = 'sine'; o.frequency.value = freq * m;
      const g = ac.createGain(); g.gain.value = a;
      o.connect(g); g.connect(out);
      o.start(when); o.stop(when + Math.max(1.7, dur * 2.3));
    });
  }
  const NOTE = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 };
  function hz(n) { // e.g. "G4", "F#5"
    const m = /^([A-G])(#|b)?(\d)$/.exec(n);
    let s = NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (parseInt(m[3], 10) - 4) * 12;
    return 440 * Math.pow(2, s / 12);
  }
  function schedule() {
    const seq = S.music.seq, beat = S.music.beat;
    while (nextTime < ac.currentTime + 0.4) {
      const [n, d, bass] = seq[step % seq.length];
      if (n !== '-') note(hz(n), nextTime, d * beat, 0.11);
      if (bass) note(hz(bass), nextTime, 3 * beat, 0.06);
      nextTime += d * beat;
      step++;
    }
  }
  function toggleMusic() {
    if (!ac) initAudio();
    if (ac.state === 'suspended') ac.resume();
    playing = !playing;
    $('bMusic').classList.toggle('on', playing);
    const now = ac.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setTargetAtTime(playing ? 1 : 0, now, 0.4);
    clearInterval(schedTimer);
    if (playing) { nextTime = now + 0.1; schedTimer = setInterval(schedule, 120); schedule(); }
  }

  // ---------- controls ----------
  let idleT = null;
  function wake() { document.body.classList.add('active'); clearTimeout(idleT); idleT = setTimeout(() => document.body.classList.remove('active'), 2600); }
  window.addEventListener('pointermove', wake);
  window.addEventListener('touchstart', wake, { passive: true });

  function replay() { if (window.LUMEN) window.LUMEN.restart(); start(0); }
  function rename() {
    const v = prompt('想把这份心意送给谁？', toName);
    if (v && v.trim()) { toName = v.trim(); try { localStorage.setItem('xmas_to', toName); } catch (_) {} setTo(); typeCode(true); }
  }
  const clean = () => document.body.classList.toggle('clean');
  const full = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen && document.documentElement.requestFullscreen();

  $('bMusic').onclick = toggleMusic;
  $('bReplay').onclick = replay;
  $('bName').onclick = rename;
  $('bClean').onclick = clean;
  $('bFull').onclick = full;
  window.addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if (k === 'h') clean(); else if (k === 'r') replay(); else if (k === 'f') full(); else if (k === 'm') toggleMusic();
  });
  if (q.has('clean')) document.body.classList.add('clean');
})();

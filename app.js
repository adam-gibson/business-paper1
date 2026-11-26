(function () {
  'use strict';
  var D = window.DATA;
  var KEY = 'nbs-paper1-answers-v1';
  var main = document.getElementById('main');
  var nav = document.getElementById('nav');

  // ---------- storage (wrapped: may be unavailable) ----------
  var store = {};
  try { store = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { store = {}; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* ignore */ } }
  function rec(id) { return store[id] || (store[id] = {}); }

  // ---------- helpers ----------
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  var TAGS = { K: ['K', '#1F3864', '#D9E2F3'], A: ['App', '#006D77', '#D5F0F0'], An: ['An', '#7030A0', '#EADCF5'], E: ['Ev', '#B45309', '#FCE7D2'] };
  function md(s) {
    return esc(s).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\{(K|A|An|E)\}/g, function (m, t) {
      var c = TAGS[t]; return '<span class="tag" style="color:' + c[1] + ';background:' + c[2] + '">' + c[0] + '</span>';
    });
  }
  function el(html) { var d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; }
  function secById(id) { for (var i = 0; i < D.sections.length; i++) if (D.sections[i].id === id) return D.sections[i]; return null; }
  function qid(s, i) { return s.id + '-' + (i + 1); }

  function secStats(s) {
    var got = 0, max = 0, done = 0, rag = { R: 0, A: 0, G: 0 };
    s.qs.forEach(function (q, i) {
      var r = store[qid(s, i)];
      if (r && r.mark !== undefined && r.mark !== '') { done++; got += +r.mark; max += q.marks; }
      if (r && r.rag) rag[r.rag]++;
    });
    var total = s.qs.reduce(function (a, q) { return a + q.marks; }, 0);
    return { got: got, max: max, done: done, n: s.qs.length, rag: rag, total: total };
  }

  // ---------- navigation ----------
  function buildNav(active) {
    var h = '<a href="#/"' + (active === 'home' ? ' class="active"' : '') + '>Home</a>';
    var last = '';
    D.sections.forEach(function (s) {
      if (s.group !== last) { h += '<h4>' + esc(s.group) + '</h4>'; last = s.group; }
      var st = secStats(s);
      h += '<a href="#/s/' + s.id + '"' + (active === s.id ? ' class="active"' : '') + '><span>' + esc(s.title) + '</span><span class="pill">' + st.done + '/' + st.n + '</span></a>';
    });
    h += '<h4>Review</h4><a href="#/progress"' + (active === 'progress' ? ' class="active"' : '') + '>My progress</a>';
    h += '<a href="#/gold"' + (active === 'gold' ? ' class="active"' : '') + '>Exam gold</a>';
    nav.innerHTML = h;
  }
  var menuBtn = document.getElementById('menuBtn');
  menuBtn.addEventListener('click', function () {
    var open = nav.classList.toggle('open'); menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  // ---------- pages ----------
  function home() {
    var h = '<div class="crumb">Paper 1 Writing Frames</div><h1>Answers &amp; progress</h1>' +
      '<p class="lead">Model answers for every practice question in your booklet. Do the question in your booklet <strong>first</strong>, then use this site to check it, mark yourself and track your progress.</p>' +
      '<div class="steps"><div class="step"><b>1</b>Answer the question in your booklet without looking.</div>' +
      '<div class="step"><b>2</b>Reveal the model answer and compare it with yours.</div>' +
      '<div class="step"><b>3</b>Give yourself a mark and a confidence rating (red, amber, green).</div>' +
      '<div class="step"><b>4</b>Check <a href="#/progress">My progress</a> to see what to practise next.</div></div>' +
      '<h2>Question types</h2><div class="grid">';
    D.sections.forEach(function (s) {
      var st = secStats(s), pct = Math.round(100 * st.done / st.n);
      h += '<a class="tile" href="#/s/' + s.id + '"><div class="g">' + esc(s.group) + '</div><h3>' + esc(s.title) + '</h3>' +
        '<div class="bar"><span style="width:' + pct + '%"></span></div><small>' + st.done + ' of ' + st.n + ' marked' + (st.max ? ' · ' + st.got + '/' + st.max + ' marks' : '') + '</small></a>';
    });
    h += '</div><p class="lead" style="margin-top:18px">Your marks are saved in this browser on this device only. If you change computer, they will not follow you.</p>';
    main.innerHTML = h;
  }

  function itemHtml(key) {
    var it = D.items[key]; if (!it) return '';
    var h = '<details class="item"><summary>Show case study: ' + esc(it.title) + '</summary><div class="body">';
    it.paras.forEach(function (p) { h += '<p>' + md(p) + '</p>'; });
    if (it.table) {
      h += '<p><strong>' + esc(it.table.caption) + '</strong></p><table><tr>' + it.table.head.map(function (x) { return '<th>' + esc(x) + '</th>'; }).join('') + '</tr>' +
        it.table.rows.map(function (r) { return '<tr>' + r.map(function (x) { return '<td>' + esc(x) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>';
    }
    return h + '</div></details>';
  }

  function assessHtml(s, q, id) {
    var r = store[id] || {};
    var opts = '<option value="">–</option>';
    for (var m = 0; m <= q.marks; m++) opts += '<option value="' + m + '"' + (String(r.mark) === String(m) ? ' selected' : '') + '>' + m + '</option>';
    var h = '<div class="assess"><h4>Mark yourself</h4><div class="row">' +
      '<span><label for="m-' + id + '">My mark</label><select id="m-' + id + '" data-act="mark">' + opts + '</select> / ' + q.marks + '</span>' +
      '<span><label>Confidence</label><span class="rag" role="group" aria-label="Confidence">' +
      [['R', 'Red'], ['A', 'Amber'], ['G', 'Green']].map(function (x) { return '<button type="button" data-act="rag" data-v="' + x[0] + '" aria-pressed="' + (r.rag === x[0]) + '" class="' + (r.rag === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') +
      '</span></span><span class="saved" aria-live="polite"></span></div>';
    if (s.checklist) {
      h += '<ul class="checks">' + s.checklist.map(function (c, i) {
        var on = r.checks && r.checks[i];
        return '<li><label><input type="checkbox" data-act="check" data-i="' + i + '"' + (on ? ' checked' : '') + '> ' + esc(c) + '</label></li>';
      }).join('') + '</ul>';
    }
    return h + '</div>';
  }

  function focusGold(q) {
    var h = '';
    if (q.notes && q.notes.length) h += '<div class="focus"><h4>What the examiner looks for</h4><ul class="tight">' + q.notes.map(function (n) { return '<li>' + md(n) + '</li>'; }).join('') + '</ul></div>';
    if (q.gold && q.gold.length) h += '<div class="gold"><h4>★ Exam gold — from the examiner report</h4><ul class="tight">' + q.gold.map(function (n) { return '<li>' + md(n) + '</li>'; }).join('') + '</ul></div>';
    return h;
  }

  function section(id) {
    var s = secById(id); if (!s) return home();
    var h = '<div class="crumb">' + esc(s.group) + '</div><h1>' + esc(s.title) + '</h1>';
    if (s.intro) h += '<div class="intro">' + md(s.intro) + '</div>';
    s.qs.forEach(function (q, i) {
      var id2 = qid(s, i), r = store[id2] || {};
      h += '<article class="q" id="' + id2 + '" data-s="' + s.id + '" data-i="' + i + '">' +
        '<div class="qhead"><h3>' + esc(q.title) + '</h3><span class="chip ref">AQA ' + esc(q.ref.replace(/^AQA /, '')) + '</span><span class="chip">' + q.marks + ' mark' + (q.marks > 1 ? 's' : '') + '</span>' +
        (r.mark !== undefined && r.mark !== '' ? '<span class="chip done">✓ ' + r.mark + '/' + q.marks + '</span>' : '') + '</div>';
      if (q.item) h += itemHtml(q.item);
      if (q.stem) h += '<p class="stem">' + md(q.stem) + '</p>';
      h += '<p class="qtext">' + md(q.q) + '</p>';
      if (s.type === 'mcq') {
        h += '<div class="opts">' + q.opts.map(function (o, j) { return '<button type="button" class="opt" data-act="opt" data-l="' + 'ABCD'[j] + '"><b>' + 'ABCD'[j] + '</b>' + esc(o) + '</button>'; }).join('') + '</div><div class="fb"></div>';
      } else {
        h += '<div class="btnrow"><button type="button" class="btn" data-act="reveal" aria-expanded="false">' + (s.type === 'calc' ? 'Reveal first step' : 'Reveal model answer') + '</button></div><div class="answer" hidden></div>';
      }
      h += '</article>';
    });
    main.innerHTML = h;
    // restore MCQ answers
    s.qs.forEach(function (q, i) { var r = store[qid(s, i)]; if (s.type === 'mcq' && r && r.pick) pickMcq(document.getElementById(qid(s, i)), s, q, r.pick, true); });
  }

  function answerHtml(s, q, id) {
    var h = '';
    if (s.type === 'calc') {
      h += '<div class="model"><h4>Model working</h4><div class="calcsteps"></div><div class="btnrow"><button type="button" class="btn ghost" data-act="next">Next step</button><button type="button" class="btn ghost" data-act="all">Show all steps</button></div></div>';
    } else {
      h += '<div class="model"><h4>Model answer' + (q.marks >= 4 ? ' — full marks' : '') + '</h4>' +
        q.model.map(function (p) { return (p.head ? '<div class="ph">' + esc(p.head) + '</div>' : '') + '<p>' + md(p.text) + '</p>'; }).join('') + '</div>';
    }
    return h + focusGold(q) + assessHtml(s, q, id);
  }

  function pickMcq(art, s, q, letter, restoring) {
    var btns = art.querySelectorAll('.opt');
    btns.forEach(function (b) {
      b.disabled = true;
      if (b.dataset.l === q.ans) b.classList.add('right');
      else if (b.dataset.l === letter) b.classList.add('wrong');
    });
    var ok = letter === q.ans;
    art.querySelector('.fb').innerHTML = '<div class="feedback ' + (ok ? 'ok' : 'no') + '"><strong>' + (ok ? 'Correct!' : 'Not quite — the answer is ' + q.ans + '.') + '</strong> <span>' + md(q.why) + '</span></div>' +
      '<div class="btnrow" style="margin-top:8px"><button type="button" class="btn ghost" data-act="retry">Try again</button></div>';
    if (!restoring) { var r = rec(art.id); r.pick = letter; r.mark = ok ? 1 : 0; save(); buildNav(s.id); }
  }

  function showStep(art, q, all) {
    var box = art.querySelector('.calcsteps'), n = box.children.length;
    var upto = all ? q.steps.length : n + 1;
    for (var k = n; k < upto && k < q.steps.length; k++) box.insertAdjacentHTML('beforeend', '<div class="calcstep">' + md(q.steps[k]) + '</div>');
    if (box.children.length >= q.steps.length) { var b = art.querySelectorAll('[data-act="next"],[data-act="all"]'); b.forEach(function (x) { x.remove(); }); }
  }

  // ---------- events ----------
  main.addEventListener('click', function (e) {
    var t = e.target.closest('[data-act]'); if (!t) return;
    var art = t.closest('.q'); if (!art) return;
    var s = secById(art.dataset.s), q = s.qs[+art.dataset.i], act = t.dataset.act;
    if (act === 'opt') pickMcq(art, s, q, t.dataset.l);
    else if (act === 'retry') {
      art.querySelectorAll('.opt').forEach(function (b) { b.disabled = false; b.classList.remove('right', 'wrong'); });
      art.querySelector('.fb').innerHTML = '';
      delete store[art.id]; save(); buildNav(s.id);
    } else if (act === 'reveal') {
      var ans = art.querySelector('.answer');
      if (ans.hidden) {
        if (!ans.innerHTML) ans.innerHTML = answerHtml(s, q, art.id);
        ans.hidden = false; t.setAttribute('aria-expanded', 'true'); t.textContent = 'Hide answer';
        if (s.type === 'calc' && !art.querySelector('.calcstep')) showStep(art, q, false);
      } else { ans.hidden = true; t.setAttribute('aria-expanded', 'false'); t.textContent = s.type === 'calc' ? 'Show working' : 'Show model answer'; }
    } else if (act === 'next') showStep(art, q, false);
    else if (act === 'all') showStep(art, q, true);
    else if (act === 'rag') {
      var r = rec(art.id); r.rag = r.rag === t.dataset.v ? undefined : t.dataset.v; save();
      t.parentNode.querySelectorAll('button').forEach(function (b) { var on = b.dataset.v === r.rag; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      flash(art);
    }
  });
  main.addEventListener('change', function (e) {
    var t = e.target, art = t.closest('.q'); if (!art) return;
    var s = secById(art.dataset.s), q = s.qs[+art.dataset.i], r = rec(art.id);
    if (t.dataset.act === 'mark') {
      if (t.value === '') delete r.mark; else r.mark = +t.value;
      var chip = art.querySelector('.chip.done');
      if (chip) chip.remove();
      if (t.value !== '') art.querySelector('.qhead').insertAdjacentHTML('beforeend', '<span class="chip done">✓ ' + t.value + '/' + q.marks + '</span>');
    }
    if (t.dataset.act === 'check') { r.checks = r.checks || []; r.checks[+t.dataset.i] = t.checked; }
    save(); buildNav(s.id); flash(art);
  });
  function flash(art) { var sv = art.querySelector('.saved'); if (sv) { sv.textContent = 'Saved ✓'; setTimeout(function () { sv.textContent = ''; }, 1500); } }

  function progress() {
    var got = 0, max = 0, done = 0, n = 0, rag = { R: 0, A: 0, G: 0 };
    var rows = D.sections.map(function (s) {
      var st = secStats(s); got += st.got; max += st.max; done += st.done; n += st.n;
      ['R', 'A', 'G'].forEach(function (k) { rag[k] += st.rag[k]; });
      var pct = st.max ? Math.round(100 * st.got / st.max) + '%' : '–';
      return '<tr><td><a href="#/s/' + s.id + '">' + esc(s.group) + ' · ' + esc(s.title) + '</a></td><td class="num">' + st.done + '/' + st.n + '</td><td class="num">' + (st.max ? st.got + '/' + st.max : '–') + '</td><td class="num">' + pct + '</td>' +
        '<td class="num">' + ['R', 'A', 'G'].map(function (k) { return st.rag[k] ? '<span class="dot ' + k + '">' + st.rag[k] + '</span>' : ''; }).join(' ') + '</td></tr>';
    }).join('');
    var weakest = D.sections.map(function (s) { var st = secStats(s); return { s: s, p: st.max ? st.got / st.max : null, r: st.rag.R }; })
      .filter(function (x) { return x.p !== null; }).sort(function (a, b) { return a.p - b.p || b.r - a.r; }).slice(0, 2);
    var h = '<div class="crumb">Review</div><h1>My progress</h1><p class="lead">Based on the marks and ratings you have saved on this device.</p>' +
      '<div class="big"><div><strong>' + done + '/' + n + '</strong>questions marked</div><div><strong>' + (max ? Math.round(100 * got / max) + '%' : '–') + '</strong>of marks attempted (' + got + '/' + max + ')</div>' +
      '<div><strong><span class="dot R">' + rag.R + '</span> <span class="dot A">' + rag.A + '</span> <span class="dot G">' + rag.G + '</span></strong>red · amber · green</div></div>';
    if (weakest.length) h += '<div class="intro"><strong>Practise next:</strong> ' + weakest.map(function (w) { return '<a href="#/s/' + w.s.id + '">' + esc(w.s.group + ' — ' + w.s.title) + '</a> (' + Math.round(100 * w.p) + '%)'; }).join(' and ') + '</div>';
    h += '<table class="ptable"><tr><th>Question type</th><th class="num">Marked</th><th class="num">Marks</th><th class="num">Score</th><th class="num">Confidence</th></tr>' + rows + '</table>' +
      '<div class="btnrow" style="margin-top:18px"><button type="button" class="btn ghost" id="resetBtn">Clear all my marks</button></div>';
    main.innerHTML = h;
    var rb = document.getElementById('resetBtn'), armed = false;
    rb.addEventListener('click', function () {
      if (!armed) { armed = true; rb.textContent = 'Click again to confirm — this cannot be undone'; return; }
      store = {}; save(); buildNav('progress'); progress();
    });
  }

  function gold() {
    var h = '<div class="crumb">Review</div><h1>Exam gold</h1><p class="lead">What AQA’s examiners said in the Paper 1 reports, 2022–2026.</p><div class="goldlist">';
    D.gold.forEach(function (g) { h += '<div><b>' + esc(g[0]) + '</b><br>' + md(g[1]) + ' <small>(' + esc(g[2]) + ')</small></div>'; });
    main.innerHTML = h + '</div>';
  }

  // ---------- router ----------
  function route() {
    var h = location.hash.replace(/^#\/?/, ''), parts = h.split('/');
    var active = 'home';
    if (parts[0] === 's' && secById(parts[1])) { active = parts[1]; section(parts[1]); }
    else if (parts[0] === 'progress') { active = 'progress'; progress(); }
    else if (parts[0] === 'gold') { active = 'gold'; gold(); }
    else home();
    buildNav(active);
    nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false');
    window.scrollTo(0, 0); main.focus({ preventScroll: true });
  }
  window.addEventListener('hashchange', route);
  route();
})();

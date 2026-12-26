/* The Second Call · interface behaviour.
   Vanilla JavaScript. No dependencies, no network, no storage beyond this browser. */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  var store = {
    get: function (key, fallback) {
      try {
        var raw = window.localStorage.getItem('pilatus.' + key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (e) { return fallback; }
    },
    set: function (key, value) {
      try { window.localStorage.setItem('pilatus.' + key, JSON.stringify(value)); } catch (e) {}
    },
    clear: function () {
      try {
        Object.keys(window.localStorage).forEach(function (k) {
          if (k.indexOf('pilatus.') === 0) window.localStorage.removeItem(k);
        });
      } catch (e) {}
    }
  };

  function num(v, d) {
    if (!isFinite(v)) return '–';
    d = (d === undefined) ? 1 : d;
    var s = Math.abs(v).toFixed(d);
    if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
    return s;
  }
  function signed(v, d, suffix) {
    var r = Math.round(Math.abs(v) * Math.pow(10, d)) / Math.pow(10, d);
    var sign = r === 0 ? '' : (v > 0 ? '+' : '−');
    return sign + num(r, d) + (suffix || '');
  }
  function pct(v, d) { return num(v, d) + '%'; }

  /* ------------------------------------------------------------ header */
  function initHeader() {
    var drawer = $('#drawer');
    var menu = $('#menu');
    if (drawer && menu) {
      menu.addEventListener('click', function () {
        if (typeof drawer.showModal === 'function') drawer.showModal();
        else drawer.setAttribute('open', '');
      });
      drawer.addEventListener('click', function (e) { if (e.target === drawer) drawer.close(); });
      var toc = $('#toc');
      if (toc) toc.addEventListener('click', function (e) {
        var a = e.target.closest ? e.target.closest('a') : null;
        if (a && drawer.open && drawer.close) drawer.close();
      });
    }
    ['#resetState', '#resetState2'].forEach(function (sel) {
      var b = $(sel);
      if (b) b.addEventListener('click', function () { store.clear(); window.location.reload(); });
    });
  }

  function initScroll() {
    var bar = $('#progress');
    var ids = ['top', 'route', 'status', 'strategy', 'journey', 'measure', 'record', 'value', 'days', 'limits', 'sources'];
    var navLinks = $$('.topnav a, #toc a');
    var ticking = false;
    function update() {
      ticking = false;
      var y = window.scrollY || window.pageYOffset || 0;
      var h = document.documentElement.scrollHeight - window.innerHeight;
      if (bar) bar.style.width = (h > 0 ? Math.min(100, Math.max(0, (y / h) * 100)) : 0) + '%';
      var cur = 'top';
      ids.forEach(function (id) {
        var el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 150) cur = id;
      });
      navLinks.forEach(function (a) {
        var href = a.getAttribute('href') || '';
        if (href.charAt(0) === '#' && href.slice(1) === cur) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    }
    function onScroll() { if (!ticking) { ticking = true; window.requestAnimationFrame(update); } }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  }

  /* ------------------------------------------------------------ scoreboard */
  function initScoreboard() {
    var group = $('#sbMode');
    if (!group) return;
    var cells = $$('#ex-scoreboard .chg');
    $$('button', group).forEach(function (b) {
      b.addEventListener('click', function () {
        var mode = b.getAttribute('data-sbmode');
        $$('button', group).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        cells.forEach(function (c) {
          c.textContent = mode === 'pct' ? c.getAttribute('data-pct') : c.getAttribute('data-abs');
        });
      });
    });
  }

  /* ------------------------------------------------------------ mix effect */
  function initMixDemo() {
    var share = $('#msShare'), biz = $('#msBiz'), gov = $('#msGov');
    if (!share || !biz || !gov) return;
    function update() {
      var s = +share.value / 100, b = +biz.value, g = +gov.value;
      var group = (1 - s) * b + s * g;
      var base = 0.72 * b + 0.28 * g;
      $('#msShareOut').textContent = share.value + '%';
      $('#msBizOut').textContent = b;
      $('#msGovOut').textContent = g;
      $('#msBizVal').textContent = num(b, 1);
      $('#msGovVal').textContent = num(g, 1);
      $('#msGroupVal').textContent = num(group, 1);
      $('#msBizBar').style.setProperty('--w', b + '%');
      $('#msGovBar').style.setProperty('--w', g + '%');
      $('#msGroupBar').style.setProperty('--w', group + '%');
      $('#msFormula').innerHTML = 'Group = (1 − ' + share.value + '%) × ' + b + ' + ' + share.value + '% × ' + g + ' = <b>' + num(group, 1) + '</b>';
      var gap = group - base;
      $('#msDelta').textContent = 'Change from the 28% mix, same two scores: ' + signed(gap, 1, ' points') + '.';
    }
    [share, biz, gov].forEach(function (i) { i.addEventListener('input', update); });
    var reset = $('#msReset');
    if (reset) reset.addEventListener('click', function () { share.value = 28; biz.value = 80; gov.value = 88; update(); });
    var preset = $('#msPreset45');
    if (preset) preset.addEventListener('click', function () { share.value = 45; update(); });
    update();
  }

  /* ------------------------------------------------------------ moves */
  function initMoves() {
    var list = $('#moveList'), panel = $('#movePanel');
    if (!list || !panel) return;
    list.innerHTML = DATA.moves.map(function (m) {
      return '<button type="button" data-move="' + m.id + '" aria-pressed="false"><span class="en">MOVE ' + m.num + '</span>' + m.title + '<small>' + m.sub + '</small></button>';
    }).join('') + '<p class="listFoot">Five moves · one direction</p>';
    var ids = DATA.moves.map(function (m) { return m.id; });
    var current = store.get('move', ids[0]);
    if (ids.indexOf(current) < 0) current = ids[0];
    function render() {
      var m = DATA.moves.filter(function (x) { return x.id === current; })[0];
      $$('button', list).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-move') === current)); });
      panel.innerHTML =
        '<p class="kicker"><b>Move ' + m.num + '</b> · ' + m.sub + '</p>' +
        '<h3>' + m.title + '</h3>' +
        '<div class="jblocks">' +
          '<div class="jb wide"><h4>What the record shows</h4><ul>' + m.record.map(function (r) { return '<li>' + r + '</li>'; }).join('') + '</ul></div>' +
          '<div class="jb"><h4>What it changes for the journey</h4><p>' + m.journey + '</p><div class="pillrow">' + m.stages.map(function (s) { return '<span class="chip">' + s + '</span>'; }).join('') + '</div></div>' +
          '<div class="jb"><h4>What it asks of customer data</h4><p>' + m.data + '</p></div>' +
          '<div class="jb wide"><h4>Not in the public record</h4><p>' + m.unknown + '</p></div>' +
        '</div>';
    }
    list.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button[data-move]') : null;
      if (!b) return;
      current = b.getAttribute('data-move');
      store.set('move', current);
      render();
    });
    render();
  }

  /* ------------------------------------------------------------ journey */
  function initJourney() {
    var list = $('#stageList'), panel = $('#stagePanel');
    if (!list || !panel) return;
    var ids = DATA.stages.map(function (s) { return s.id; });
    list.innerHTML = DATA.stages.map(function (s) {
      return '<button type="button" data-stage="' + s.id + '" aria-pressed="false"><span class="en">MOMENT ' + s.n + '</span>' + s.name + '<small>' + s.short + '</small></button>';
    }).join('') + '<p class="listFoot">Five moments · one journey</p>';
    var current = store.get('stage', ids[0]);
    if (ids.indexOf(current) < 0) current = ids[0];
    function render() {
      var i = ids.indexOf(current);
      var s = DATA.stages[i];
      var prev = DATA.stages[(i - 1 + ids.length) % ids.length];
      var next = DATA.stages[(i + 1) % ids.length];
      $$('button', list).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-stage') === current)); });
      var dots = DATA.stages.map(function (d) {
        return '<button type="button" data-stage="' + d.id + '" aria-pressed="' + (d.id === current) + '" aria-label="Moment ' + d.n + ': ' + d.name + '" title="' + d.name + '"></button>';
      }).join('');
      panel.innerHTML =
        '<p class="kicker"><b>Moment ' + s.n + '</b> of 05 · ' + s.name + '</p>' +
        '<h3>' + s.name + '</h3>' +
        '<p class="subq">' + s.question + '</p>' +
        '<div class="stageDots" role="group" aria-label="Journey progress">' + dots + '</div>' +
        '<div class="jblocks">' +
          '<div class="jb wide"><h4>What the public record says</h4><p>' + s.fact + '</p></div>' +
          '<div class="jb"><h4>What good looks like</h4><p>' + s.good + '</p></div>' +
          '<div class="jb"><h4>How we would know</h4><p>' + s.know + '</p></div>' +
          '<div class="jb"><h4>Data this leaves</h4><div class="chips">' + s.chips.map(function (c) { return '<span class="chip">' + c + '</span>'; }).join('') + '</div><p class="mut" style="font-size:11px;margin-top:6px">Sources · ' + s.refs + '</p></div>' +
          '<div class="jb"><h4>Where a second call is born</h4><p>' + s.failure + '</p></div>' +
          '<div class="jb wide"><h4>Ask the team</h4><p class="q">' + s.ask + '</p></div>' +
        '</div>' +
        '<div class="exNav"><span>' + (i > 0 ? '<button class="btn small" type="button" data-step="-1">← ' + prev.name + '</button>' : '') + '</span><span class="mono mut" style="font-size:11px;align-self:center">' + s.n + ' / 05</span><span>' + (i < ids.length - 1 ? '<button class="btn small" type="button" data-step="1">' + next.name + ' →</button>' : '') + '</span></div>';
    }
    function go(id) {
      if (ids.indexOf(id) < 0) return;
      current = id;
      store.set('stage', id);
      render();
    }
    list.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button[data-stage]') : null;
      if (b) go(b.getAttribute('data-stage'));
    });
    panel.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button[data-stage],button[data-step]') : null;
      if (!b) return;
      if (b.hasAttribute('data-step')) {
        var i = ids.indexOf(current);
        go(ids[(i + (+b.getAttribute('data-step')) + ids.length) % ids.length]);
      } else {
        go(b.getAttribute('data-stage'));
      }
    });
    render();
  }

  /* ------------------------------------------------------------ calculator */
  var CALC_DEFAULTS = { cCases: 40, cPromises: 60, cOnTime: 48, cChaseBefore: 10, cChaseAfter: 6, cCallsAvoided: 12, cMinutes: 8, cExtra: 60 };

  function initCalc() {
    var inputs = {};
    var found = false;
    Object.keys(CALC_DEFAULTS).forEach(function (id) {
      inputs[id] = document.getElementById(id);
      if (inputs[id]) found = true;
    });
    if (!found) return;

    function out(id, txt) { var o = document.getElementById(id + 'Out'); if (o) o.textContent = txt; }
    function sub(id, txt) { var el = document.getElementById(id); if (el) { var s = el.parentNode.querySelector('.rs'); if (s) s.textContent = txt; } }

    function update() {
      var c = +inputs.cCases.value;
      var p = +inputs.cPromises.value;
      if (+inputs.cOnTime.value > p) inputs.cOnTime.value = p;
      [inputs.cChaseBefore, inputs.cChaseAfter].forEach(function (i) {
        if (+i.value > c) i.value = c;
      });
      var on = +inputs.cOnTime.value, cb = +inputs.cChaseBefore.value, ca = +inputs.cChaseAfter.value;
      var calls = +inputs.cCallsAvoided.value, mins = +inputs.cMinutes.value, extra = +inputs.cExtra.value;

      out('cCases', String(c)); out('cPromises', String(p)); out('cOnTime', String(on));
      out('cChaseBefore', String(cb)); out('cChaseAfter', String(ca));
      out('cCallsAvoided', String(calls)); out('cMinutes', String(mins)); out('cExtra', String(extra));

      var promise = p > 0 ? on / p * 100 : 0;
      var rb = c > 0 ? cb / c * 100 : 0;
      var ra = c > 0 ? ca / c * 100 : 0;
      var delta = ra - rb;
      var net = calls * mins - extra;

      document.getElementById('outPromise').textContent = pct(promise, 1);
      sub('outPromiseSub', on + ' of ' + p + ' updates on time');
      document.getElementById('outChaseBefore').textContent = pct(rb, 1);
      sub('outChaseBeforeSub', cb + ' of ' + c + ' cases');
      document.getElementById('outChaseAfter').textContent = pct(ra, 1);
      sub('outChaseAfterSub', ca + ' of ' + c + ' cases');
      document.getElementById('outDelta').textContent = signed(delta, 1, ' pp');
      document.getElementById('outNet').textContent = signed(net, 0, ' min');
      sub('outNetSub', calls + ' calls × ' + mins + ' min − ' + extra + ' min extra');

      var roD = document.getElementById('roDelta'), roN = document.getElementById('roNet');
      if (roD) { roD.classList.toggle('pos', delta < -0.05); roD.classList.toggle('neg', delta > 0.05); }
      if (roN) { roN.classList.toggle('pos', net > 0); roN.classList.toggle('neg', net < 0); }

      var s = 'Promise rate is <b>' + pct(promise, 1) + '</b>: ' + on + ' of ' + p + ' promised updates were sent on time. ';
      if (Math.abs(delta) < 0.05) {
        s += 'The case chase rate is unchanged at <b>' + pct(rb, 1) + '</b>. ';
      } else if (delta < 0) {
        s += 'The case chase rate falls from <b>' + pct(rb, 1) + '</b> to <b>' + pct(ra, 1) + '</b> — <b>' + num(Math.abs(delta), 1) + ' percentage points</b> on ' + Math.abs(cb - ca) + ' fewer affected cases. ';
      } else {
        s += 'The case chase rate rises from <b>' + pct(rb, 1) + '</b> to <b>' + pct(ra, 1) + '</b> — <b>' + num(delta, 1) + ' percentage points</b> on ' + Math.abs(ca - cb) + ' more affected cases. ';
      }
      s += 'On the capacity side, ' + calls + ' status calls avoided at ' + mins + ' minutes each release ' + (calls * mins) + ' minutes; after ' + extra + ' minutes of extra adviser work, net capacity is <b>' + signed(net, 0, ' minutes') + '</b>.';
      if (net < 0) s += ' The extra work outweighs the time released: the case is not yet there.';
      else if (net === 0) s += ' Time released exactly pays for the extra work — no gain claimed.';
      s += ' <span class="mut">Fictional numbers; change any input.</span>';
      document.getElementById('calcSentence').innerHTML = s;

      document.dispatchEvent(new CustomEvent('calcchange'));
    }

    Object.keys(inputs).forEach(function (id) {
      if (inputs[id]) inputs[id].addEventListener('input', update);
    });
    var reset = $('#calcReset');
    if (reset) reset.addEventListener('click', function () {
      Object.keys(CALC_DEFAULTS).forEach(function (id) { if (inputs[id]) inputs[id].value = CALC_DEFAULTS[id]; });
      update();
    });
    update();
  }

  /* ------------------------------------------------------------ break it */
  function binomCdf(k, n, p) {
    if (k < 0) return 0;
    if (k >= n) return 1;
    if (p <= 0) return 1;
    if (p >= 1) return 0;
    var term = Math.pow(1 - p, n), sum = term;
    for (var i = 0; i < k; i++) {
      term = term * (n - i) / (i + 1) * (p / (1 - p));
      sum += term;
    }
    return Math.min(1, sum);
  }

  function initBreak() {
    var tabs = $$('#breakTabs [role="tab"]');
    if (!tabs.length) return;
    function selectTab(n) {
      tabs.forEach(function (t) {
        var on = t.getAttribute('data-brk') === n;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        var p = document.getElementById('brk' + t.getAttribute('data-brk'));
        if (p) p.hidden = !on;
      });
    }
    tabs.forEach(function (t) {
      t.addEventListener('click', function () { selectTab(t.getAttribute('data-brk')); });
      t.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        var i = tabs.indexOf(t);
        var next = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
        next.focus();
        selectTab(next.getAttribute('data-brk'));
      });
    });
    selectTab('1');

    /* 1 · count contacts */
    var b1a = $('#b1BeforeCalls'), b1b = $('#b1AfterCalls');
    function b1Update() {
      var c = +$('#cCases').value;
      var rb = c > 0 ? +$('#cChaseBefore').value / c * 100 : 0;
      var ra = c > 0 ? +$('#cChaseAfter').value / c * 100 : 0;
      var a = +b1a.value, b = +b1b.value;
      var before = rb * a, after = ra * b;
      $('#b1BeforeCallsOut').textContent = a.toFixed(1);
      $('#b1AfterCallsOut').textContent = b.toFixed(1);
      $('#b1Before').textContent = num(before, 1);
      $('#b1After').textContent = num(after, 1);
      var rb1 = $('#b1Before').parentNode.querySelector('.rs');
      var rb2 = $('#b1After').parentNode.querySelector('.rs');
      if (rb1) rb1.textContent = num(rb, 1) + ' chased cases per 100 × ' + a.toFixed(1);
      if (rb2) rb2.textContent = num(ra, 1) + ' chased cases per 100 × ' + b.toFixed(1);
      var v;
      if (after > before + 0.05) {
        v = 'The case rate fell, but status contacts per 100 cases rose from <b>' + num(before, 1) + '</b> to <b>' + num(after, 1) + '</b>: each chased case now generates more contact. Four fewer affected cases do not tell us how many calls disappeared.';
      } else if (after < before - 0.05) {
        v = 'Status contacts per 100 cases fell from <b>' + num(before, 1) + '</b> to <b>' + num(after, 1) + '</b>. Fewer cases and fewer contacts agree — count the contacts anyway.';
      } else {
        v = 'Status contacts per 100 cases are unchanged at <b>' + num(before, 1) + '</b>. The case rate moved; the workload did not.';
      }
      $('#b1Verdict').innerHTML = v;
    }
    [b1a, b1b].forEach(function (i) { i.addEventListener('input', b1Update); });
    document.addEventListener('calcchange', b1Update);

    /* 2 · the mix did it */
    var b2bm = $('#b2BeforeMix'), b2am = $('#b2AfterMix'), b2s = $('#b2Simple'), b2c = $('#b2Complex');
    function b2Update() {
      var mb = +b2bm.value / 100, ma = +b2am.value / 100;
      var simple = +b2s.value, complex = +b2c.value;
      var before = simple * (1 - mb) + complex * mb;
      var after = simple * (1 - ma) + complex * ma;
      $('#b2BeforeMixOut').textContent = b2bm.value + '%';
      $('#b2AfterMixOut').textContent = b2am.value + '%';
      $('#b2SimpleOut').textContent = b2s.value + '%';
      $('#b2ComplexOut').textContent = b2c.value + '%';
      $('#b2Before').textContent = pct(before, 1);
      $('#b2After').textContent = pct(after, 1);
      var diff = after - before;
      $('#b2Delta').textContent = '0 pp';
      var v;
      if (diff < -0.05) {
        v = 'Nothing changed for either kind of case, yet the overall rate falls from <b>' + pct(before, 1) + '</b> to <b>' + pct(after, 1) + '</b> — the mix moved it. Compare similar case types over the same window.';
      } else if (diff > 0.05) {
        v = 'Nothing changed for either kind of case, yet the overall rate rises from <b>' + pct(before, 1) + '</b> to <b>' + pct(after, 1) + '</b> — the mix moved it. Compare similar case types over the same window.';
      } else {
        v = 'The mix is unchanged, so the overall rate is unchanged at <b>' + pct(before, 1) + '</b>. Here the headline reflects the two case types.';
      }
      $('#b2Verdict').innerHTML = v;
    }
    [b2bm, b2am, b2s, b2c].forEach(function (i) { i.addEventListener('input', b2Update); });

    /* 3 · could this be luck? */
    var b3n = $('#b3N'), b3o = $('#b3Obs'), b3b = $('#b3Base');
    function b3Update() {
      var n = +b3n.value;
      b3o.max = String(n);
      if (+b3o.value > n) b3o.value = n;
      var k = +b3o.value, bp = +b3b.value / 100;
      var tail = binomCdf(k, n, bp);
      $('#b3NOut').textContent = String(n);
      $('#b3ObsOut').textContent = String(k);
      $('#b3BaseOut').textContent = b3b.value + '%';
      $('#b3Tail').textContent = tail < 0.001 ? '< 0.1%' : pct(tail * 100, 1);
      $('#b3TailSub').textContent = tail < 0.001 ? 'less than 1 in 1,000' : ('about 1 in ' + (tail > 0 ? Math.round(1 / tail) : '∞'));
      $('#b3ObsRate').textContent = pct(n > 0 ? k / n * 100 : 0, 1);
      var rsObs = document.getElementById('b3ObsRate').parentNode.querySelector('.rs');
      if (rsObs) rsObs.textContent = k + ' of ' + n + ' cases';
      var v;
      if (tail < 0.05) {
        v = 'If nothing had changed, a fall this large or larger would appear in about 1 in ' + Math.round(1 / tail) + ' groups of ' + n + ' cases. Unusual — but not proof: case mix and case type were not controlled.';
      } else if (tail < 0.2) {
        v = 'If nothing had changed, about 1 in ' + Math.round(1 / tail) + ' groups of ' + n + ' cases would show a fall this large or larger. With samples this small, extend the trial before drawing conclusions.';
      } else {
        v = 'A fall this size is common by chance (about 1 in ' + Math.round(1 / tail) + ' if nothing changed). Do not call it a result yet — extend the trial.';
      }
      $('#b3Verdict').innerHTML = v;
    }
    [b3n, b3o, b3b].forEach(function (i) { i.addEventListener('input', b3Update); });
    b1Update(); b2Update(); b3Update();
  }

  /* ------------------------------------------------------------ data model */
  function initModel() {
    var svg = $('#modelSvg');
    if (!svg || typeof DATA === 'undefined') return;

    var parts = [];
    parts.push('<title id="modelSvgTitle">Proposed customer record: eight tables</title>');
    parts.push('<desc id="modelSvgDesc">Entity relationship diagram: organisation and contact connect to the operating relationship with aircraft, case, promise, portal task and feedback.</desc>');
    DATA.relations.forEach(function (r) {
      parts.push('<path class="rel" data-from="' + r.from + '" data-to="' + r.to + '" d="' + r.d + '"></path>');
      parts.push('<text class="rellabel" data-from="' + r.from + '" data-to="' + r.to + '" x="' + r.lx + '" y="' + r.ly + '">' + r.label + '</text>');
    });
    DATA.entities.forEach(function (e) {
      parts.push('<g class="ent" role="button" tabindex="0" data-entity="' + e.id + '" aria-pressed="false" aria-label="' + e.title + ' table">');
      parts.push('<rect x="' + e.x + '" y="' + e.y + '" width="' + e.w + '" height="' + e.h + '" rx="8"></rect>');
      parts.push('<text class="ehead" x="' + (e.x + 14) + '" y="' + (e.y + 20) + '">' + e.group + '</text>');
      parts.push('<text class="etitle" x="' + (e.x + 14) + '" y="' + (e.y + 40) + '">' + e.title + '</text>');
      e.fields.forEach(function (f, i) {
        var y = e.y + 58 + i * 14.5;
        parts.push('<text class="efield" x="' + (e.x + 14) + '" y="' + y + '"><tspan class="ekey">' + (f[1] ? '● ' : '· ') + '</tspan>' + f[0] + '</text>');
      });
      parts.push('</g>');
    });
    parts.push('<g aria-hidden="true"><rect x="724" y="404" width="312" height="150" rx="8" fill="#0d1b29" stroke="#2b4358" stroke-dasharray="4 5"></rect>');
    parts.push('<text class="ehead" x="740" y="426">HOW TO READ</text>');
    parts.push('<text class="elegend" x="740" y="447"><tspan class="ekey">● </tspan>primary key · one row per record</text>');
    parts.push('<text class="elegend" x="740" y="464">line — a relationship the model uses</text>');
    parts.push('<text class="elegend" x="740" y="481">time-bounded: valid_from / valid_to</text>');
    parts.push('<text class="elegend" x="740" y="498">a proposal — not Pilatus’s schema</text>');
    parts.push('<text class="elegend" x="740" y="525" style="fill:#F5C05A">read with two rules: effective dates,</text>');
    parts.push('<text class="elegend" x="740" y="541" style="fill:#F5C05A">and access verified per purpose</text>');
    parts.push('</g>');
    svg.innerHTML = parts.join('');

    var ids = DATA.entities.map(function (e) { return e.id; });
    var current = store.get('entity', 'aircraft');
    if (ids.indexOf(current) < 0) current = 'aircraft';
    var inspector = $('#modelInspector');

    function renderInspector() {
      var e = DATA.entities.filter(function (x) { return x.id === current; })[0];
      var n = ids.indexOf(current) + 1;
      inspector.innerHTML =
        '<p class="ik">Table ' + n + ' of ' + DATA.entities.length + ' · ' + e.group + '</p>' +
        '<h3>' + e.title + '</h3>' +
        '<p>' + e.summary + '</p>' +
        '<h4>Fields</h4><div class="fields">' + e.fields.map(function (f) {
          return '<span class="f' + (f[1] ? ' pk' : '') + '">' + (f[1] ? '● ' : '') + f[0] + '</span>';
        }).join('') + '</div>' +
        '<h4>Rules</h4><ul>' + e.rules.map(function (r) { return '<li>' + r + '</li>'; }).join('') + '</ul>' +
        '<p class="brk"><b>What breaks if this is wrong:</b> ' + e.breaks + '</p>';
    }
    function select(id) {
      if (ids.indexOf(id) < 0) return;
      current = id;
      store.set('entity', id);
      $$('.ent', svg).forEach(function (g) { g.setAttribute('aria-pressed', String(g.getAttribute('data-entity') === id)); });
      $$('.rel, .rellabel', svg).forEach(function (p) {
        var on = p.getAttribute('data-from') === id || p.getAttribute('data-to') === id;
        p.classList.toggle('hot', on);
      });
      renderInspector();
    }
    svg.addEventListener('click', function (e) {
      var g = e.target.closest ? e.target.closest('.ent') : null;
      if (g) select(g.getAttribute('data-entity'));
    });
    svg.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var g = e.target.closest ? e.target.closest('.ent') : null;
      if (g) { e.preventDefault(); select(g.getAttribute('data-entity')); }
    });

    var scroll = $('#modelScroll'), stage = $('#modelStage');
    var zoom = 1, userZoom = false;
    var zoomLabel = $('#modelZoomLabel');
    function applyZoom(z, keepCentre) {
      z = Math.max(0.55, Math.min(2, z));
      var prev = zoom;
      zoom = z;
      stage.style.transform = 'scale(' + z + ')';
      stage.style.width = (1060 * z) + 'px';
      stage.style.height = (600 * z) + 'px';
      if (zoomLabel) zoomLabel.textContent = Math.round(z * 100) + '%';
      if (keepCentre && scroll && prev > 0) {
        var cx = (scroll.scrollLeft + scroll.clientWidth / 2) / prev;
        var cy = (scroll.scrollTop + scroll.clientHeight / 2) / prev;
        scroll.scrollLeft = cx * z - scroll.clientWidth / 2;
        scroll.scrollTop = cy * z - scroll.clientHeight / 2;
      }
    }
    function fit() {
      if (!scroll) return;
      userZoom = false;
      var z = Math.min(1, Math.max(0.55, (scroll.clientWidth - 2) / 1060));
      applyZoom(z, false);
      scroll.scrollLeft = 0; scroll.scrollTop = 0;
    }
    $('#modelZoomIn').addEventListener('click', function () { userZoom = true; applyZoom(zoom + 0.15, true); });
    $('#modelZoomOut').addEventListener('click', function () { userZoom = true; applyZoom(zoom - 0.15, true); });
    $('#modelFit').addEventListener('click', fit);
    var fitTimer = 0;
    function scheduleFit() {
      if (userZoom) return;
      window.clearTimeout(fitTimer);
      fitTimer = window.setTimeout(fit, 140);
    }
    window.addEventListener('resize', scheduleFit);
    if (window.ResizeObserver) {
      var roFit = new ResizeObserver(scheduleFit);
      roFit.observe(scroll);
    }

    var drag = null;
    scroll.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 || (e.target.closest && e.target.closest('.ent'))) return;
      drag = { x: e.clientX, y: e.clientY, left: scroll.scrollLeft, top: scroll.scrollTop };
      scroll.classList.add('dragging');
      if (scroll.setPointerCapture) { try { scroll.setPointerCapture(e.pointerId); } catch (err) {} }
    });
    scroll.addEventListener('pointermove', function (e) {
      if (!drag) return;
      scroll.scrollLeft = drag.left - (e.clientX - drag.x);
      scroll.scrollTop = drag.top - (e.clientY - drag.y);
    });
    function endDrag() { drag = null; scroll.classList.remove('dragging'); }
    scroll.addEventListener('pointerup', endDrag);
    scroll.addEventListener('pointercancel', endDrag);

    /* handover */
    var handed = false;
    function renderHandover() {
      var state = $('#handoverState'), grid = $('#handGrid'), btn = $('#handoverBtn');
      if (!state || !grid || !btn) return;
      state.textContent = handed
        ? 'Serial 3107 changed operator on 12 March 2026. The serial number, the history and the case IDs are unchanged; the right to see them is not.'
        : 'Operator A owns and operates serial 3107. Operator B has just signed for it.';
      btn.setAttribute('aria-pressed', String(handed));
      btn.textContent = handed ? 'Put the aircraft back with Operator A' : 'Hand the aircraft to Operator B';
      var cards = handed ? [
        ['Operator A sees', 'History up to 12 March 2026. No access to cases opened after the handover.', true],
        ['Operator B sees', 'Cases, promises and portal events from 12 March 2026 onward. Not A’s history.', true],
        ['Audit & compliance see', 'The whole history, with the effective dates that separate the two relationships.', false]
      ] : [
        ['Operator A sees', 'All cases, promises and portal events for the aircraft.', true],
        ['Operator B sees', 'Nothing yet — no relationship exists until the handover is signed.', false],
        ['Audit & compliance see', 'The same history through the relationship dates.', false]
      ];
      grid.innerHTML = cards.map(function (c) {
        return '<div class="hand' + (c[2] ? ' cur' : '') + '"><h5>' + c[0] + '</h5><p>' + c[1] + '</p></div>';
      }).join('');
    }
    $('#handoverBtn').addEventListener('click', function () { handed = !handed; renderHandover(); });
    renderHandover();

    select(current);
    fit();
  }

  /* ------------------------------------------------------------ decision fork */
  function initFork() {
    var box = $('#ex-fork');
    if (!box) return;
    var factsEl = $('#forkFacts'), futEl = $('#forkFutures'), panel = $('#forkPanel'), svg = $('#forkSvg'), fork = $('#fork');
    if (!factsEl || !futEl || !panel || !svg || !fork) return;

    factsEl.innerHTML = DATA.facts.map(function (f) {
      return '<li class="fact" data-fact="' + f.id + '"><span class="fd" aria-hidden="true"></span><span><span class="ft">' + f.text + '</span><span class="fk">' + f.kind + '</span></span></li>';
    }).join('');
    futEl.innerHTML = DATA.futures.map(function (f) {
      return '<button class="fut" type="button" data-future="' + f.id + '" aria-pressed="false"><span class="fu">' + f.code + '</span><span class="ft">' + f.name + '</span><span class="fs">' + f.sub + '</span></button>';
    }).join('');

    var ids = DATA.futures.map(function (f) { return f.id; });
    var current = store.get('fork', ids[0]);
    if (ids.indexOf(current) < 0) current = ids[0];
    function fut(id) { return DATA.futures.filter(function (f) { return f.id === id; })[0]; }

    function render() {
      var f = fut(current);
      box.style.setProperty('--fc', f.color);
      $$('.fact', factsEl).forEach(function (li) {
        var id = li.getAttribute('data-fact');
        var direct = f.direct.indexOf(id) >= 0;
        var indirect = f.indirect.indexOf(id) >= 0;
        li.classList.toggle('lit', direct || indirect);
        li.classList.toggle('lit-direct', direct);
        li.classList.toggle('lit-indirect', !direct && indirect);
        li.classList.toggle('muted', !direct && !indirect);
      });
      $$('.fut', futEl).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-future') === current)); });
      panel.innerHTML =
        '<div class="fpTop"><span class="tag" style="color:var(--fc);border-color:currentColor">Chosen start · ' + f.code + '</span><span class="mut mono" style="font-size:11px">' + f.direct.length + ' direct · ' + f.indirect.length + ' indirect facts lit</span></div>' +
        '<h3>' + f.name + '</h3>' +
        '<div class="fgrid">' +
          '<div class="fp"><h4>What 90 days would tell us</h4><p>' + f.learn + '</p></div>' +
          '<div class="fp"><h4>What has to be true</h4><p>' + f.true + '</p></div>' +
          '<div class="fp"><h4>Strongest counterargument</h4><p>' + f.counter + '</p></div>' +
          '<div class="fp"><h4>The deciding test</h4><p>' + f.test + '</p></div>' +
          '<div class="fp flip"><h4>What would change the start</h4><p>' + f.flip + '</p></div>' +
        '</div>';
    }

    function draw(pulse) {
      var host = fork.getBoundingClientRect();
      svg.setAttribute('width', String(Math.max(0, Math.round(host.width))));
      svg.setAttribute('height', String(Math.max(0, Math.round(host.height))));
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      if (!host.width || !host.height) return;
      var f = fut(current);
      var node = $('#forkNow .fnode') || $('#forkNow');
      var nr = node.getBoundingClientRect();
      var nx = nr.left - host.left + nr.width / 2;
      var ny = nr.top - host.top + nr.height / 2;
      var horiz = window.innerWidth > 920;
      var ns = 'http://www.w3.org/2000/svg';

      var lit = [];
      DATA.facts.forEach(function (fact) {
        var direct = f.direct.indexOf(fact.id) >= 0;
        var indirect = f.indirect.indexOf(fact.id) >= 0;
        if (!direct && !indirect) return;
        var li = factsEl.querySelector('.fact[data-fact="' + fact.id + '"]');
        if (!li) return;
        var r = li.getBoundingClientRect();
        lit.push({ li: li, r: r, direct: direct });
      });
      var futs = $$('.fut', futEl).filter(function (b) { return b.getAttribute('data-future') === current; });
      if (!futs.length) return;
      var tr = futs[0].getBoundingClientRect();
      var TX = (horiz ? tr.left : tr.left + tr.width / 2) - host.left;
      var TY = (horiz ? tr.top + Math.min(tr.height, 46) / 2 : tr.top + 2) - host.top;

      var segments = [];

      if (horiz) {
        /* a vertical "now" spine: facts feed it with short tributaries, then one path runs to the chosen pilot */
        var fr = factsEl.getBoundingClientRect();
        var yTop = fr.top - host.top + 2;
        var yBot = fr.bottom - host.top - 2;
        lit.forEach(function (item) {
          var Fx = item.r.right - host.left;
          var Fy = item.r.top - host.top + item.r.height / 2;
          var d = 'M' + Fx.toFixed(1) + ' ' + Fy.toFixed(1) +
            ' C' + (Fx + 18).toFixed(1) + ' ' + Fy.toFixed(1) + ' ' + (nx - 18).toFixed(1) + ' ' + Fy.toFixed(1) + ' ' + nx.toFixed(1) + ' ' + Fy.toFixed(1);
          segments.push({ d: d, direct: item.direct, main: false });
        });
        /* the chosen path: from the node centre to the selected future */
        segments.push({ d: 'M' + nx.toFixed(1) + ' ' + ny.toFixed(1) + ' C' + (nx + 26).toFixed(1) + ' ' + ny.toFixed(1) + ' ' + (TX - 26).toFixed(1) + ' ' + TY.toFixed(1) + ' ' + TX.toFixed(1) + ' ' + TY.toFixed(1), direct: true, main: true });
        /* spine, broken behind the hub so the "now" labels never sit on a line */
        var nowR = $('#forkNow').getBoundingClientRect();
        var hubTop = nowR.top - host.top - 4, hubBot = nowR.bottom - host.top + 4;
        [ [yTop, Math.max(yTop, Math.min(hubTop, yBot))], [Math.min(yBot, Math.max(hubBot, yTop)), yBot] ].forEach(function (span) {
          if (span[1] - span[0] < 4) return;
          var spine = document.createElementNS(ns, 'path');
          spine.setAttribute('d', 'M' + nx.toFixed(1) + ' ' + span[0].toFixed(1) + ' V' + span[1].toFixed(1));
          spine.setAttribute('fill', 'none');
          spine.setAttribute('stroke', '#F5C05A');
          spine.setAttribute('stroke-opacity', '0.5');
          spine.setAttribute('stroke-width', '1.3');
          svg.appendChild(spine);
        });
        /* junction dots where tributaries meet the spine, and one at the chosen pilot */
        lit.forEach(function (item) {
          var Fy = item.r.top - host.top + item.r.height / 2;
          var jd = document.createElementNS(ns, 'circle');
          jd.setAttribute('cx', nx.toFixed(1)); jd.setAttribute('cy', Fy.toFixed(1)); jd.setAttribute('r', '2.6');
          jd.setAttribute('fill', f.color);
          svg.appendChild(jd);
        });
        var td = document.createElementNS(ns, 'circle');
        td.setAttribute('cx', TX.toFixed(1)); td.setAttribute('cy', TY.toFixed(1)); td.setAttribute('r', '3.2');
        td.setAttribute('fill', f.color);
        svg.appendChild(td);
      } else {
        /* vertical layout: the lit cards carry the fact-level signal; one path runs from the evidence list through "now" to the chosen pilot */
        var fr2 = factsEl.getBoundingClientRect();
        var vTop = fr2.bottom - host.top + 2;
        var vSeg = function (x1, y1, x2, y2) {
          var cy1 = y1 + (y2 - y1) * 0.5, cy2 = y2 - (y2 - y1) * 0.25;
          return 'C' + x1.toFixed(1) + ' ' + cy1.toFixed(1) + ' ' + x2.toFixed(1) + ' ' + cy2.toFixed(1) + ' ' + x2.toFixed(1) + ' ' + y2.toFixed(1);
        };
        segments.push({ d: 'M' + nx.toFixed(1) + ' ' + vTop.toFixed(1) + ' ' + vSeg(nx, vTop, nx, ny), direct: true, main: true });
      }

      segments.forEach(function (s) {
        var p = document.createElementNS(ns, 'path');
        p.setAttribute('d', s.d);
        p.setAttribute('fill', 'none');
        p.setAttribute('stroke', f.color);
        p.setAttribute('stroke-width', s.main ? '2.6' : (s.direct ? '1.9' : '1.4'));
        p.setAttribute('stroke-opacity', s.main ? '1' : (s.direct ? '0.95' : '0.72'));
        p.setAttribute('stroke-linecap', 'round');
        if (!s.direct) p.setAttribute('stroke-dasharray', '3 7');
        svg.appendChild(p);
        if (pulse && !reduceMotion) {
          var q = document.createElementNS(ns, 'path');
          q.setAttribute('d', s.d);
          q.setAttribute('class', 'forkPulse');
          q.setAttribute('fill', 'none');
          q.setAttribute('stroke', f.color);
          q.setAttribute('stroke-width', s.main ? '3' : '2.6');
          q.setAttribute('stroke-linecap', 'round');
          svg.appendChild(q);
        }
      });
      /* node ring */
      var c = document.createElementNS(ns, 'circle');
      c.setAttribute('cx', nx.toFixed(1)); c.setAttribute('cy', ny.toFixed(1)); c.setAttribute('r', '18');
      c.setAttribute('fill', 'none'); c.setAttribute('stroke', f.color); c.setAttribute('stroke-opacity', '0.6');
      c.setAttribute('stroke-width', '1.5');
      svg.appendChild(c);
      if (pulse && !reduceMotion) {
        window.setTimeout(function () {
          $$('.forkPulse', svg).forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
        }, 950);
      }
    }

    var drawTimer = 0;
    function scheduleDraw(pulse, later) {
      if (!later) { draw(pulse); return; }
      window.clearTimeout(drawTimer);
      drawTimer = window.setTimeout(function () { draw(false); }, 120);
    }
    futEl.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button[data-future]') : null;
      if (!b) return;
      current = b.getAttribute('data-future');
      store.set('fork', current);
      render();
      scheduleDraw(true, false);
    });
    window.addEventListener('resize', function () { scheduleDraw(false, true); });
    if (window.matchMedia) {
      var mqFork = window.matchMedia('(min-width: 921px)');
      if (mqFork.addEventListener) mqFork.addEventListener('change', function () { scheduleDraw(false, false); });
      else if (mqFork.addListener) mqFork.addListener(function () { scheduleDraw(false, false); });
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { scheduleDraw(false, true); });
    if (window.ResizeObserver) {
      var lastW = 0, lastH = 0;
      var ro = new ResizeObserver(function () {
        var r = fork.getBoundingClientRect();
        if (Math.abs(r.width - lastW) < 1 && Math.abs(r.height - lastH) < 1) return;
        lastW = r.width; lastH = r.height;
        scheduleDraw(false, true);
      });
      ro.observe(fork);
    }

    render();
    scheduleDraw(false, false);
  }

  /* ------------------------------------------------------------ AI evaluation */
  function initAI() {
    var grid = $('#aiGrid');
    if (!grid || typeof DATA === 'undefined' || !DATA.ai) return;
    var flags = $('#aiFlags'), ruleBtns = $$('#aiRule button');
    var curRule = store.get('airule', 'model');
    if (curRule !== 'model' && curRule !== 'rule') curRule = 'model';

    var cells = [];
    for (var i = 0; i < DATA.ai.n; i++) {
      var c = document.createElement('span');
      c.className = 'cell';
      grid.appendChild(c);
      cells.push(c);
    }
    var miss = {};
    DATA.ai.misses.forEach(function (m) { miss[m] = true; });
    function hitsFor(order, k) {
      var flagged = {};
      order.slice(0, k).forEach(function (i) { flagged[i] = true; });
      var hits = 0;
      DATA.ai.misses.forEach(function (i) { if (flagged[i]) hits++; });
      return { flagged: flagged, hits: hits };
    }
    function update() {
      var k = +flags.value;
      $('#aiFlagsOut').textContent = String(k);
      ruleBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-airule') === curRule)); });
      var order = curRule === 'model' ? DATA.ai.modelOrder : DATA.ai.ruleOrder;
      var res = hitsFor(order, k);
      cells.forEach(function (cell, i) {
        cell.className = 'cell ' + (res.flagged[i] ? 'flagged' : 'unflagged') + (miss[i] ? ' miss' : ' ok');
      });
      var total = DATA.ai.misses.length;
      var fp = k - res.hits;
      $('#aiHits').textContent = res.hits + ' of ' + total;
      $('#aiFp').textContent = String(fp);
      $('#aiMissed').textContent = String(total - res.hits);
      var other = curRule === 'model' ? DATA.ai.ruleOrder : DATA.ai.modelOrder;
      var oHits = hitsFor(other, k).hits;
      var v;
      if (curRule === 'model') {
        if (res.hits > oHits) v = 'At ' + k + ' flags a day, the model catches <b>' + res.hits + ' of ' + total + '</b> missed updates against <b>' + oHits + '</b> for the oldest-first rule. Worth a silent trial — not proof.';
        else if (res.hits === oHits) v = 'At ' + k + ' flags a day, the model catches <b>' + res.hits + '</b> — no better than the oldest-first rule. It has not earned a trial here.';
        else v = 'At ' + k + ' flags a day, the model catches <b>' + res.hits + '</b> against <b>' + oHits + '</b> for the oldest-first rule. Worse: retire it.';
      } else {
        v = 'The oldest-first rule catches <b>' + res.hits + ' of ' + total + '</b> at ' + k + ' flags a day. That is the bar the model has to clear — at the same workload, not in a slide.';
      }
      $('#aiVerdict').innerHTML = v;
      store.set('aiflags', k);
    }
    ruleBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        curRule = b.getAttribute('data-airule');
        store.set('airule', curRule);
        update();
      });
    });
    var saved = +store.get('aiflags', 10);
    flags.value = String(Math.max(4, Math.min(20, isFinite(saved) ? saved : 10)));
    flags.addEventListener('input', update);
    update();
  }

  function init() {
    initHeader();
    initScroll();
    initScoreboard();
    initMixDemo();
    initMoves();
    initJourney();
    initCalc();
    initBreak();
    initModel();
    initFork();
    initAI();
    document.documentElement.setAttribute('data-ready', 'true');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

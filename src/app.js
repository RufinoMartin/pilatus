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
    var ids = ["top", "brief", "case", "status", "journey", "measure", "record", "value", "days", "predict", "limits", "sources"];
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
      s += 'Separately, assuming ' + calls + ' net calls avoided (not derived from cases) at ' + mins + ' minutes each release ' + (calls * mins) + ' minutes; after ' + extra + ' minutes of extra adviser work, net capacity is <b>' + signed(net, 0, ' minutes') + '</b>.';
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
      const direction = (x,y) => y > x + 1e-8 ? 'rose' : y < x - 1e-8 ? 'fell' : 'held steady';
      $('#b1Verdict').textContent = `The case rate ${direction(rb,ra)} (${pct(rb,1)} → ${pct(ra,1)}); contacts per 100 cases ${direction(before,after)} (${num(before,1)} → ${num(after,1)}). Count actual contacts before claiming time back.`;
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
        v = 'The weighted rates coincide. Equal rates or equal weights can leave the overall rate unchanged at <b>' + pct(before, 1) + '</b>. Here the headline reflects the two case types.';
      }
      $('#b2Verdict').innerHTML = v;
    }
    [b2bm, b2am, b2s, b2c].forEach(function (i) { i.addEventListener('input', b2Update); });

    /* 3 · could this be luck? */
    var b3n = $('#b3N'), b3o = $('#b3Obs'), b3b = $('#b3Base');
    // Fisher lower tail conditional on the total number of chased cases.
    function choose(n,k) {
      if (k < 0 || k > n) return 0;
      let result = 1;
      for (let i=1; i<=Math.min(k,n-k); i++) result *= (n+1-i)/i;
      return result;
    }
    function fisher(k,n) {
      let sum = 0;
      for (let i=0; i<=k; i++) sum += choose(k+10,i)*choose(n+30-k,n-i);
      return Math.min(1,sum/choose(n+40,n));
    }
    let sampled = false;
    function b3Update() {
      const n = +b3n.value;
      b3o.max = n;
      const k = +b3o.value, base = sampled ? 25 : +b3b.value;
      const tail = sampled ? fisher(k,n) : binomCdf(k,n,base/100);
      $('#known').setAttribute('aria-pressed',!sampled);
      $('#estimated').setAttribute('aria-pressed',sampled);
      b3b.closest('.slider').hidden = sampled;
      $('#b3NOut').textContent = n;
      $('#b3ObsOut').textContent = k;
      $('#b3BaseOut').textContent = base+'%';
      $('#b3Tail').textContent = tail<.001 ? '< 0.1%' : (tail*100).toFixed(1)+'%';
      $('#b3TailSub').textContent = sampled ? 'Fisher · equal rates, fixed margins' : 'Binomial · known rate '+base+'%';
      $('#b3ObsRate').textContent = pct(100*k/n,1);
      $('#b3ObsRate').parentNode.querySelector('.rs').textContent = `${k} of ${n} cases`;
      const gap = 100*k-base*n;
      $('#b3Verdict').textContent = `Observed rate ${gap>0?'above':gap<0?'below':'equal to'} ${base}%. ` +
        (gap>=0 ? 'There is no observed reduction. This one-sided test only looks for decreases.' : 'This is a probability of data under the null, not the probability the pilot worked.') +
        ' Both methods assume independent cases. Neither controls case mix, repeated operators or assignment bias.';
    }
    for (const id of ['known','estimated']) $('#'+id).onclick = () => {sampled=id==='estimated';b3Update();};
    [b3n,b3o,b3b].forEach(i=>i.addEventListener('input',b3Update));
    function coverage() {
      const omitted=+$('#omit').value, log=60-omitted;
      $('#omitOut').textContent=omitted;
      $('#reported').textContent=pct(4800/log,1);
      $('#coverage').textContent=pct(100*log/60,1);
      $('#coverageVerdict').textContent=`48 of ${log} recorded promises kept. Only ${log} of 60 required commitments are visible. ${omitted?'The apparent gain comes entirely from omissions.':'All due updates are visible.'}`;
    }
    $('#omit').oninput=coverage;
    coverage(); b1Update(); b2Update(); b3Update();
  }

  /* ------------------------------------------------------------ data model */
  function initModel() {
    var svg = $('#modelSvg');
    if (!svg || typeof DATA === 'undefined') return;

    const tables = new Map(DATA.entities.map(e=>[e.id,e]));
    const joins = new Map(DATA.relations.map((r,i)=>['link'+i,r]));
    const selector = $('#schemaPick'), inspector = $('#modelInspector');
    let current=store.get('entity','case');
    const parts=['<title id="modelSvgTitle">Case-linked service model</title><desc id="modelSvgDesc">Select a table or a relationship. The same choices appear above the diagram.</desc>'];
    for(const e of tables.values()) selector.add(new Option(e.id,e.id));
    for(const [id,r] of joins){
      const label=`${r.parent}.${r.key} → ${r.child}.${r.key}`;
      selector.add(new Option(label,id));
      parts.push(`<g class="edge" tabindex="0" role="button" data-pick="${id}" aria-label="${label}"><title>${label}</title><path class="rel" d="${r.path}"/><path class="hitLine" d="${r.path}"/></g>`);
    }
    for(const e of tables.values()) {
      parts.push(`<g class="ent" role="button" tabindex="0" transform="translate(${e.x} ${e.y})" data-pick="${e.id}" data-entity="${e.id}" aria-label="${e.id}"><title>${e.summary}</title><rect width="244" height="156" rx="6"/><text class="etitle" x="12" y="23">${e.id}</text>`);
      e.fields.forEach(([key,type],i)=>parts.push(`<text data-field="${key}" class="efield" x="12" y="${46+i*19}">${i?'·':'●'} ${key}</text><text class="ehead" x="231" y="${46+i*19}" text-anchor="end">${type}</text>`));
      parts.push('</g>');
    }
    parts.push('<g transform="translate(966 50)"><text class="etitle" y="0">C-27 / GUIDE</text><text y="30" class="efield">● Primary key</text><text y="52" class="efield">1 → n  Parent to children</text><text y="74" class="efield">Select a line to see scope.</text><text y="96" class="efield">A join grants no access.</text></g>');
    svg.innerHTML=parts.join('');
    $$('.edge',svg).forEach(g=>{
      const path=$('.rel',g),length=path.getTotalLength();
      for(const [offset,letter] of [[12,'1'],[length-12,'n']]){
        const p=path.getPointAtLength(offset);
        g.insertAdjacentHTML('beforeend',`<text class="rellabel" text-anchor="middle" x="${p.x}" y="${p.y+4}">${letter}</text>`);
      }
    });
    function select(id,row='') {
      if(!tables.has(id)&&!joins.has(id)) id='case';
      current=id;selector.value=id;store.set('entity',id);
      const rel=joins.get(id);
      $$('[data-pick]',svg).forEach(g=>{
        const key=g.dataset.pick, edge=joins.get(key);
        g.setAttribute('aria-pressed',key===id);
        g.classList.toggle('linked',!!edge && [edge.child,edge.parent].includes(id));
        $$('[data-field]',g).forEach(t=>t.classList.toggle('joinKey',!!rel && [rel.parent,rel.child].includes(key) && t.dataset.field===rel.key));
      });
      if(rel){
        const {parent,child,key,optional}=rel;
        inspector.innerHTML=`<p class="ik">Relationship · ${optional?'optional':'required'} reference</p><h3>${parent} → ${child}</h3>
        <p class="formula">${parent}.${key} → ${child}.${key}</p><p>One ${parent} can have 0…n ${child} rows. A child links to ${optional?'zero or one parent. The initial enquiry has no promise.':'exactly one parent.'}</p><h4>Illustrative keys</h4><p>${tables.get(parent).example} → ${tables.get(child).example}</p><p class="brk">${tables.get(child).rule} This link does not imply filter direction or grant access.</p>`;
      }else{
        const e=tables.get(id);
        inspector.innerHTML=`<p class="ik">Table · proposed grain</p><h3>${e.id}</h3><p>${e.summary}</p><h4>Fields · primary key first</h4><div class="fields">${e.fields.map(([key,type],i)=>`<span class="f ${i?'':'pk'}">${key} · ${type}</span>`).join('')}</div><h4>${row?'Selected row · C-27':'Illustrative example'}</h4><p id="rowExample"></p><p class="brk">${e.rule}</p>${row?'<div class="next"><a href="#trace">← Back to the records</a><a href="#model-explorer">View in the diagram ↑</a></div>':''}`;
        $('#rowExample').textContent=row||e.example;
      }
    }
    selector.onchange=()=>select(selector.value);
    $('#traceRows').onclick=event=>{
      const a=event.target.closest('[data-inspect]');
      if(a) select(a.dataset.inspect,[...a.closest('tr').cells].slice(0,4).map(td=>td.textContent).join(' · '));
    };
    document.addEventListener('casechange',()=>select(current));
    function activate(e){
      const g=e.target.closest('[data-pick]');
      if(!g)return;
      e.preventDefault();select(g.dataset.pick);
    }
    svg.addEventListener('click',activate);
    svg.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')activate(e);});

    var scroll = $('#modelScroll'), stage = $('#modelStage');
    var zoom = 1, userZoom = false;
    var zoomLabel = $('#modelZoomLabel');
    function applyZoom(z, keepCentre) {
      z = Math.max(0.1, Math.min(2, z));
      var prev = zoom;
      zoom = z;

      stage.style.width = (1266 * z) + 'px';
      stage.style.height = (646 * z) + 'px';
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
      var z = Math.min(1, (scroll.clientWidth - 2) / 1266);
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
      if (e.button !== 0 || e.pointerType==='touch' || e.target.closest('[data-pick]')) return;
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
        ? '12 March · 12:00 UTC. B takes over 3107. A’s operating role ends at this instant. Case C-27 stays open. Who receives P16?'
        : 'Three days later · 12 March, 11:55 UTC. Case C-27 remains open. A further update P16 is due at 12:15 UTC, after the proposed transfer.';
      btn.setAttribute('aria-pressed',String(handed));
      btn.textContent=handed?'Rewind to before the transfer':'Transfer 3107 to Operator B';
      const cards=handed ? [
        ['A · prior operator','No new B case details. Historical commercial access depends on retained rights, not the serial number.',false],
        ['B · current operator','Provide only permitted technical history through the authorised channel. No automatic access to A’s correspondence.',true],
        ['HOLD · P16 recipient unresolved','Block automatic delivery. The service lead must verify the recipient, purpose and scope with the data owner. Keep 12:15 visible; record the review and never delay a safety escalation.',false]
      ] : [
        ['A · current operator','The verified operations desk can see its own case. Recheck permissions at send time.',true],
        ['B · pending','No access based on a future relationship.',false],
        ['Service lead','Retain the original case and deadline. Prepare a handover review before sending P16.',false]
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

    const conditions = {
      signal: [DATA.ai.modelOrder, 'Imagine that advisers juggling many deadlines often miss an update. Here, the model uses that clue well.'],
      simple: [[0,1,2,4,5,6,8,9,10,11,13,14,15,16,17,19,20,22,23,24,3,7,12,18,21,26,30,33,36,39,25,27,28,29,31,32,34,35,37,38], 'Imagine busy advisers have backup. The model puts their cases first, even though those customers hear back on time.'],
      drift: [[3,7,0,1,2,4,5,6,8,9,10,11,13,14,15,16,17,19,20,22,12,18,21,26,30,33,36,39,23,24,25,27,28,29,31,32,34,35,37,38], 'Imagine teams now share incoming work. The old model still gets the first two right. Compare 4, 10 and 20 checks to see when the simpler rule wins.']
    };
    let market=store.get('market','signal');
    if (!Object.hasOwn(conditions,market)) market='signal';
    $$('[data-market]').forEach(b=>b.onclick=()=>{market=b.dataset.market;store.set('market',market);update();});
    var cells = [];
    for (var i = 0; i < DATA.ai.n; i++) {
      var c = document.createElement('span');
      c.className = 'cell';
      grid.appendChild(c);
      cells.push(c);
    }
    // Trace one fixed promise across both lists without changing the order of the squares.
    const example = 12;
    cells[example].id = 'aiTrace';
    const ordinal = new Intl.PluralRules('en', {type:'ordinal'});
    function place(order) {
      const n = order.indexOf(example) + 1;
      return n + ({one:'st', two:'nd', few:'rd', other:'th'})[ordinal.select(n)];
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
      $$('[data-market]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.market===market));
      $('#marketNote').textContent=conditions[market][1];
      const prediction=conditions[market][0];
      var order = curRule === 'model' ? prediction : DATA.ai.ruleOrder;
      var res = hitsFor(order, k);
      cells.forEach(function (cell, i) {
        cell.className = 'cell ' + (res.flagged[i] ? 'flagged' : 'unflagged') + (miss[i] ? ' miss' : ' ok');
      });
      var total = DATA.ai.misses.length;
      var fp = k - res.hits;
      $('#aiHits').textContent = res.hits + ' of ' + total;
      $('#aiFp').textContent = String(fp);
      $('#aiMissed').textContent = String(total - res.hits);
      const m=hitsFor(prediction,k).hits, r=hitsFor(DATA.ai.ruleOrder,k).hits;
      const gap = Math.abs(m-r);
      const takeaway = m === r ? 'It’s a tie. Keep the simpler rule.' :
        `The model gives the team ${gap} ${m > r ? 'more' : 'fewer'} chance${gap === 1 ? '' : 's'} to step in.`;
      $('#aiVerdict').textContent = `With ${k} checks, the model finds ${m} of the ${total} missed updates. Oldest first finds ${r}. ${takeaway}`;
      $('#aiExample').textContent = `This customer heard back late or not at all. Their promise ranks ${place(prediction)} by risk and ${place(DATA.ai.ruleOrder)} by age. With ${k} checks, it’s ${res.flagged[example] ? 'on' : 'off'} your list.`;
      store.set('aiflags', k);
    }
    ruleBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        curRule = b.getAttribute('data-airule');
        store.set('airule', curRule);
        update();
      });
    });
    $('#aiReset').addEventListener('click', function () {
      market = 'signal';
      curRule = 'model';
      flags.value = flags.defaultValue;
      store.set('market', market);
      store.set('airule', curRule);
      update();
    });
    var saved = +store.get('aiflags', 10);
    flags.value = String(Math.max(4, Math.min(20, isFinite(saved) ? saved : 10)));
    flags.addEventListener('input', update);
    update();
  }

  // All branches share the same events through 14:50. Never infer a chase
  // from an overdue promise: it must be present as its own incoming row.
  function initCase() {
    const scenarios = {
      wait: {
        title:'Wait · the desk calls at 15:27',
        rows:[['I3','15:27','inbound status','Has the part shipped?'],['I4','15:35','operator update','No dispatch confirmation. Keep the backup option open.']],
        meaning:'The desk has to interrupt its planning to ask. The adviser handles a chase and a late reply. The actual availability of the aircraft is still unknown.'
      },
      update: {
        title:'Update · the desk hears at 14:55',
        rows:[['I3','14:55','operator update','Dispatch is not confirmed. I own the follow-up with Parts. Please keep your backup option open.']],
        meaning:'One proactive message gives the desk a basis for keeping a backup crew available. No chase appears in this example. Ask the operator whether the message actually helped.'
      },
      escalate: {
        title:'Escalate · the deadline passes in silence',
        rows:[['N2','14:52','internal','Shift lead asked to confirm ownership.'],['R1','14:57','revision','Internal target moved to 15:30. Original deadline retained.'],['I3','15:12','operator update','I have taken over the case. Dispatch remains unconfirmed.']],
        meaning:'The lead resolves ownership. The desk still waits beyond 15:00. No chase is recorded, but the original commitment was missed. Escalate and communicate in parallel when authorised.'
      }
    };
    const start=[['C-27','09:10','case','Parts enquiry · operator A · aircraft 3107'],['I1','09:10','inbound request','Can we plan tomorrow’s crews?'],['I2','09:35','outbound','Adviser accepts case and sets update time.'],['P15','09:35','promise','Update due by 15:00, Zurich time.','15:00'],['N1','13:40','internal','Dispatch not confirmed.']];
    const repeatButton=$('#repeatChase');
    const extraRows=[['P50','15:35','promise','Next update due by 15:50, Zurich time.','15:50'],
      ['I5','15:54','inbound status','Phone · Any confirmation yet?',null,'P50'],
      ['I6','15:59','inbound status','Email · We need an answer for scheduling.',null,'P50']];
    function render(id,extend=false) {
      const chosen=Object.hasOwn(scenarios,id) ? scenarios[id] : null;
      const repeat=id==='wait' && extend===true;
      repeatButton.hidden=id!=='wait';
      repeatButton.setAttribute('aria-pressed',repeat);
      repeatButton.textContent=repeat?'Return to the single chase':'What if they have to ask twice more?';
      $('#repeatNote').hidden=!repeat;
      store.set('repeat',repeat);
      store.set('decision',chosen?id:null);
      $$('[data-action]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.action===id));
      $('#caseAfter').hidden=!chosen;
      let totals='';
      if(chosen){
        const rows=[...start,...chosen.rows,...(repeat?extraRows:[])].map(([key,time,kind,note,due=null,ref])=>({
          key,caseId:'C-27',time,kind,note,due,
          promise:ref||(['operator update','revision','inbound status'].includes(kind)?'P15':null)}));
        const due=rows.filter(r=>r.due && r.due<='16:00');
        const kept=due.filter(r=>rows.some(x=>x.promise===r.key && x.kind==='operator update' && x.time<=r.due));
        const chases=rows.filter(r=>r.kind==='inbound status');
        totals=`${kept.length}/${due.length} · ${new Set(chases.map(r=>r.caseId)).size} · ${chases.length}`;
        $('#caseOutcome').innerHTML=`<h3>${chosen.title}</h3><blockquote>“${chosen.rows.at(-1)[3]}”</blockquote><p>${chosen.meaning}</p>`;
        $('#traceRows').innerHTML='<div class="tblwrap"><table class="tbl"><thead><tr><th>Row</th><th>Local</th><th>Event</th><th>Record · C-27</th><th>Inspect</th></tr></thead><tbody>'+rows.map(r=>{
          const table=r.due?'promise':r.kind==='revision'?'promise_revision':r.kind==='case'?'case':'interaction';
          return `<tr><td class="mono">${r.key}</td><td>${r.time}</td><td>${r.kind}</td><td>${r.note} ${r.promise?' · '+r.promise:''}</td><td><a href="#modelInspector" data-inspect="${table}">${table} →</a></td></tr>`;
        }).join('')+'</tbody></table></div>';
      } else {
        $('#caseOutcome').textContent='';
        $('#traceRows').innerHTML='<a href="#case">Choose what to do at 14:50 to reveal the records →</a>';
      }
      $('#caseTotals').textContent=totals;
      document.dispatchEvent(new Event('casechange'));
      const summary=chosen? `${chosen.title}. On time / due · chased cases · chase contacts: ${totals}` : 'C-27 is paused at 14:50.';
      $('#traceSummary').textContent=summary;
      $$('.contextCase').forEach(e=>{e.innerHTML=`<a href="${chosen?'#trace':'#case'}">C-27 · illustrative →</a> ${summary} ` +
        (e.closest('#predict')?'Would a warning at 14:50 have left enough time to act? The cohort below is separate.':'');});
    }
    $('#serviceLink').onclick=()=>$('#stageList [data-stage="service"]').click();
    $$('[data-action]').forEach(b=>b.onclick=()=>render(b.dataset.action));
    $('#rewind').onclick=()=>render(null);
    repeatButton.onclick=()=>render('wait',repeatButton.getAttribute('aria-pressed')!=='true');
    render(store.get('decision',null),store.get('repeat',false));
  }

  function initDecisions() {
    for(const kind of ['lens','horizon','conflict']){
      const buttons=$$(`[data-${kind}]`);
      function set(n){
        if(!Number.isInteger(n)||!buttons[n]) n=0;
        store.set(kind,n);
        buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===n));
        $$(`#${kind}Result [data-view]`).forEach((v,i)=>v.hidden=i!==n);
        if(kind==='horizon') {
          const count=[2,3,5,6][n];
          $$('#deps li').forEach((li,i)=>li.classList.toggle('needed',i<count));
          $('#depNote').textContent='Highlighted: capabilities to demonstrate by this horizon, not current maturity. Permission and an accountable owner are mandatory from day one. Cross-system use requires a fresh check.';
        }
      }
      buttons.forEach((b,i)=>b.onclick=()=>set(i));
      set(store.get(kind,0));
    }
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
    initDecisions();
    initCase();
    document.documentElement.setAttribute('data-ready', 'true');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
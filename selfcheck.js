// Self-check on parts/p06.html. Scores WHO-5, SWLS, the Cantril ladder and five
// PERMA-style items in the browser. Answers live only in localStorage under KEY;
// nothing is sent anywhere. A slider counts as answered once the reader touches it.
(function () {
  var KEY = 'happiness-selfcheck-v1';
  var SCALES = {
    who5: ['w1', 'w2', 'w3', 'w4', 'w5'],
    swls: ['s1', 's2', 's3', 's4', 's5'],
    ladder: ['c1', 'c2'],
    perma: ['pP', 'pE', 'pR', 'pM', 'pA']
  };
  var WHO_A = ['at no time', 'some of the time', 'less than half of the time', 'more than half of the time', 'most of the time', 'all of the time'];
  var SW_A = ['', 'strongly disagree', 'disagree', 'slightly disagree', 'neither', 'slightly agree', 'agree', 'strongly agree'];

  function init() {
    var form = document.getElementById('selfcheck');
    if (!form) return;
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    var sliders = [].slice.call(form.querySelectorAll('input[type=range]'));
    var defaults = {};
    sliders.forEach(function (s) { defaults[s.id] = s.value; });
    var answers = {};
    try { answers = JSON.parse(localStorage.getItem(KEY) || '{}').answers || {}; } catch (e) { answers = {}; }
    sliders.forEach(function (s) { if (answers[s.id] != null) s.value = answers[s.id]; });

    function store() {
      try {
        if (Object.keys(answers).length) localStorage.setItem(KEY, JSON.stringify({ answers: answers }));
        else localStorage.removeItem(KEY);
      } catch (e) {}
    }
    function val(id) { return +document.getElementById(id).value; }
    function done(scale) { return SCALES[scale].every(function (id) { return answers[id] != null; }); }
    function sum(scale) { return SCALES[scale].reduce(function (a, id) { return a + val(id); }, 0); }
    function label(s) {
      var v = +s.value;
      if (s.dataset.scale === 'who5') return v + ' · ' + WHO_A[v];
      if (s.dataset.scale === 'swls') return v + ' · ' + SW_A[v];
      return String(v);
    }
    function paint(s) {
      var o = form.querySelector('output[for=' + s.id + ']');
      if (answers[s.id] != null) { o.textContent = label(s); o.className = ''; s.classList.remove('untouched'); }
      else { o.textContent = 'not answered'; o.className = 'none'; s.classList.add('untouched'); }
    }
    function swlsBand(t) {
      return t >= 31 ? 'Extremely satisfied' : t >= 26 ? 'Satisfied' : t >= 21 ? 'Slightly satisfied' : t === 20 ? 'Neutral'
        : t >= 15 ? 'Slightly dissatisfied' : t >= 10 ? 'Dissatisfied' : 'Extremely dissatisfied';
    }
    function permaBand(v) { return v >= 9 ? 'very high' : v >= 8 ? 'high' : v >= 6.5 ? 'normal' : v >= 5 ? 'sub-optimal' : 'languishing'; }

    function compute() {
      var r = {};
      if (done('who5')) { var raw = sum('who5'); r.who5 = { raw: raw, pct: raw * 4 }; }
      if (done('swls')) { var t = sum('swls'); r.swls = { total: t, band: swlsBand(t) }; }
      if (done('ladder')) {
        var n = val('c1'), f = val('c2');
        r.ladder = { now: n, future: f, band: (n >= 7 && f >= 8) ? 'Thriving' : (n <= 4 && f <= 4) ? 'Suffering' : 'Struggling' };
      }
      if (done('perma')) { var p = {}; ['P', 'E', 'R', 'M', 'A'].forEach(function (k) { p[k] = val('p' + k); }); r.perma = p; }
      return r;
    }
    function axes(r) {
      var ev = [];
      if (r.swls) ev.push((r.swls.total - 5) / 30 * 100);
      if (r.ladder) ev.push(r.ladder.now * 10);
      return [
        { k: 'In the moment', v: r.perma ? r.perma.P * 10 : null },
        { k: 'Emotional health', v: r.who5 ? r.who5.pct : null },
        { k: 'Verdict', v: ev.length ? ev.reduce(function (a, b) { return a + b; }, 0) / ev.length : null },
        { k: 'Meaning', v: r.perma ? r.perma.M * 10 : null },
        { k: 'Engagement and achievement', v: r.perma ? (r.perma.E + r.perma.A) * 5 : null },
        { k: 'Relationships', v: r.perma ? r.perma.R * 10 : null }
      ];
    }
    function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
    function card(title, v, band, low, pending, cls) {
      return '<div class="score' + (v == null ? ' pending' : '') + (low ? ' low' : '') + (cls ? ' ' + cls : '') + '"><b>' + esc(title) + '</b><div class="v">' +
        esc(v == null ? pending : v) + '</div>' + (band ? '<div class="band">' + esc(band) + '</div>' : '') + '</div>';
    }
    function radar(ax) {
      var cx = 160, cy = 155, R = 105, n = ax.length, svg = '', i, pts = [];
      function pt(i, f) { var a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + Math.cos(a) * R * f, cy + Math.sin(a) * R * f]; }
      [0.25, 0.5, 0.75, 1].forEach(function (f) {
        var p = []; for (i = 0; i < n; i++) p.push(pt(i, f).map(function (x) { return x.toFixed(1); }).join(','));
        svg += '<polygon points="' + p.join(' ') + '" fill="none" stroke="var(--line)"/>';
      });
      for (i = 0; i < n; i++) {
        var e = pt(i, 1), l = pt(i, 1.16);
        svg += '<line x1="' + cx + '" y1="' + cy + '" x2="' + e[0].toFixed(1) + '" y2="' + e[1].toFixed(1) + '" stroke="var(--line)"/>';
        var anchor = Math.abs(l[0] - cx) < 5 ? 'middle' : (l[0] > cx ? 'start' : 'end');
        var words = ax[i].k.split(' ');
        var lines = words.length > 2 ? [words[0], words.slice(1).join(' ')] : [ax[i].k];
        var y = l[1] - (lines.length - 1) * 8 + (Math.abs(l[0] - cx) < 5 && l[1] > cy ? 10 : 4);
        svg += '<text x="' + l[0].toFixed(1) + '" y="' + y.toFixed(1) + '" text-anchor="' + anchor + '" font-size="14" fill="' +
          (ax[i].v == null ? 'var(--ink-dim)' : 'var(--ink)') + '" font-family="IBM Plex Sans,system-ui,sans-serif">' +
          lines.map(function (t, j) { return '<tspan x="' + l[0].toFixed(1) + '" dy="' + (j ? 16 : 0) + '">' + esc(t) + '</tspan>'; }).join('') + '</text>';
        if (ax[i].v != null) pts.push(pt(i, Math.max(0.02, ax[i].v / 100)));
      }
      if (ax.every(function (a) { return a.v != null; })) {
        svg += '<polygon points="' + pts.map(function (p) { return p.map(function (x) { return x.toFixed(1); }).join(','); }).join(' ') +
          '" fill="var(--def)" fill-opacity=".22" stroke="var(--def)" stroke-width="2"/>';
      }
      pts.forEach(function (p) { svg += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="4.5" fill="var(--def)"/>'; });
      if (!pts.length) svg += '<text x="' + cx + '" y="' + (cy + 5) + '" text-anchor="middle" font-size="14" fill="var(--ink-dim)" font-family="IBM Plex Sans,system-ui,sans-serif">answer a scale to see it here</text>';
      document.getElementById('radar').innerHTML = svg;
    }
    function render() {
      sliders.forEach(paint);
      var r = compute(), h = '';
      h += card('WHO-5 · 0 to 100', r.who5 ? r.who5.pct : null,
        r.who5 && (r.who5.pct < 50 ? 'Below 50, the suggested cut-off for poor well-being. Worth a talk with a doctor or counsellor.' : '50 or above: above the cut-off for poor well-being.'),
        r.who5 && r.who5.pct < 50, 'answer all 5');
      h += card('SWLS · 5 to 35', r.swls ? r.swls.total : null, r.swls && r.swls.band, false, 'answer all 5');
      h += card('Ladder · now / in 5 years', r.ladder ? r.ladder.now + ' / ' + r.ladder.future : null,
        r.ladder && ('Gallup band: ' + r.ladder.band), r.ladder && r.ladder.band === 'Suffering', 'answer both');
      h += card('PERMA-style · 0 to 10', r.perma ? ['P', 'E', 'R', 'M', 'A'].map(function (k) { return k + ' ' + r.perma[k]; }).join('  ') : null,
        r.perma && ('Rough guide: ' + ['P', 'E', 'R', 'M', 'A'].map(function (k) { return k + ' ' + permaBand(r.perma[k]); }).join(' · ')), false, 'answer all 5', 'small');
      document.getElementById('results').innerHTML = h;
      var ax = axes(r);
      radar(ax);
      document.getElementById('bars').innerHTML = ax.map(function (a) {
        return '<div class="bar' + (a.v == null ? ' na' : '') + '"><span>' + esc(a.k) + '</span><div class="trk"><div class="fill" style="width:' +
          (a.v == null ? 0 : a.v.toFixed(0)) + '%"></div></div><span class="n">' + (a.v == null ? '–' : Math.round(a.v)) + '</span></div>';
      }).join('');
      var c = Object.keys(answers).length;
      document.getElementById('stored').textContent = c
        ? c + ' answer' + (c === 1 ? '' : 's') + ' kept in this browser only.'
        : 'Nothing stored.';
    }
    function touch(s) { answers[s.id] = +s.value; store(); render(); }
    sliders.forEach(function (s) {
      s.addEventListener('input', function () { touch(s); });
      s.addEventListener('change', function () { touch(s); });
      // A click on the thumb at its starting value fires no input event; count it as an answer.
      s.addEventListener('pointerup', function () { touch(s); });
    });
    document.getElementById('clear').addEventListener('click', function () {
      answers = {};
      sliders.forEach(function (s) { s.value = defaults[s.id]; });
      store();
      render();
    });
    render();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

/*
 * Graphs for Amara's Data Desk (Grade 8 Unit 7), drawn as SVG.
 * Every graph has a text label for screen readers. Load after common.js.
 *   scatter   a scatter plot, with an optional line of best fit, a ringed point and letter labels
 *   bars      a bar graph; the vertical axis can start above 0 (for misleading-graph questions)
 *   hist      a histogram (bars touch, equal intervals)
 */
(function () {
  'use strict';
  var U = window.U7, esc = U.esc, f = U.fmt;

  function n1(v) { return +v.toFixed(1); }
  function txt(x, y, s, anchor, cls, extra) {
    return '<text class="' + (cls || 'dnl-text') + '" x="' + n1(x) + '" y="' + n1(y) + '" text-anchor="' + (anchor || 'middle') + '"' + (extra || '') + '>' + esc(s) + '</text>';
  }
  function line(x1, y1, x2, y2, cls) {
    return '<line class="' + (cls || 'axis') + '" x1="' + n1(x1) + '" y1="' + n1(y1) + '" x2="' + n1(x2) + '" y2="' + n1(y2) + '"/>';
  }
  /** A tidy gap between ticks: 1, 2, 5, 10, 20, 50 … */
  function niceStep(span, target) {
    var raw = span / (target || 5), p = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10)), m = raw / p;
    return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p;
  }
  function range(vals, o, key) {
    var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
    var step = o[key + 'step'] || niceStep((hi - lo) || 1, 5);
    var min = o[key + 'min'] != null ? o[key + 'min'] : Math.floor(lo / step) * step;
    var max = o[key + 'max'] != null ? o[key + 'max'] : Math.ceil(hi / step) * step;
    if (max === min) max = min + step;
    return { min: min, max: max, step: step };
  }
  function wrap(w, h, body, label, caption) {
    return '<figure class="dnl graph"><svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(label) + '">' + body +
      '</svg>' + (caption ? '<figcaption>' + caption + '</figcaption>' : '') + '</figure>';
  }

  /**
   * points = [[x, y], …]
   * o = { xlabel, ylabel, title, xmin, xmax, xstep, ymin, ymax, ystep,
   *       line: [[x1, y1], [x2, y2]] (dashed line of best fit), ring: index, labels: ['A', 'B', …] }
   */
  function scatter(points, o) {
    o = o || {};
    var W = 400, H = 300, L = 62, R = 384, T = 16, B = 240;
    var xr = range(points.map(function (p) { return p[0]; }), o, 'x');
    var yr = range(points.map(function (p) { return p[1]; }), o, 'y');
    function X(x) { return L + (x - xr.min) / (xr.max - xr.min) * (R - L); }
    function Y(y) { return B - (y - yr.min) / (yr.max - yr.min) * (B - T); }
    var s = '', v;
    for (v = xr.min; v <= xr.max + 1e-9; v = U.clean(v + xr.step)) {
      s += line(X(v), T, X(v), B, 'grid') + txt(X(v), B + 18, f(v));
    }
    for (v = yr.min; v <= yr.max + 1e-9; v = U.clean(v + yr.step)) {
      s += line(L, Y(v), R, Y(v), 'grid') + txt(L - 8, Y(v) + 5, f(v), 'end');
    }
    s += line(L, B, R, B) + line(L, B, L, T);
    s += txt((L + R) / 2, H - 12, o.xlabel || 'x', 'middle', 'fig-axis-name');
    s += txt(16, (T + B) / 2, o.ylabel || 'y', 'middle', 'fig-axis-name', ' transform="rotate(-90 16 ' + n1((T + B) / 2) + ')"');
    if (o.line) {
      var a = o.line[0], b = o.line[1], m = (b[1] - a[1]) / (b[0] - a[0]);
      var xa = xr.min, xb = xr.max;
      var ya = a[1] + m * (xa - a[0]), yb = a[1] + m * (xb - a[0]);
      // keep the line inside the grid
      if (ya > yr.max) { xa = a[0] + (yr.max - a[1]) / m; ya = yr.max; } else if (ya < yr.min) { xa = a[0] + (yr.min - a[1]) / m; ya = yr.min; }
      if (yb > yr.max) { xb = a[0] + (yr.max - a[1]) / m; yb = yr.max; } else if (yb < yr.min) { xb = a[0] + (yr.min - a[1]) / m; yb = yr.min; }
      s += line(X(xa), Y(ya), X(xb), Y(yb), 'fig-line dashed');
    }
    points.forEach(function (p, i) {
      s += '<circle class="dot" cx="' + n1(X(p[0])) + '" cy="' + n1(Y(p[1])) + '" r="5.5"/>';
      if (o.ring === i) s += '<circle class="fig-mark" cx="' + n1(X(p[0])) + '" cy="' + n1(Y(p[1])) + '" r="12"/>';
      if (o.labels && o.labels[i]) s += txt(X(p[0]) + 10, Y(p[1]) - 9, o.labels[i], 'start', 'dot-label');
    });
    var label = (o.title ? o.title + '. ' : '') + 'Scatter plot of ' + (o.ylabel || 'y') + ' against ' + (o.xlabel || 'x') + ' with points ' +
      points.map(function (p, i) { return (o.labels && o.labels[i] ? o.labels[i] + ' ' : '') + '(' + f(p[0]) + ', ' + f(p[1]) + ')'; }).join(', ') +
      (o.line ? '. A dashed line of best fit goes through (' + f(o.line[0][0]) + ', ' + f(o.line[0][1]) + ') and (' + f(o.line[1][0]) + ', ' + f(o.line[1][1]) + ')' : '') + '.';
    return wrap(W, H, s, label, o.title || '');
  }

  /**
   * cats = ['Our school', 'Rival school'], vals = [75, 81]
   * o = { ylabel, title, start (where the vertical axis starts; 0 if left out), max, step }
   */
  function bars(cats, vals, o) {
    o = o || {};
    var W = 400, H = 280, L = 62, R = 384, T = 16, B = 226;
    var start = o.start || 0, hi = Math.max.apply(null, vals);
    var step = o.step || niceStep(hi - start, 5);
    var max = o.max || Math.ceil(hi / step) * step;
    if (max <= hi) max = U.clean(max + step);
    function Y(y) { return B - (y - start) / (max - start) * (B - T); }
    var s = '', v;
    for (v = start; v <= max + 1e-9; v = U.clean(v + step)) s += line(L, Y(v), R, Y(v), 'grid') + txt(L - 8, Y(v) + 5, f(v), 'end');
    var slot = (R - L) / cats.length, bw = Math.min(70, slot * 0.6);
    cats.forEach(function (c, i) {
      var cx = L + slot * (i + 0.5);
      s += '<rect class="fig-shape" x="' + n1(cx - bw / 2) + '" y="' + n1(Y(vals[i])) + '" width="' + n1(bw) + '" height="' + n1(B - Y(vals[i])) + '"/>';
      s += txt(cx, B + 18, c);
    });
    s += line(L, B, R, B) + line(L, B, L, T);
    s += txt(16, (T + B) / 2, o.ylabel || '', 'middle', 'fig-axis-name', ' transform="rotate(-90 16 ' + n1((T + B) / 2) + ')"');
    var label = (o.title ? o.title + '. ' : '') + 'Bar graph. The vertical axis starts at ' + f(start) + '. ' +
      cats.map(function (c, i) { return c + ': ' + f(vals[i]); }).join(', ') + '.';
    return wrap(W, H, s, label, o.title || '');
  }

  /** labels = ['6 to 7', '7 to 8', …] (intervals), counts = [2, 5, …]; o = { xlabel, title } */
  function hist(labels, counts, o) {
    o = o || {};
    var W = 400, H = 290, L = 52, R = 384, T = 16, B = 228;
    var hi = Math.max.apply(null, counts), step = hi > 10 ? 2 : 1, max = Math.ceil((hi + 1) / step) * step;
    function Y(y) { return B - y / max * (B - T); }
    var s = '', v;
    for (v = 0; v <= max; v += step) s += line(L, Y(v), R, Y(v), 'grid') + txt(L - 8, Y(v) + 5, f(v), 'end');
    var bw = (R - L) / labels.length;
    labels.forEach(function (lb, i) {
      var x = L + bw * i;
      s += '<rect class="fig-shape" x="' + n1(x) + '" y="' + n1(Y(counts[i])) + '" width="' + n1(bw) + '" height="' + n1(B - Y(counts[i])) + '"/>';
      s += txt(x + bw / 2, B + 18, lb, 'middle', 'fig-num');
    });
    s += line(L, B, R, B) + line(L, B, L, T);
    s += txt((L + R) / 2, H - 14, o.xlabel || '', 'middle', 'fig-axis-name');
    s += txt(14, (T + B) / 2, 'Number of students', 'middle', 'fig-axis-name', ' transform="rotate(-90 14 ' + n1((T + B) / 2) + ')"');
    var label = (o.title ? o.title + '. ' : '') + 'Histogram. ' + labels.map(function (lb, i) { return lb + ': ' + counts[i]; }).join(', ') + '.';
    return wrap(W, H, s, label, o.title || '');
  }

  U.fig = { scatter: scatter, bars: bars, hist: hist, niceStep: niceStep };
})();

/*
 * Trend Spotter (Lesson 3: describing relationships, D1.5)
 * Key move: describe the direction (positive, negative or none) and the strength (strong: close to a line; weak: a loose cloud),
 * name any outlier, and use the line of best fit to predict. A relationship does not prove cause.
 * Traps: mixing up direction and strength, reading the wrong axis, saying the data proves one thing causes another.
 */
(function () {
  'use strict';
  var U = window.U7, f = U.fmt;

  function corr(pts) {
    var n = pts.length, mx = 0, my = 0;
    pts.forEach(function (p) { mx += p[0] / n; my += p[1] / n; });
    var sxy = 0, sxx = 0, syy = 0;
    pts.forEach(function (p) { sxy += (p[0] - mx) * (p[1] - my); sxx += (p[0] - mx) * (p[0] - mx); syy += (p[1] - my) * (p[1] - my); });
    return sxx && syy ? sxy / Math.sqrt(sxx * syy) : 0;
  }
  var KINDS = ['Strong positive', 'Weak positive', 'Strong negative', 'Weak negative', 'No relationship'];
  var CTX = [['Hours of practice', 'Free throws made', 2, 4], ['Height (cm)', 'Arm span (cm)', 1, 0], ['Temperature (°C)', 'Hot chocolates sold', 3, 10]];

  function cloud(kind) {
    for (var t = 0; t < 400; t++) {
      var pts = [], used = {};
      while (pts.length < 10) {
        var x = U.randInt(1, 12), y;
        if (kind === 4) y = U.randInt(3, 25);
        else {
          var slope = kind < 2 ? 1.6 : -1.6, base = kind < 2 ? 4 : 24, noise = kind % 2 === 0 ? 1.5 : 6;
          y = Math.round(base + slope * x + (Math.random() * 2 - 1) * noise);
        }
        if (y < 0 || y > 28 || used[x + ',' + y]) continue;
        used[x + ',' + y] = 1; pts.push([x, y]);
      }
      var r = corr(pts), a = Math.abs(r);
      var ok = kind === 4 ? a < 0.2 : (kind % 2 === 0 ? a > 0.9 : a > 0.35 && a < 0.65) && (kind < 2 ? r > 0 : r < 0);
      if (ok) return pts;
    }
    return null;
  }

  function describeQ(name) {
    var kind = U.randInt(0, 4), pts = cloud(kind);
    if (!pts) { kind = 0; pts = cloud(0); }
    return new U.Q({
      prompt: name + ' made this scatter plot. Describe the relationship.',
      before: U.fig.scatter(pts, { xlabel: 'Variable A', ylabel: 'Variable B', xmin: 0, xmax: 12, xstep: 2, ymin: 0, ymax: 30, ystep: 5 }),
      fields: [{ label: 'The relationship is', kind: 'choice', options: KINDS, answer: kind,
        mistakes: [{ test: function (v) { return kind < 4 && v < 4 && Math.floor(v / 2) === Math.floor(kind / 2); }, msg: 'The direction is right. Now the strength: are the points close to a line (strong) or a loose cloud (weak)?' },
          { test: function (v) { return kind < 4 && v < 4 && v % 2 === kind % 2; }, msg: 'The strength is right. Now the direction: as A goes up, does B go up (positive) or down (negative)?' },
          { test: function () { return true; }, msg: 'Look for a trend first: up to the right is positive, down to the right is negative, no pattern is none.' }] }],
      success: KINDS[kind] + '.',
      hint: '<p>Direction: as you move right, do the points go up, down, or neither? Strength: are they close to a straight line, or spread out?</p>',
      solution: '<p>' + (kind === 4 ? 'There is no up or down pattern: <strong>no relationship</strong>.' :
        'The points go ' + (kind < 2 ? 'up' : 'down') + ' to the right (' + (kind < 2 ? 'positive' : 'negative') + ') and are ' +
        (kind % 2 === 0 ? 'close to a line (strong)' : 'a loose cloud (weak)') + ': <strong>' + KINDS[kind].toLowerCase() + '</strong>.') + '</p>'
    });
  }

  function outlierQ(name) {
    var c = U.pick(CTX), pts = cloud(0).map(function (p) { return [p[0], p[1]]; });
    var k = U.randInt(2, 7);
    pts[k] = [pts[k][0], pts[k][1] > 14 ? Math.max(0, pts[k][1] - 15) : pts[k][1] + 15];
    var others = U.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(function (i) { return i !== k; })).slice(0, 3);
    var letters = ['A', 'B', 'C', 'D'], chosen = U.shuffle([k].concat(others)), labels = [];
    chosen.forEach(function (idx, j) { labels[idx] = letters[j]; });
    return new U.Q({
      prompt: name + ' plotted ' + c[1].toLowerCase() + ' against ' + c[0].toLowerCase() + '. Which labelled point is the outlier?',
      before: U.fig.scatter(pts, { xlabel: c[0], ylabel: c[1], xmin: 0, xmax: 12, xstep: 2, ymin: 0, ymax: 30, ystep: 5, labels: labels }),
      fields: [{ label: 'Outlier', kind: 'choice', options: letters, answer: letters.indexOf(labels[k]),
        mistakes: [{ test: function () { return true; }, msg: 'An outlier is far from the trend of the other points, not just the highest or the lowest.' }] }],
      success: 'Point ' + labels[k] + ' is far from the trend the other points follow.',
      hint: '<p>Picture the line the points follow. Which labelled point sits far away from it?</p>',
      solution: '<p>Most points follow a rising line. <strong>Point ' + labels[k] + '</strong> at (' + f(pts[k][0]) + ', ' + f(pts[k][1]) + ') is far from it: that is the outlier.</p>'
    });
  }

  /** A line of best fit through two grid points, with data scattered around it. */
  function fitData() {
    var c = U.pick([
      { x: 'Temperature (°C)', y: 'Hot chocolates sold', m: -U.randInt(2, 4), b: U.randInt(80, 100), xmin: 0, xmax: 25, xstep: 5, unit: '°C', what: 'hot chocolates' },
      { x: 'Hours of practice', y: 'Free throws made', m: U.randInt(2, 4), b: U.randInt(6, 12), xmin: 0, xmax: 10, xstep: 2, unit: 'h', what: 'free throws' }
    ]);
    var pts = [], used = {};
    while (pts.length < 9) {
      var x = U.randInt(c.xmin + 1, c.xmax - 1), y = Math.round(c.b + c.m * x + U.randInt(-3, 3));
      if (used[x]) continue;
      used[x] = 1; pts.push([x, y]);
    }
    var x1 = c.xmin + c.xstep, x2 = c.xmax - c.xstep;
    c.line = [[x1, c.b + c.m * x1], [x2, c.b + c.m * x2]];
    c.pts = pts;
    var ys = pts.map(function (p) { return p[1]; }).concat([c.line[0][1], c.line[1][1]]);
    c.ymin = Math.max(0, Math.floor((Math.min.apply(null, ys) - 5) / 10) * 10);
    c.ymax = Math.ceil((Math.max.apply(null, ys) + 5) / 10) * 10;
    return c;
  }
  function plotFit(c) {
    return U.fig.scatter(c.pts, { xlabel: c.x, ylabel: c.y, xmin: c.xmin, xmax: c.xmax, xstep: c.xstep, ymin: c.ymin, ymax: c.ymax, ystep: 10, line: c.line,
      title: 'The dashed line of best fit goes through (' + f(c.line[0][0]) + ', ' + f(c.line[0][1]) + ') and (' + f(c.line[1][0]) + ', ' + f(c.line[1][1]) + ').' });
  }

  function predictQ(name) {
    var c = fitData(), x0;
    do { x0 = U.randInt(c.xmin + 1, c.xmax - 1); } while (x0 === c.line[0][0] || x0 === c.line[1][0]);
    var ans = c.b + c.m * x0;
    return new U.Q({
      prompt: name + ' uses the line of best fit to predict. About how many ' + c.what + ' at ' + x0 + ' ' + c.unit + '?',
      before: plotFit(c),
      fields: [{ label: 'Prediction', kind: 'num', answer: ans, suffix: c.what, tol: 1.01,
        mistakes: [{ value: c.b, msg: 'That’s where the line starts. Move along the line to ' + x0 + ' ' + c.unit + '.' }] }],
      success: 'On the line, ' + x0 + ' ' + c.unit + ' gives about ' + f(ans) + ' ' + c.what + '.',
      hint: '<p>The line changes by the same amount for each 1 ' + c.unit + '. Find that change from the two points named under the graph, then count from one of them.</p>',
      solution: U.steps(['From (' + f(c.line[0][0]) + ', ' + f(c.line[0][1]) + ') to (' + f(c.line[1][0]) + ', ' + f(c.line[1][1]) + '): ' +
        f(c.line[1][1] - c.line[0][1]) + ' ÷ ' + f(c.line[1][0] - c.line[0][0]) + ' = ' + f(c.m) + ' for each 1 ' + c.unit,
        f(c.line[0][1]) + ' ' + (c.m < 0 ? '−' : '+') + ' ' + Math.abs(c.m) + ' × ' + (x0 - c.line[0][0]) + ' = <strong>' + f(ans) + '</strong>'])
    });
  }

  function rateQ(name) {
    var c = fitData(), m = c.m;
    return new U.Q({
      prompt: name + ' reads the line of best fit. For each extra 1 ' + c.unit + ', about how many ' + (m < 0 ? 'fewer' : 'more') + ' ' + c.what + '?',
      before: plotFit(c),
      fields: [{ label: (m < 0 ? 'Fewer' : 'More') + ' ' + c.what + ' per 1 ' + c.unit, kind: 'num', answer: Math.abs(m), accept: [m], tol: 0.11,
        mistakes: [{ value: c.line[1][1] - c.line[0][1], msg: 'That’s the change over ' + (c.line[1][0] - c.line[0][0]) + ' ' + c.unit + '. Divide to get the change for 1 ' + c.unit + '.' }] }],
      success: f(c.line[1][1] - c.line[0][1]) + ' ÷ ' + (c.line[1][0] - c.line[0][0]) + ' = ' + f(m) + ': about ' + Math.abs(m) + ' ' + (m < 0 ? 'fewer' : 'more') + ' for each 1 ' + c.unit + '.',
      hint: '<p>Use the two points under the graph. How much does the line change, and over how many ' + c.unit + '? Divide.</p>',
      solution: U.steps(['Change in ' + c.what + ': ' + f(c.line[1][1]) + ' − ' + f(c.line[0][1]) + ' = ' + f(c.line[1][1] - c.line[0][1]),
        'Change in ' + c.unit + ': ' + f(c.line[1][0]) + ' − ' + f(c.line[0][0]) + ' = ' + f(c.line[1][0] - c.line[0][0]),
        f(c.line[1][1] - c.line[0][1]) + ' ÷ ' + f(c.line[1][0] - c.line[0][0]) + ' = ' + f(m) + ': <strong>' + Math.abs(m) + ' ' + (m < 0 ? 'fewer' : 'more') + '</strong> per ' + c.unit])
    });
  }

  function removeQ(name) {
    var neg = Math.random() < 0.5, pts = cloud(neg ? 2 : 0).map(function (p) { return [p[0], p[1]]; });
    var k = U.randInt(2, 7);
    pts[k] = [pts[k][0], pts[k][1] > 14 ? Math.max(0, pts[k][1] - 15) : pts[k][1] + 15];
    var opts = ['Stronger', 'Weaker', 'About the same'];
    return new U.Q({
      prompt: name + ' finds one ringed point far from the others. If the ringed point is left out, how does the relationship look?',
      before: U.fig.scatter(pts, { xlabel: 'Variable A', ylabel: 'Variable B', xmin: 0, xmax: 12, xstep: 2, ymin: 0, ymax: 30, ystep: 5, ring: k }),
      fields: [{ label: 'Without the outlier, the relationship looks', kind: 'choice', options: opts, answer: 0,
          mistakes: [{ test: function () { return true; }, msg: 'The outlier is far from the trend, so it makes the cloud look looser. Take it out and the rest are close to a line.' }] },
        { label: 'Direction', kind: 'choice', options: ['Positive', 'Negative'], answer: neg ? 1 : 0,
          mistakes: [{ test: function () { return true; }, msg: 'As A goes up, does B go up (positive) or down (negative)?' }] }],
      success: 'Without the outlier the points sit close to a line: a stronger ' + (neg ? 'negative' : 'positive') + ' relationship. (Keep it in your report and say why it is different.)',
      hint: '<p>Cover the ringed point with your finger. Are the rest closer to a line? Which way do they go?</p>',
      solution: '<p>The other points are close to a line going ' + (neg ? 'down' : 'up') + ', so without the outlier it looks <strong>stronger</strong> and <strong>' + (neg ? 'negative' : 'positive') + '</strong>.</p>'
    });
  }

  var CAUSE = [
    ['Towns that sell more ice cream have more sunburns.', 'Hot, sunny weather makes both go up.'],
    ['Students with bigger shoe sizes read faster.', 'Older students have bigger feet and more reading practice.'],
    ['Cities with more fire trucks have more fires.', 'Bigger cities have more of both.'],
    ['Students who own more books get higher marks.', 'Time spent reading, or support at home, could affect both.'],
    ['Days with more umbrellas sold have more car crashes.', 'Rainy weather affects both.']
  ];
  function causeQ(name) {
    var c = U.pick(CAUSE);
    var opts = ['Yes: the data proves one causes the other', 'No: a relationship does not prove cause', 'No: there is no relationship at all'];
    return new U.Q({
      prompt: name + ' finds a strong positive relationship in some data:',
      before: '<p class="scene">“' + c[0] + '” Does this prove the first thing causes the second?</p>',
      fields: [{ label: 'Your answer', kind: 'choice', options: opts, answer: 1,
        mistakes: [{ test: function (v) { return v === 2; }, msg: 'There is a relationship (they go up together). The question is whether one causes the other.' },
          { test: function () { return true; }, msg: 'Two things can rise together because something else affects both.' }] }],
      success: c[1] + ' A relationship alone does not prove cause.',
      hint: '<p>Could a third thing be making both of them go up?</p>',
      solution: '<p><strong>No.</strong> They are related, but ' + c[1].charAt(0).toLowerCase() + c[1].slice(1) + '</p>'
    });
  }

  function make(index, nextName) {
    var name = nextName();
    return [describeQ, outlierQ, predictQ, rateQ, removeQ, causeQ][index](name);
  }
  U.BANK.l3 = make;
  U.corr = corr;
})();

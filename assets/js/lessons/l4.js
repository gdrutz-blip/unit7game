/*
 * Fact Checker (Lesson 4: misleading graphs and data arguments, D1.6)
 * Key move: check the axes, the scale, the sample and the source before you trust a graph.
 * Make a claim the data can back up, with numbers, and say what the data can’t show.
 * Traps: comparing bar heights when the axis starts above 0, trusting a biased sample, claiming cause.
 */
(function () {
  'use strict';
  var U = window.U7, f = U.fmt;

  var BARSETS = [
    { cats: ['Our school', 'Rival school'], y: 'Students who recycle (%)', what: 'recycling' },
    { cats: ['Brand A', 'Brand B'], y: 'People who say it tastes good (%)', what: 'taste test' },
    { cats: ['Last year', 'This year'], y: 'Library books borrowed (thousands)', what: 'library' },
    { cats: ['Plan A', 'Plan B'], y: 'Average download speed (Mbps)', what: 'internet plans' }
  ];
  function truncData() {
    var b = U.pick(BARSETS), s = U.pick([60, 70, 80, 50, 40]), d = U.pick([2, 3, 4, 5]), k = U.randInt(2, 4);
    return { b: b, s: s, lo: s + d, hi: s + k * d, k: k, step: d < 3 ? 2 : d < 5 ? 3 : 5 };
  }
  function truncGraph(t) {
    var top = t.s + Math.ceil((t.hi - t.s + 1) / t.step) * t.step;
    return U.fig.bars(t.b.cats, [t.lo, t.hi], { ylabel: t.b.y, start: t.s, max: top, step: t.step, title: 'The vertical axis starts at ' + t.s + '.' });
  }

  function looksQ(name) {
    var t = truncData();
    return new U.Q({
      prompt: name + ' fact-checks an ad. How many times as tall as the ' + t.b.cats[0] + ' bar does the ' + t.b.cats[1] + ' bar <strong>look</strong>?',
      before: truncGraph(t),
      fields: [{ label: 'It looks', kind: 'num', answer: t.k, suffix: 'times as tall', tol: 0.11,
        mistakes: [{ value: U.r2(t.hi / t.lo), msg: 'That’s how many times bigger it really is. The bars start at ' + t.s + ', so measure each bar from ' + t.s + '.' }] }],
      success: 'Measured from ' + t.s + ': ' + (t.hi - t.s) + ' ÷ ' + (t.lo - t.s) + ' = ' + t.k + '. It looks ' + t.k + ' times as tall.',
      hint: '<p>The bars start at ' + t.s + ', not 0. How tall is each bar above ' + t.s + '? Divide.</p>',
      solution: U.steps([t.b.cats[1] + ': ' + t.hi + ' − ' + t.s + ' = ' + (t.hi - t.s), t.b.cats[0] + ': ' + t.lo + ' − ' + t.s + ' = ' + (t.lo - t.s),
        (t.hi - t.s) + ' ÷ ' + (t.lo - t.s) + ' = <strong>' + t.k + ' times</strong> as tall'])
    });
  }

  function reallyQ(name) {
    var t = truncData(), real = U.r2(t.hi / t.lo);
    return new U.Q({
      prompt: name + ' checks the real numbers. How many times as big is the ' + t.b.cats[1] + ' value <strong>really</strong>? (two decimal places)',
      before: truncGraph(t),
      fields: [{ label: 'Really', kind: 'num', answer: real, suffix: 'times as big', tol: 0.011,
        mistakes: [{ value: t.k, msg: 'That’s how many times as tall it looks, because the axis starts at ' + t.s + '. Use the real values.' }] }],
      success: t.hi + ' ÷ ' + t.lo + ' ≈ ' + f(real) + '. The bar looks ' + t.k + ' times as tall, but the real difference is small.',
      hint: '<p>Read the real values of both bars, then divide the bigger one by the smaller one.</p>',
      solution: U.steps(['Real values: ' + t.lo + ' and ' + t.hi, t.hi + ' ÷ ' + t.lo + ' ≈ <strong>' + f(real) + '</strong>',
        'Redraw it with the axis starting at 0 to show the honest picture.'])
    });
  }

  var SAMPLES = [
    { q: 'How much sleep do Grade 8 students at our school get?', fair: 'Every 4th name on the Grade 8 class lists',
      bad: ['Students in the 7 a.m. gym club', 'Students in the late-night gaming club', 'The first 10 students to answer an online poll'] },
    { q: 'How do students at our school get to school?', fair: 'A random 5 students from every class in the school',
      bad: ['Students waiting at the bus stop', 'Students on the bike club list', 'Students whose parents drive them'] },
    { q: 'Do Grade 8 students want a longer lunch?', fair: 'A random 40 students from the Grade 8 class lists',
      bad: ['Only the students who eat in the cafeteria early', 'The student council', 'Your 6 closest friends'] }
  ];
  function sampleQ(name) {
    var s = U.pick(SAMPLES), opts = U.shuffle([s.fair].concat(s.bad));
    return new U.Q({
      prompt: name + ' wants to answer: “' + s.q + '” Which sample is fairest?',
      fields: [{ label: 'Fairest sample', kind: 'choice', options: opts, answer: opts.indexOf(s.fair),
        mistakes: [{ test: function () { return true; }, msg: 'That group is not like everyone else: it would give a biased answer. Pick a sample where every student has the same chance.' }] }],
      success: 'Every student has the same chance to be picked, so the sample is not biased.',
      hint: '<p>Which group is most like the whole group you want to know about? Watch for groups that are different in a way that matters.</p>',
      solution: '<p><strong>' + s.fair + '</strong>: random picks give everyone the same chance. The others leave out students who might answer differently.</p>'
    });
  }

  function percentQ(name) {
    var tot = U.pick([20, 25, 40, 50, 200, 250, 500]), pct = U.pick([60, 64, 72, 75, 80, 85, 88, 90, 92, 96]);
    var part = tot * pct / 100;
    if (part !== Math.round(part)) { tot = 50; part = tot * pct / 100; }
    var who = U.pick(['dentists', 'students', 'customers', 'players']);
    return new U.Q({
      prompt: 'An ad says “' + f(part) + ' out of ' + f(tot) + ' ' + who + ' agree!” ' + name + ' turns it into a percent.',
      fields: [{ label: 'Percent', kind: 'num', answer: pct, suffix: '%',
        mistakes: [{ value: U.r1(tot / part * 100), msg: 'Percent = part ÷ whole × 100. The part is ' + f(part) + '.' }, { value: U.r1(part / tot), msg: 'Multiply by 100 to turn the decimal into a percent.' }] }],
      success: f(part) + ' ÷ ' + f(tot) + ' × 100 = ' + pct + '%. ' + (tot <= 25 ? 'With only ' + tot + ' asked, that’s a tiny sample.' : 'Next question: who were the ' + f(tot) + ' ' + who + ', and who picked them?'),
      hint: '<p>Percent = part ÷ whole × 100.</p>',
      solution: U.steps([f(part) + ' ÷ ' + f(tot) + ' = ' + f(part / tot), f(part / tot) + ' × 100 = <strong>' + pct + '%</strong>'])
    });
  }

  var TRICKS = ['The axis doesn’t start at 0', 'The scale is uneven', 'A picture grows in two directions', 'The sample is tiny', 'Only part of the time is shown'];
  var TRICK_SCENES = [
    [0, 'A bar graph of test scores: 78% and 81%. The vertical axis starts at 76, so one bar looks four times as tall.'],
    [1, 'A line graph of visitors with axis labels 0, 10, 20, 50, 100, 500. The line looks almost flat at the end.'],
    [2, 'A picture graph shows one water bottle for last year and a bottle twice as tall and twice as wide for this year.'],
    [3, 'An ad says 4 out of 5 people prefer its juice. Only 5 people were asked.'],
    [4, 'A news graph shows house prices for only the 3 months they went down, out of 5 years of rising prices.'],
    [0, 'A graph of two phone plans: 50 and 52 GB. The axis starts at 49, so one bar looks three times as tall.'],
    [3, 'A poster says 100% of students love the new menu. The survey asked 3 students.']
  ];
  function trickQ(name) {
    var t = U.pick(TRICK_SCENES);
    return new U.Q({
      prompt: name + ' spots a graph that misleads. What is the trick?',
      before: '<p class="scene">' + t[1] + '</p>',
      fields: [{ label: 'The trick', kind: 'choice', options: TRICKS, answer: t[0],
        mistakes: [{ test: function () { return true; }, msg: 'Read the details again: check the axis start, the jumps on the scale, the pictures, the sample size and the time shown.' }] }],
      success: TRICKS[t[0]] + '.',
      hint: '<p>Fact-check list: Where does the axis start? Are the jumps even? Do pictures grow in two directions? How many were asked? Is any time left out?</p>',
      solution: '<p><strong>' + TRICKS[t[0]] + '.</strong></p>'
    });
  }

  function claimQ(name) {
    var a, b, i, ma, mb, diff;
    do {
      a = []; b = [];
      for (i = 0; i < 5; i++) { a.push(U.randInt(24, 32) / 4); b.push(U.randInt(28, 38) / 4); }
      ma = U.stat.sum(a) / 5; mb = U.stat.sum(b) / 5; diff = U.r2(mb - ma);
    } while (diff < 0.3 || Math.min.apply(null, b) > Math.max.apply(null, a));
    var opts = ['On average, the no-phone group slept about ' + f(U.r1(diff)) + ' h more', 'Phones cause students to sleep less',
      'Every student without a phone slept more than every student with one'];
    return new U.Q({
      prompt: name + ' compares sleep (hours) for two groups of 5 students.',
      before: U.table(['Group', 'Sleep (h)'], [['Phone in the bedroom', a.map(f).join(', ')], ['No phone in the bedroom', b.map(f).join(', ')]]),
      fields: [{ label: 'How much higher is the no-phone mean? (two decimal places)', kind: 'num', answer: diff, suffix: 'h', tol: 0.011,
          mistakes: [{ value: U.r2(ma - mb), msg: 'Subtract the phone mean from the no-phone mean.' }] },
        { label: 'Which claim does the data back up?', kind: 'choice', options: opts, answer: 0,
          mistakes: [{ test: function (v) { return v === 1; }, msg: 'Five students per group can show a difference, but not cause. Other things could be going on.' },
            { test: function () { return true; }, msg: 'Check the lists: is every single no-phone value higher than every phone value?' }] }],
      success: 'Means ' + f(U.r2(mb)) + ' h and ' + f(U.r2(ma)) + ' h: a difference of ' + f(diff) + ' h. The data shows a difference on average, not cause.',
      hint: '<p>Find each group’s mean (total ÷ 5) and subtract. Then pick the claim that only says what the numbers show.</p>',
      solution: U.steps(['No phone: ' + f(U.stat.sum(b)) + ' ÷ 5 = ' + f(U.r2(mb)) + ' h', 'Phone: ' + f(U.stat.sum(a)) + ' ÷ 5 = ' + f(U.r2(ma)) + ' h',
        'Difference: <strong>' + f(diff) + ' h</strong>', 'The honest claim compares averages. It doesn’t say phones cause it or that it’s true for every student.'])
    });
  }

  function spinQ(name) {
    var b = U.pick(BARSETS), lo, hi, k, st;
    do {
      lo = U.randInt(40, 80); hi = lo + U.pick([2, 3, 4, 5, 6]); k = U.randInt(3, 7);
      st = (k * lo - hi) / (k - 1);
    } while (st !== Math.floor(st) || st <= 0 || st >= lo);
    return new U.Q({
      prompt: 'A spin doctor wants the ' + b.cats[1] + ' bar (' + hi + ') to <strong>look ' + k + ' times as tall</strong> as the ' + b.cats[0] +
        ' bar (' + lo + '). ' + name + ' works out the trick: where would the vertical axis have to start?',
      before: U.fig.bars(b.cats, [lo, hi], { ylabel: b.y, start: 0, max: Math.ceil((hi + 1) / 10) * 10, step: 10, title: 'The honest graph starts at 0.' }),
      fields: [{ label: 'Start the axis at', kind: 'num', answer: st, tol: 0.01,
        mistakes: [{ value: 0, msg: 'Starting at 0 is the honest graph. The trick is to start higher.' },
          { test: function (v) { return v !== st; }, msg: 'Check it: measure each bar from your start (value − start) and divide. Do you get ' + k + '?' }] }],
      success: 'Start at ' + st + ': the bars are ' + (hi - st) + ' and ' + (lo - st) + ' tall, and ' + (hi - st) + ' ÷ ' + (lo - st) + ' = ' + k + '.',
      hint: '<p>Try a start. Measure each bar from it (value − start) and divide. Too small? Start higher. Or solve ' + hi + ' − s = ' + k + ' × (' + lo + ' − s).</p>',
      solution: U.steps([hi + ' − s = ' + k + ' × (' + lo + ' − s)', hi + ' − s = ' + (k * lo) + ' − ' + k + 's', (k - 1) + 's = ' + (k * lo - hi),
        's = <strong>' + st + '</strong>', 'Check: ' + (hi - st) + ' ÷ ' + (lo - st) + ' = ' + k + '. Same numbers, very different picture.'])
    });
  }

  function make(index, nextName) {
    var name = nextName();
    return [looksQ, reallyQ, sampleQ, percentQ, trickQ, claimQ, spinQ][index](name);
  }
  make.questions = 7;
  U.BANK.l4 = make;
})();

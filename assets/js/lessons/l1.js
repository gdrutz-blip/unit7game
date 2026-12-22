/*
 * Survey Desk (Lesson 1: one-variable and two-variable data, collecting data, D1.1 and D1.2)
 * Key move: ask what you measure for each person. One thing → one-variable data. Two things paired → two-variable data.
 * Traps: calling a count continuous, mixing up which variable is independent, the mean pulled by an outlier,
 * taking the middle of an unsorted list as the median.
 */
(function () {
  'use strict';
  var U = window.U7, f = U.fmt;
  var OPT12 = ['One-variable data', 'Two-variable data'];

  var SCEN = [
    ['What is the most popular way to get to school in our class?', 0],
    ['Do students who sleep longer get higher quiz marks?', 1],
    ['How long is a typical trip to school?', 0],
    ['Does screen time before bed change how long students sleep?', 1],
    ['What is the average hand span in our class?', 0],
    ['Do taller students have longer arm spans?', 1],
    ['Does the outside temperature change how many hot chocolates the café sells?', 1],
    ['How many texts does a typical student send in a day?', 0],
    ['Do older used bikes sell for less money?', 1],
    ['What is the most common number of siblings?', 0]
  ];
  function oneTwoQ(name) {
    var s = U.pick(SCEN);
    return new U.Q({
      prompt: name + ' brings a question to Amara’s Data Desk:',
      before: '<p class="scene">“' + s[0] + '”</p>',
      fields: [{ label: 'What kind of data answers it?', kind: 'choice', options: OPT12, answer: s[1],
        mistakes: [{ test: function () { return true; }, msg: s[1] ? 'The question compares two things for each person, so you need both, paired.' : 'You only need one piece of information from each person.' }] }],
      success: s[1] ? 'Two things are measured for each person and paired, so it is two-variable data.' : 'One piece of information per person: one-variable data.',
      hint: '<p>Ask: what do I record for each person? One thing, or two things that go together?</p>',
      solution: '<p>' + (s[1] ? 'The question asks how one thing relates to another, so record <strong>both</strong> for every person: <strong>two-variable data</strong>.' :
        'Record <strong>one</strong> thing for each person: <strong>one-variable data</strong>.') + '</p>'
    });
  }

  var VARS = [
    ['hours of sleep last night', 0], ['number of texts sent today', 1], ['hand span in centimetres', 0],
    ['number of siblings', 1], ['time to get to school in minutes', 0], ['number of apps on a phone', 1],
    ['height in centimetres', 0], ['temperature in °C', 0], ['number of goals in a game', 1],
    ['mass of a backpack in kilograms', 0], ['number of books read this year', 1], ['distance from home to school in kilometres', 0]
  ];
  function contQ(name) {
    var v = U.pick(VARS), opts = ['Continuous (measured)', 'Discrete (counted)'];
    return new U.Q({
      prompt: name + ' adds a survey question about <strong>' + v[0] + '</strong>. Is this data continuous or discrete?',
      fields: [{ label: 'This data is', kind: 'choice', options: opts, answer: v[1],
        mistakes: [{ test: function () { return true; }, msg: v[1] ? 'You count it in whole numbers: you can’t have 2.37 of them.' : 'It is measured, so it can be any value in a range, like 7.25.' }] }],
      success: v[1] ? 'You count it, so it is discrete.' : 'You measure it, so it is continuous.',
      hint: '<p>Could the answer be a decimal like 7.25? Measured data is continuous. Counted data is discrete.</p>',
      solution: '<p>' + v[0] + ' is ' + (v[1] ? '<strong>counted</strong>, so it is <strong>discrete</strong>.' : '<strong>measured</strong> and can be any value in a range, so it is <strong>continuous</strong>.') + '</p>'
    });
  }

  var PAIRS = [
    ['screen time before bed (h)', 'hours of sleep'], ['outside temperature (°C)', 'hot chocolates sold'],
    ['hours of practice', 'free throws made'], ['distance from school (km)', 'time to get to school (min)'],
    ['age of a used bike (years)', 'price of the bike ($)'], ['hours of sleep', 'quiz mark (%)'],
    ['hours of daylight', 'energy used for lights (kWh)']
  ];
  function indepQ(name) {
    var p = U.pick(PAIRS), flip = Math.random() < 0.5;
    var opts = flip ? [p[1], p[0]] : [p[0], p[1]];
    return new U.Q({
      prompt: name + ' wants to know whether <strong>' + p[0] + '</strong> affects <strong>' + p[1] + '</strong>. Which is the independent variable?',
      fields: [{ label: 'Independent variable', kind: 'choice', options: opts, answer: flip ? 1 : 0,
        mistakes: [{ test: function () { return true; }, msg: 'The independent variable is the one that might cause the change. The dependent variable is the one that responds.' }] }],
      success: p[0] + ' might cause the change, so it is independent. It goes on the horizontal axis.',
      hint: '<p>Which one might change the other? That one is independent. The one that responds is dependent.</p>',
      solution: '<p><strong>' + p[0] + '</strong> is independent (horizontal axis). ' + p[1] + ' depends on it (vertical axis).</p>'
    });
  }

  function sum(a) { return a.reduce(function (s, x) { return s + x; }, 0); }
  function median(a) {
    var b = a.slice().sort(function (x, y) { return x - y; }), n = b.length;
    return n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2;
  }

  function meanQ(name) {
    var n = U.randInt(6, 8), data = [];
    for (var i = 0; i < n; i++) data.push(U.randInt(26, 40) / 4); // 6.5 h to 10 h in quarter hours
    var mean = sum(data) / n, ans = U.r1(mean);
    return new U.Q({
      prompt: name + ' asked ' + n + ' students how long they slept last night (hours):',
      before: '<p class="scene">' + data.map(f).join(', ') + '</p>',
      fields: [{ label: 'Mean, to one decimal place', kind: 'num', answer: ans, suffix: 'h', tol: 0.051,
        mistakes: [{ value: U.r1(sum(data) / (n - 1)), msg: 'Divide by how many students there are: ' + n + '.' },
          { value: median(data), msg: 'That’s the median. The mean is the total shared equally: add them all, then divide.' }] }],
      success: 'Total ' + f(sum(data)) + ' h ÷ ' + n + ' = ' + f(U.r1(mean)) + ' h.',
      hint: '<p>Add all ' + n + ' values, then divide by ' + n + '.</p>',
      solution: U.steps(['Total: ' + data.map(f).join(' + ') + ' = ' + f(sum(data)), f(sum(data)) + ' ÷ ' + n + ' = ' + f(U.clean(mean)),
        'Mean ≈ <strong>' + f(ans) + ' h</strong>'])
    });
  }

  function medianQ(name) {
    var n = U.randInt(7, 10), data = [];
    for (var i = 0; i < n; i++) data.push(U.randInt(4, 45));
    var med = median(data), sorted = data.slice().sort(function (a, b) { return a - b; });
    var unsortedMid = n % 2 ? data[(n - 1) / 2] : (data[n / 2 - 1] + data[n / 2]) / 2;
    var mk = [];
    if (!U.same(unsortedMid, med)) mk.push({ value: unsortedMid, msg: 'Put the values in order first, then find the middle.' });
    return new U.Q({
      prompt: name + ' recorded ' + n + ' trips to school (minutes). Find the median.',
      before: '<p class="scene">' + data.join(', ') + '</p>',
      fields: [{ label: 'Median', kind: 'num', answer: med, suffix: 'min', mistakes: mk }],
      success: 'In order: ' + sorted.join(', ') + '. The middle is ' + f(med) + ' min.',
      hint: '<p>Order the values from least to greatest. ' + (n % 2 ? 'With an odd count, the median is the middle one.' : 'With an even count, the median is halfway between the two middle values.') + '</p>',
      solution: U.steps(['In order: ' + sorted.join(', '),
        n % 2 ? 'The middle (value ' + ((n + 1) / 2) + ' of ' + n + ') is <strong>' + f(med) + ' min</strong>' :
          'The middle two are ' + sorted[n / 2 - 1] + ' and ' + sorted[n / 2] + ': (' + sorted[n / 2 - 1] + ' + ' + sorted[n / 2] + ') ÷ 2 = <strong>' + f(med) + ' min</strong>'])
    });
  }

  function outlierQ(name) {
    var data, out, mean0, mean1, med0, med1, tries = 0;
    do {
      data = [];
      for (var i = 0; i < 6; i++) data.push(U.randInt(30, 40) / 4); // 7.5 h to 10 h
      out = U.pick([3, 3.5, 4]);
      var all = data.concat([out]);
      mean0 = sum(all) / 7; mean1 = sum(data) / 6; med0 = median(all); med1 = median(data);
      tries++;
    } while (Math.abs(mean1 - mean0) <= Math.abs(med1 - med0) && tries < 50);
    var shown = U.shuffle(data.concat([out]));
    var ans = U.r1(mean1);
    return new U.Q({
      prompt: name + ' surveyed 7 students about sleep (hours). One value is an outlier.',
      before: '<p class="scene">' + shown.map(f).join(', ') + '</p>',
      fields: [{ label: 'Leave out the outlier. What is the mean now? (one decimal place)', kind: 'num', answer: ans, suffix: 'h', tol: 0.051,
        mistakes: [{ value: U.r1(mean0), msg: 'That mean still has the outlier in it. Leave out ' + f(out) + ' and divide by 6.' },
          { value: U.r1(sum(data) / 7), msg: 'You left the outlier out of the total, so divide by 6, not 7.' }] },
        { label: 'Which moved more when the outlier left?', kind: 'choice', options: ['The mean', 'The median'], answer: 0,
          mistakes: [{ test: function () { return true; }, msg: 'The mean uses every value, so one far-off value pulls it a lot. The median only cares about the middle.' }] }],
      success: 'Without ' + f(out) + ': mean ' + f(U.r1(mean0)) + ' → ' + f(ans) + ' h, median ' + f(med0) + ' → ' + f(med1) + ' h. The mean moves more.',
      hint: '<p>The outlier is the value far from the rest. Add the other 6 values and divide by 6. Then compare: which uses every value?</p>',
      solution: U.steps(['The outlier is ' + f(out) + ' h.', 'Others: ' + data.map(f).join(' + ') + ' = ' + f(sum(data)) + '; ÷ 6 = <strong>' + f(ans) + ' h</strong>',
        'Mean ' + f(U.r1(mean0)) + ' → ' + f(ans) + '; median ' + f(med0) + ' → ' + f(med1) + '. <strong>The mean</strong> moved more.'])
    });
  }

  function make(index, nextName) {
    var name = nextName();
    return [oneTwoQ, contQ, indepQ, meanQ, medianQ, outlierQ][index](name);
  }
  U.BANK.l1 = make;
  U.stat = { sum: sum, median: median };
})();

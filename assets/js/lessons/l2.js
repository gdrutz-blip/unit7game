/*
 * Graph Studio (Lesson 2: scatter plots and choosing graphs, D1.3)
 * Key move: match the graph to the data. Two measured variables → scatter plot; categories → bar graph;
 * parts of a whole → circle graph; one measured variable in intervals → histogram; change over time → line graph.
 * Traps: percent instead of degrees, counting both ends of an interval, an uneven scale, misreading a point.
 */
(function () {
  'use strict';
  var U = window.U7, f = U.fmt;

  var SCENES = {
    'Bar graph': [
      'How do the students in our class get to school: walk, bus, car or bike? Compare how many choose each.',
      'Which streaming app is the class’s favourite? Show how many students picked each one.',
      'How many hot chocolates did the café sell on each day of one week? Compare the days.'
    ],
    'Circle graph': [
      'What share of the whole class walks, takes the bus, gets a ride or bikes?',
      'What fraction of the school’s recycling is paper, plastic, metal and glass?',
      'Out of everyone surveyed, what part chose each lunch option?'
    ],
    'Histogram': [
      'What do the hand spans of all 30 students look like, grouped in 2 cm intervals?',
      'How long did everyone sleep last night, grouped 6 to 7 h, 7 to 8 h, 8 to 9 h and so on?',
      'How long are students’ trips to school, grouped in 10-minute intervals?'
    ],
    'Line graph': [
      'How did the number of visitors to the town pool change month by month?',
      'How did the temperature change every hour on Saturday?',
      'How did a plant’s height change each week of the experiment?'
    ],
    'Scatter plot': [
      'For each student, record screen time before bed and hours of sleep. Is there a relationship?',
      'For 20 used bikes, record the age and the price. Do older bikes cost less?',
      'For each day, record the temperature and hot chocolates sold. Are they related?'
    ]
  };

  function graphQ(name, tools) {
    tools = tools || U.TOOLS;
    var tool = U.pick(tools), opts = U.TOOLS.slice();
    return new U.Q({
      prompt: (name ? name + ' asks: w' : 'W') + 'hich graph fits this data best?',
      before: '<p class="scene">' + U.pick(SCENES[tool]) + '</p>',
      fields: [{ label: 'Graph', kind: 'choice', options: opts, answer: opts.indexOf(tool),
        mistakes: [{ test: function () { return true; }, msg: 'Look at the data: ' + U.TOOL_CLUES[tool] + '.' }] }],
      success: U.TOOL_CLUES[tool] + '.',
      hint: '<p>What kind of data is it? Use the “Which graph?” list:</p><ul>' +
        U.TOOLS.map(function (t) { return '<li><strong>' + t + ':</strong> ' + U.TOOL_CLUES[t] + '</li>'; }).join('') + '</ul>',
      solution: '<p><strong>' + tool + '</strong>: ' + U.TOOL_CLUES[tool] + '.</p>'
    });
  }

  var TOTALS = [30, 36, 40, 24, 60, 45, 20];
  function angleQ(name) {
    var T = U.pick(TOTALS), per = 360 / T, c = U.randInt(2, Math.floor(T / 2));
    var what = U.pick([['walk to school', 'Walk'], ['take the bus', 'Bus'], ['bike to school', 'Bike'], ['chose the café’s soup', 'Soup']]);
    var ans = c * per;
    return new U.Q({
      prompt: name + ' surveyed ' + T + ' students. ' + c + ' of them ' + what[0] + '. What angle is the “' + what[1] + '” part of a circle graph?',
      fields: [{ label: 'Angle', kind: 'num', answer: ans, suffix: '°', tol: 0.51,
        mistakes: [{ value: U.r1(c / T * 100), msg: 'That’s the percent. A circle has 360°, so multiply the fraction by 360.' },
          { value: U.r1(T / c * 360), msg: 'The fraction is part ÷ whole: ' + c + ' ÷ ' + T + '.' }] }],
      success: c + ' ÷ ' + T + ' × 360° = ' + f(ans) + '°.',
      hint: '<p>Find the fraction of the class (part ÷ whole), then take that fraction of 360°.</p>',
      solution: U.steps(['Fraction: ' + c + '/' + T, c + ' ÷ ' + T + ' × 360 = <strong>' + f(ans) + '°</strong>',
        'Check: each student is 360 ÷ ' + T + ' = ' + f(per) + '°.'])
    });
  }

  function backAngleQ(name) {
    var T = U.pick(TOTALS), per = 360 / T, c = U.randInt(2, Math.floor(T / 2)), a = c * per;
    if (a !== Math.round(a)) { T = 30; per = 12; a = c * 12; }
    return new U.Q({
      prompt: 'On ' + name + '’s circle graph, the “Bus” part has an angle of ' + f(a) + '°. It stands for ' + c + ' students. How many students were surveyed?',
      fields: [{ label: 'Students surveyed', kind: 'num', answer: T,
        mistakes: [{ value: U.r1(a / c), msg: 'That’s the angle for one student. How many of those make the full 360°?' },
          { value: U.r1(c * a / 360), msg: 'The part is ' + f(a) + ' out of 360. Set up ' + c + ' students : ' + f(a) + '° = ? : 360°.' }] }],
      success: f(a) + '° ÷ ' + c + ' = ' + f(per) + '° per student, and 360 ÷ ' + f(per) + ' = ' + T + ' students.',
      hint: '<p>Find the angle for one student first, then see how many students fill the whole 360°.</p>',
      solution: U.steps(['One student: ' + f(a) + ' ÷ ' + c + ' = ' + f(per) + '°', '360 ÷ ' + f(per) + ' = <strong>' + T + ' students</strong>'])
    });
  }

  function readQ(name) {
    var pts = [], used = {};
    while (pts.length < 8) {
      var x = U.randInt(0, 6), y = Math.max(5, Math.min(11, 10 - Math.round(x * 0.6) + U.randInt(-1, 1)));
      if (used[x + ',' + y]) continue;
      used[x + ',' + y] = 1; pts.push([x, y]);
    }
    var k = U.randInt(0, 7), p = pts[k];
    return new U.Q({
      prompt: name + ' plotted screen time before bed and sleep for 8 students. Read the <strong>ringed</strong> point.',
      before: U.fig.scatter(pts, { xlabel: 'Screen time before bed (h)', ylabel: 'Sleep (h)', xmin: 0, xmax: 6, xstep: 1, ymin: 4, ymax: 11, ystep: 1, ring: k, title: 'Screen time and sleep' }),
      fields: [{ label: 'Screen time', kind: 'num', answer: p[0], suffix: 'h' },
        { label: 'Sleep', kind: 'num', answer: p[1], suffix: 'h',
          mistakes: [{ value: p[0], msg: 'Sleep is on the vertical axis: read across to the left.' }] }],
      success: 'The ringed point is (' + p[0] + ', ' + p[1] + '): ' + p[0] + ' h of screen time and ' + p[1] + ' h of sleep.',
      hint: '<p>Go straight down from the point to read screen time, and straight across to the left to read sleep.</p>',
      solution: '<p>Down to the horizontal axis: <strong>' + p[0] + ' h</strong>. Across to the vertical axis: <strong>' + p[1] + ' h</strong>. The point is (' + p[0] + ', ' + p[1] + ').</p>'
    });
  }

  function histQ(name) {
    var n = U.randInt(12, 16), data = [];
    for (var i = 0; i < n; i++) data.push(U.randInt(15, 22));
    var lo = U.pick([15, 17, 19]), hi = lo + 2;
    var ans = data.filter(function (v) { return v >= lo && v < hi; }).length;
    var both = data.filter(function (v) { return v >= lo && v <= hi; }).length;
    var mk = both !== ans ? [{ value: both, msg: 'A value of ' + hi + ' goes in the next interval: “' + lo + ' to under ' + hi + '” stops just before ' + hi + '.' }] : [];
    return new U.Q({
      prompt: name + ' measured the hand spans of ' + n + ' students (cm) to make a histogram with intervals 15 to under 17, 17 to under 19, 19 to under 21 and 21 to under 23.',
      before: '<p class="scene">' + data.join(', ') + '</p>',
      fields: [{ label: 'How tall is the bar for ' + lo + ' to under ' + hi + ' cm?', kind: 'num', answer: ans, suffix: 'students', mistakes: mk }],
      success: ans + ' hand spans are ' + lo + ' cm or more but less than ' + hi + ' cm.',
      hint: '<p>Count the values from ' + lo + ' up to, but not including, ' + hi + '. A ' + hi + ' belongs in the next bar.</p>',
      solution: '<p>Values from ' + lo + ' to under ' + hi + ': ' + (data.filter(function (v) { return v >= lo && v < hi; }).sort(function (a, b) { return a - b; }).join(', ') || 'none') +
        '. The bar is <strong>' + ans + '</strong> tall.</p>'
    });
  }

  var EVEN = [['0, 5, 10, 15, 20, 25', ['0, 5, 10, 20, 40, 80', '0, 2, 5, 8, 10, 15', '0, 10, 15, 30, 35, 50']],
    ['0, 20, 40, 60, 80, 100', ['0, 20, 30, 60, 80, 100', '0, 10, 40, 60, 90, 100', '0, 25, 40, 60, 75, 100']],
    ['6, 7, 8, 9, 10, 11', ['6, 7, 9, 10, 12, 15', '6, 8, 9, 10, 11, 14', '6, 6.5, 8, 9, 10, 11']],
    ['0, 50, 100, 150, 200, 250', ['0, 50, 100, 200, 300, 500', '0, 25, 100, 150, 175, 250', '0, 60, 100, 150, 220, 250']]];
  function scaleQ(name) {
    var e = U.pick(EVEN), opts = U.shuffle([e[0]].concat(e[1]));
    return new U.Q({
      prompt: name + ' is labelling the vertical axis of a graph. Which set of tick labels makes an <strong>even scale</strong>?',
      fields: [{ label: 'Even scale', kind: 'choice', options: opts, answer: opts.indexOf(e[0]),
        mistakes: [{ test: function () { return true; }, msg: 'On an even scale every jump between ticks is the same size.' }] }],
      success: 'Every jump is the same size, so equal spaces on the graph mean equal amounts.',
      hint: '<p>Find the jump between each pair of ticks. Are all the jumps the same?</p>',
      solution: '<p><strong>' + e[0] + '</strong>: every jump is the same. The others have jumps that change, so the graph would be stretched in some places.</p>'
    });
  }

  var WRONG = [
    ['A line graph joins the number of votes for four apps: Netflix, TikTok, YouTube, Spotify.', 'Bar graph',
     'The votes change from app to app as if time were passing between them'],
    ['A circle graph shows four students’ hours of sleep last night: 8.5, 7.5, 9 and 8.25.', 'Bar graph',
     'The four sleeps are parts of one whole, as if they shared the sleep'],
    ['A line graph joins six students’ screen time and sleep in the order they were asked, so the line zigzags.', 'Scatter plot',
     'You can read sleep for values between students, and the zigzag is a path'],
    ['A bar graph has one bar for each of 30 students’ trip times, in alphabetical order.', 'Histogram',
     'The order of names matters, and it hides which trip times are typical'],
    ['A circle graph shows the number of visitors to a site in each month from Sep to Jan.', 'Line graph',
     'The months are parts of a whole, and it hides whether visitors went up or down']];
  function wrongQ(name) {
    var w = U.pick(WRONG), opts = U.TOOLS.slice();
    var claims = U.shuffle(WRONG.map(function (x) { return x[2]; }).filter(function (c) { return c !== w[2]; })).slice(0, 2).concat([w[2]]);
    claims = U.shuffle(claims);
    return new U.Q({
      prompt: name + ' finds a graph of the wrong type.',
      before: '<p class="scene">' + w[0] + '</p>',
      fields: [{ label: 'What does it accidentally tell readers?', kind: 'choice', options: claims, answer: claims.indexOf(w[2]),
          mistakes: [{ test: function () { return true; }, msg: 'Picture the graph. What would a reader think the line, slices or bars mean?' }] },
        { label: 'Which graph should it have been?', kind: 'choice', options: opts, answer: opts.indexOf(w[1]),
          mistakes: [{ test: function () { return true; }, msg: 'Look at the data: ' + U.TOOL_CLUES[w[1]] + '.' }] }],
      success: 'Wrong graph, wrong message. A ' + w[1].toLowerCase() + ' fits: ' + U.TOOL_CLUES[w[1]] + '.',
      hint: '<p>Ask what a reader would believe from the shape: a line suggests change from point to point, slices suggest parts of one whole.</p>',
      solution: '<p>It suggests: ' + w[2].charAt(0).toLowerCase() + w[2].slice(1) + '. Use a <strong>' + w[1].toLowerCase() + '</strong>: ' + U.TOOL_CLUES[w[1]] + '.</p>'
    });
  }

  function make(index, nextName) {
    var name = nextName();
    return [graphQ, angleQ, readQ, histQ, scaleQ, backAngleQ, wrongQ][index](name);
  }
  make.questions = 7;
  U.BANK.l2 = make;
  U.graphQ = graphQ;
})();

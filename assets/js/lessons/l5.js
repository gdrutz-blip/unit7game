/*
 * Infographic Studio (the infographic project, D1.4)
 * Key move: an infographic tells one honest story about a data set: a clear question, the right graph for each part,
 * labels, units and a source, and a claim backed by numbers that doesn’t say more than the data shows.
 * Traps: a headline that claims cause, a missing source or units, percent of the wrong total.
 */
(function () {
  'use strict';
  var U = window.U7, f = U.fmt;

  function percentQ(name) {
    var c = [U.randInt(4, 10), U.randInt(4, 10), U.randInt(3, 9), U.randInt(2, 8)], tot = U.stat.sum(c);
    var modes = ['Walk', 'Bus', 'Car', 'Bike'], k = U.randInt(0, 3), pct = U.r1(c[k] / tot * 100);
    return new U.Q({
      prompt: name + ' is making the “How we get to school” part of the infographic. What percent of the class ' + (k === 0 ? 'walks' : k === 3 ? 'bikes' : 'comes by ' + modes[k].toLowerCase()) + '? (one decimal place)',
      before: U.table(['Way to school', 'Students'], modes.map(function (m, i) { return [m, c[i]]; })),
      fields: [{ label: 'Percent', kind: 'num', answer: pct, suffix: '%', tol: 0.051,
        mistakes: [{ value: U.r1(c[k] / 30 * 100), msg: 'Add up the table to find the whole class first. It isn’t always 30.' },
          { value: U.r1(c[k] / tot * 360), msg: 'That’s the angle for a circle graph. For a percent, multiply by 100.' }] }],
      success: c[k] + ' ÷ ' + tot + ' × 100 ≈ ' + f(pct) + '%.',
      hint: '<p>Add the table to get the whole class. Then part ÷ whole × 100.</p>',
      solution: U.steps(['Whole class: ' + c.join(' + ') + ' = ' + tot, c[k] + ' ÷ ' + tot + ' × 100 ≈ <strong>' + f(pct) + '%</strong>'])
    });
  }

  var HEADS = [
    { what: 'a scatter plot of screen time before bed and sleep that shows a strong negative relationship',
      opts: ['Students with more screen time before bed tend to sleep less', 'Screens steal your sleep!', 'Every gamer sleeps under 6 hours', 'Screen time has nothing to do with sleep'] },
    { what: 'a scatter plot of distance from school and trip time that shows a positive relationship',
      opts: ['Students who live farther away tend to have longer trips', 'Living far away makes you late', 'Everyone who lives 3 km away takes 30 minutes', 'Distance doesn’t matter for trip time'] },
    { what: 'a scatter plot of hours of practice and free throws made that shows a weak positive relationship',
      opts: ['Players who practise more tend to make a few more free throws', 'Practice guarantees you’ll score more', 'Every player who practised 5 h made 30 free throws', 'Practice makes no difference at all'] }
  ];
  function headlineQ(name) {
    var h = U.pick(HEADS), opts = U.shuffle(h.opts);
    return new U.Q({
      prompt: name + '’s infographic has ' + h.what + '. Which headline is honest?',
      fields: [{ label: 'Headline', kind: 'choice', options: opts, answer: opts.indexOf(h.opts[0]),
        mistakes: [{ test: function () { return true; }, msg: 'An honest headline says what the data shows: a trend (“tend to”). It doesn’t claim cause, say “every”, or ignore the relationship.' }] }],
      success: '“Tend to” describes the trend without claiming cause or saying it’s true for everyone.',
      hint: '<p>Cross out headlines that claim cause, say “every” or “always”, or say there’s no relationship when there is one.</p>',
      solution: '<p><strong>' + h.opts[0] + '.</strong> It describes the trend and doesn’t say more than the data shows.</p>'
    });
  }

  var PARTS = ['A title that asks or answers the question', 'Axis labels with units', 'The source of the data', 'A claim backed by numbers'];
  var PART_CLUE = ['Readers need to know what question the infographic is about.', 'Without units, “8” could be hours, minutes or anything.',
    'Readers can’t check data if they don’t know where it came from.', 'A graph alone doesn’t say what you found. Add one sentence with a number.'];
  function missingQ(name) {
    var k = U.randInt(0, 3);
    var have = ['A scatter plot of screen time and sleep', 'A circle graph of how students get to school'].concat(PARTS.filter(function (p, i) { return i !== k; }));
    return new U.Q({
      prompt: name + ' checks a draft infographic against the checklist. Here is what it has:',
      before: '<ul class="scene">' + U.shuffle(have).map(function (h) { return '<li>' + h + '</li>'; }).join('') + '</ul>',
      fields: [{ label: 'What is missing?', kind: 'choice', options: PARTS, answer: k,
        mistakes: [{ test: function () { return true; }, msg: 'That one is already on the list. Look for the checklist item that isn’t there.' }] }],
      success: PART_CLUE[k],
      hint: '<p>Checklist: title, labels with units, source, and a claim backed by numbers. Which one isn’t in the list?</p>',
      solution: '<p><strong>' + PARTS[k] + '</strong> is missing. ' + PART_CLUE[k] + '</p>'
    });
  }

  function rangeQ(name) {
    var n = U.randInt(8, 11), data = [];
    for (var i = 0; i < n; i++) data.push(U.randInt(0, 140));
    var hi = Math.max.apply(null, data), lo = Math.min.apply(null, data);
    return new U.Q({
      prompt: name + ' adds a fact box: “Texts sent in a day ranged from … to … .” Here is the data. What is the range?',
      before: '<p class="scene">' + data.join(', ') + '</p>',
      fields: [{ label: 'Range', kind: 'num', answer: hi - lo, suffix: 'texts',
        mistakes: [{ value: hi, msg: 'Range = highest − lowest. Subtract the lowest value.' }, { value: hi + lo, msg: 'Subtract the lowest from the highest, don’t add.' }] }],
      success: hi + ' − ' + lo + ' = ' + (hi - lo) + ' texts.',
      hint: '<p>Find the highest and the lowest values, then subtract.</p>',
      solution: U.steps(['Highest: ' + hi + ', lowest: ' + lo, hi + ' − ' + lo + ' = <strong>' + (hi - lo) + ' texts</strong>'])
    });
  }

  function freqQ(name) {
    var counts = [U.randInt(2, 6), U.randInt(6, 12), U.randInt(4, 10), U.randInt(1, 5)], n = U.stat.sum(counts);
    var total = counts[1] + 2 * counts[2] + 3 * counts[3], mean = total / n, ans = U.r1(mean);
    return new U.Q({
      prompt: name + ' surveyed the class about siblings. What is the mean number of siblings? (one decimal place)',
      before: U.table(['Siblings', 'Students'], [[0, counts[0]], [1, counts[1]], [2, counts[2]], [3, counts[3]]]),
      fields: [{ label: 'Mean', kind: 'num', answer: ans, suffix: 'siblings', tol: 0.051,
        mistakes: [{ value: U.r1(n / 4), msg: 'That’s students per row. Find the total number of siblings: multiply each row, then add.' },
          { value: 1.5, msg: 'Each row has a different number of students, so you can’t just average 0, 1, 2 and 3.' }] }],
      success: 'Total siblings ' + total + ' ÷ ' + n + ' students ≈ ' + f(ans) + '.',
      hint: '<p>Total siblings = 0 × ' + counts[0] + ' + 1 × ' + counts[1] + ' + 2 × ' + counts[2] + ' + 3 × ' + counts[3] + '. Then divide by the number of students.</p>',
      solution: U.steps(['Siblings: 0 × ' + counts[0] + ' + 1 × ' + counts[1] + ' + 2 × ' + counts[2] + ' + 3 × ' + counts[3] + ' = ' + total,
        'Students: ' + counts.join(' + ') + ' = ' + n, total + ' ÷ ' + n + ' ≈ <strong>' + f(ans) + '</strong>'])
    });
  }

  function graphPartQ(name) { return U.graphQ(name); }

  function make(index, nextName) {
    var name = nextName();
    return [percentQ, headlineQ, missingQ, rangeQ, freqQ, graphPartQ][index](name);
  }
  U.BANK.l5 = make;
})();

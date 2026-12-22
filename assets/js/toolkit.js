/*
 * The Unit 7 Toolkit, as a panel on every game page.
 * The same key words, graph choices and fact-check list as the student toolkit, plus "Which graph?".
 * The calculator is a separate button (calculators are allowed in Unit 7).
 * Closed by default. Nothing here is sent anywhere.
 */
(function () {
  'use strict';
  var U = window.U7;
  var bar = document.querySelector('.topbar');
  if (!bar || document.body.classList.contains('teacher-page')) return;

  function rows(list) { return '<ul>' + list.map(function (r) { return '<li>' + r + '</li>'; }).join('') + '</ul>'; }

  var SECTIONS = [
    ['Key words', rows([
      '<strong>One-variable data:</strong> one piece of information for each person (favourite app, sleep).',
      '<strong>Two-variable data:</strong> two measurements for each person, paired (screen time and sleep).',
      '<strong>Continuous:</strong> measured, can be any value in a range (7.25 h). <strong>Discrete:</strong> counted (3 siblings).',
      '<strong>Independent variable:</strong> the one that might cause the change. It goes across (horizontal axis).',
      '<strong>Dependent variable:</strong> the one that responds. It goes up (vertical axis).'])],
    ['Typical values', rows([
      '<strong>Mean:</strong> add all the values, divide by how many there are.',
      '<strong>Median:</strong> put the values in order and take the middle (or halfway between the two middle values).',
      '<strong>Range:</strong> highest − lowest.',
      'An <strong>outlier</strong> pulls the mean much more than the median.'])],
    ['Which graph?', rows(U.TOOLS.map(function (t) { return '<strong>' + t + ':</strong> ' + U.TOOL_CLUES[t]; })) +
      '<p>Every graph needs a title, labelled axes with units, an even scale and its source.</p>'],
    ['Circle graphs and percents', rows([
      'Angle = part ÷ whole × 360°.',
      'Percent = part ÷ whole × 100.',
      'Class of 30: each student is 12° (and about 3.3%).'])],
    ['Describing a relationship', rows([
      '<strong>Direction:</strong> positive (up to the right), negative (down to the right) or none.',
      '<strong>Strength:</strong> strong (close to a line) or weak (a loose cloud).',
      '<strong>Outlier:</strong> a point far from the trend. Name it and say why it might be different.',
      '<strong>Line of best fit:</strong> follow it to predict. Change ÷ change gives how much y changes for each 1 of x.',
      'A relationship does <strong>not</strong> prove that one thing causes the other.'])],
    ['Fact-check a graph', rows([
      'Where does the vertical axis start? If not at 0, measure the bars from where it starts.',
      'Are the jumps on the scale even?',
      'Do pictures grow in two directions?',
      'How many were asked, and who? Is the sample biased?',
      'Is part of the time left out?',
      'Is the source named?'])]
  ];

  var toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'calc-toggle';
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', 'tk-panel');
  toggle.innerHTML = '<span aria-hidden="true">📐</span><span class="calc-toggle-text"> Toolkit</span>';
  toggle.setAttribute('aria-label', 'Toolkit');
  bar.insertBefore(toggle, bar.querySelector('.score'));

  var panel = document.createElement('section');
  panel.id = 'tk-panel';
  panel.className = 'calc-panel tk-panel';
  panel.hidden = true;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'false');
  panel.setAttribute('aria-label', 'Unit 7 Toolkit');
  panel.innerHTML =
    '<div class="calc-head"><span class="calc-title">Unit 7 Toolkit</span>' +
    '<button type="button" class="calc-close" aria-label="Close the Toolkit">✕</button></div>' +
    '<div class="tk-body">' + SECTIONS.map(function (s, k) {
      return '<details' + (k === 0 ? ' open' : '') + '><summary>' + s[0] + '</summary>' + s[1] + '</details>';
    }).join('') + '</div>' +
    '<p class="calc-note">Same ideas as your Unit 7 Toolkit sheet.</p>';
  document.body.appendChild(panel);

  function open() {
    document.dispatchEvent(new CustomEvent('u7-panel', { detail: 'tk' }));
    panel.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
    toggle.classList.add('on');
    panel.querySelector('summary').focus({ preventScroll: true });
  }
  function close() {
    panel.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.classList.remove('on');
    toggle.focus({ preventScroll: true });
  }
  toggle.addEventListener('click', function () { if (panel.hidden) open(); else close(); });
  // Opening the calculator closes the Toolkit (they sit in the same spot).
  document.addEventListener('u7-panel', function (e) {
    if (e.detail !== 'tk' && !panel.hidden) { panel.hidden = true; toggle.setAttribute('aria-expanded', 'false'); toggle.classList.remove('on'); }
  });
  panel.querySelector('.calc-close').addEventListener('click', close);
  panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
})();

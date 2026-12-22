/*
 * Boss rounds. Each one mixes questions from the lesson games, plus "Which graph?" questions.
 * Load the lesson files a boss uses before this file.
 *
 * Halfway Check: after Lesson 2: Lessons 1 and 2.
 * Deadline Day: after the project (unit review): the whole unit, in the order of the test.
 */
(function () {
  'use strict';
  var U = window.U7;

  function from(bank, idxs) { return function (nextName) { return U.BANK[bank](U.pick(idxs), nextName); }; }
  function graph() { return function (nextName) { return U.graphQ(nextName()); }; }

  var HALFWAY = [
    from('l1', [0, 1]),
    from('l1', [2]),
    from('l1', [3, 4, 5]),
    graph(),
    from('l2', [1, 5]),
    from('l2', [2, 3]),
    from('l2', [4])
  ];
  var GRAND = [
    from('l1', [3, 4, 5]),
    from('l1', [0, 1, 2]),
    graph(),
    from('l2', [1, 5]),
    from('l2', [2, 3]),
    from('l3', [0, 1, 4]),
    from('l3', [2, 3]),
    from('l4', [0, 1]),
    from('l4', [2, 3, 4]),
    from('l4', [5])
  ];

  U.BANK.halfway = function (index, nextName) { return HALFWAY[index](nextName); };
  U.BANK.halfway.questions = HALFWAY.length;
  U.BANK.grand = function (index, nextName) { return GRAND[index](nextName); };
  U.BANK.grand.questions = GRAND.length;
})();

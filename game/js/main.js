// Harbour Lights Soccer — boot, frame loop, screenshot scenes, autotest.
// One job: start the game, run one frame after another, set up the four
// frozen screenshot scenes (?shot=), and run the scripted self-test
// (?autotest=1) that proves the game plays from kickoff to full time.
(function () {
  'use strict';
  var HLS = window.HLS || (window.HLS = {});

  window.__errors = [];
  window.addEventListener('error', function (e) {
    window.__errors.push(String(e.message || e.error || 'error'));
  });

  function params() {
    try {
      return new URLSearchParams(window.location.search);
    } catch (e) {
      return { get: function () { return null; } };
    }
  }

  // Put the world into a fixed, photogenic state for a screenshot.
  // The world is frozen: nothing moves, the clock and the beam hold still.
  function applyShotScene(state, shot) {
    var i, p;
    HLS.startMatch(state);
    state.frozen = true;
    state.time = 6.5;
    if (shot === 'kickoff') {
      state.phase = 'kickoff';
      state.phaseTimer = 99;
    } else if (shot === 'play') {
      state.scoreHome = 1;
      state.matchTime = (26 + 53 / 60) / 90 * HLS.MATCH_REAL_SECONDS;
      state.phase = 'play';
      place(state, 'home', 1, 150, 440);
      place(state, 'home', 2, 860, 400);
      place(state, 'home', 3, 380, 580);
      place(state, 'home', 4, 700, 430);
      place(state, 'home', 5, 770, 520);
      place(state, 'away', 1, 1130, 440);
      place(state, 'away', 2, 880, 300);
      place(state, 'away', 3, 790, 380);
      place(state, 'away', 4, 745, 470);
      place(state, 'away', 5, 800, 560);
      giveBall(state, 'home', 4);
    } else if (shot === 'goal') {
      state.scoreHome = 2;
      state.scoreAway = 1;
      state.matchTime = (50 + 46 / 60) / 90 * HLS.MATCH_REAL_SECONDS;
      state.phase = 'goal';
      state.goalText = 'EMBER ROVERS score — 2–1';
      state.excitement = 1;
      HLS.spawnConfetti(state);
      place(state, 'home', 1, 150, 440);
      place(state, 'home', 2, 420, 660);
      place(state, 'home', 3, 560, 300);
      place(state, 'home', 4, 700, 470);
      place(state, 'home', 5, 1080, 480);
      place(state, 'away', 1, 1130, 500);
      place(state, 'away', 2, 900, 660);
      place(state, 'away', 3, 880, 380);
      place(state, 'away', 4, 760, 560);
      place(state, 'away', 5, 960, 620);
      state.ball.owner = null;
      state.ball.x = 1172;
      state.ball.y = 462;
      state.ball.z = 0;
      state.ball.vx = 0;
      state.ball.vy = 0;
      state.ball.vz = 0;
      for (i = 0; i < state.players.length; i++) {
        p = state.players[i];
        if (p.team === 'home' && p.num === 5) state.goalScorer = p;
      }
      HLS.pickControlled(state);
    } else if (shot === 'fulltime') {
      state.scoreHome = 2;
      state.scoreAway = 1;
      state.matchTime = HLS.MATCH_REAL_SECONDS;
      state.phase = 'fulltime';
      place(state, 'home', 1, 150, 440);
      place(state, 'home', 2, 420, 700);
      place(state, 'home', 3, 560, 300);
      place(state, 'home', 4, 700, 470);
      place(state, 'home', 5, 640, 520);
      place(state, 'away', 1, 1130, 440);
      place(state, 'away', 2, 900, 660);
      place(state, 'away', 3, 880, 380);
      place(state, 'away', 4, 700, 620);
      place(state, 'away', 5, 960, 620);
      state.ball.owner = null;
      state.ball.x = 690;
      state.ball.y = 500;
      state.ball.z = 0;
      state.ball.vx = 0;
      state.ball.vy = 0;
      state.ball.vz = 0;
      HLS.pickControlled(state);
    }
  }

  function place(state, team, num, x, y) {
    var i, p;
    for (i = 0; i < state.players.length; i++) {
      p = state.players[i];
      if (p.team === team && p.num === num) {
        p.x = x; p.y = y;
        p.vx = 0; p.vy = 0;
        return;
      }
    }
  }

  function giveBall(state, team, num) {
    var i, p;
    for (i = 0; i < state.players.length; i++) {
      p = state.players[i];
      if (p.team === team && p.num === num) {
        state.ball.owner = p;
        state.ball.lastTouch = p;
        HLS.stickBallToOwner(state);
        HLS.pickControlled(state);
        return;
      }
    }
  }

  // ---- Autotest: a scripted play-through, run headlessly. ----
  function runAutotest(state) {
    var results = [];
    var pass = 0, fail = 0;
    var input = HLS.input;

    function check(name, cond) {
      results.push((cond ? 'PASS' : 'FAIL') + ' ' + name);
      if (cond) pass++; else fail++;
    }
    function frames(n) {
      for (var i = 0; i < n; i++) {
        HLS.updateWorld(state, input, 1 / 60);
      }
    }
    // Step frames until a condition holds (a goal can stretch a phase).
    function framesUntil(cond, maxFrames) {
      for (var i = 0; i < maxFrames; i++) {
        HLS.updateWorld(state, input, 1 / 60);
        if (cond()) return true;
      }
      return cond();
    }

    // 1. Kickoff, then play on the timer.
    check('starts in kickoff phase', state.phase === 'kickoff');
    frames(90);
    check('kickoff timer reaches play', state.phase === 'play');

    // 2. Keyboard movement moves the controlled player.
    var you = state.controlled;
    var x0 = you.x;
    input.pressKey('d');
    frames(30);
    input.releaseKey('d');
    check('keyboard move changes position', you.x > x0 + 20);

    // 3. A pass leaves the foot and reaches a team-mate.
    var passesBefore = state.stats.passes;
    input.pressKey(' ');
    frames(45);
    check('pass is kicked and received by a team-mate',
      state.stats.passes === passesBefore + 1 &&
      !!state.ball.owner && state.ball.owner.team === 'home' &&
      state.ball.owner !== you);

    // 4. A shot leaves the foot fast and rises.
    you = state.controlled;
    state.ball.owner = you;
    you.x = 1000; you.y = 300;
    HLS.stickBallToOwner(state);
    input.pressKey('x');
    frames(6);
    var shotSpeed = Math.sqrt(state.ball.vx * state.ball.vx +
      state.ball.vy * state.ball.vy);
    check('shot is fast and rises',
      !state.ball.owner && shotSpeed > 400 && state.ball.z > 0);

    // 5. A ball in the mouth scores and the goal phase shows.
    var scoreBefore = state.scoreHome;
    state.ball.owner = null;
    state.ball.x = HLS.PITCH.x + HLS.PITCH.w - 12;
    state.ball.y = HLS.PITCH_CY;
    state.ball.z = 0; state.ball.vz = 0;
    state.ball.vx = 300; state.ball.vy = 0;
    frames(10);
    check('goal scores and goal phase shows',
      state.scoreHome === scoreBefore + 1 && state.phase === 'goal');

    // 6. After the celebration the match resumes.
    check('match resumes after goal',
      framesUntil(function () { return state.phase === 'play'; }, 600));

    // 7. The clock runs out to full time.
    state.matchTime = HLS.MATCH_REAL_SECONDS - 0.5;
    check('clock reaches full time',
      framesUntil(function () { return state.phase === 'fulltime'; }, 600));

    // 8. Restart brings back a fresh kickoff.
    input.pressKey('r');
    frames(5);
    input.releaseKey('r');
    check('restart resets to kickoff, 0-0',
      state.phase === 'kickoff' && state.scoreHome === 0 &&
      state.scoreAway === 0);

    // 9. Sprint drains stamina, resting recovers it. Sprint toward our
    // own goal so no defender can catch the run and spoil the reading.
    frames(90);
    var sprinter = state.controlled;
    var stam0 = sprinter.stamina;
    input.pressKey('shift');
    input.pressKey('a');
    frames(60);
    input.releaseKey('shift');
    input.releaseKey('a');
    var drained = sprinter.stamina < stam0 - 3;
    frames(180);
    check('sprint drains stamina and rest recovers it',
      drained && sprinter.stamina > 90);

    // 10. A mouse click passes toward the click.
    state.ball.owner = state.controlled;
    state.controlled.x = 700; state.controlled.y = 440;
    HLS.stickBallToOwner(state);
    passesBefore = state.stats.passes;
    input.clickAt(1000, 300, false);
    frames(45);
    check('mouse click passes the ball',
      state.stats.passes === passesBefore + 1);

    // 11. Nothing errored along the way.
    check('no page errors during the test', window.__errors.length === 0);

    var summary = 'AUTOTEST ' + pass + '/' + (pass + fail) +
      (fail === 0 ? ' PASS' : ' FAIL');
    var detail = summary + '\n' + results.join('\n');
    window.__autotest = { pass: pass, fail: fail, results: results };
    document.title = summary;
    var box = document.getElementById('autotest');
    if (box) {
      box.style.display = 'block';
      box.textContent = detail;
    }
    return fail === 0;
  }

  HLS.boot = function () {
    var canvas = document.getElementById('game');
    var ctx = canvas.getContext('2d');
    HLS.input.attach(canvas);
    var state = HLS.createMatch();
    window.__hlsState = state;   // headless play-tests read the live state
    var q = params();
    var shot = q.get('shot');
    var autotest = q.get('autotest') === '1';

    if (shot) {
      applyShotScene(state, shot);
    }
    if (autotest) {
      runAutotest(state);
    }

    var last = performance.now();
    function frame(now) {
      var dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!state.frozen) HLS.updateWorld(state, HLS.input, dt);
      HLS.drawGame(ctx, state);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  };

  document.addEventListener('DOMContentLoaded', function () {
    try {
      HLS.boot();
    } catch (e) {
      window.__errors.push('boot: ' + (e && e.message));
      throw e;
    }
  });
})();

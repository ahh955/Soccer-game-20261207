// Harbour Lights Soccer — match state: teams, clock, phases, goals.
// One job: own the state object and the rules that move it between
// kickoff, play, goal and full time. Physics and AI live elsewhere.
(function () {
  'use strict';
  var HLS = window.HLS || (window.HLS = {});

  function formationSpot(teamKey, slot, ballX, ballY) {
    var pitch = HLS.PITCH;
    var fx = slot.fx, fy = slot.fy;
    if (teamKey === 'away') fx = 1 - fx;   // away mirrors the home shape
    var x = pitch.x + fx * pitch.w;
    var y = pitch.y + fy * pitch.h;
    // The whole shape leans toward the ball, so the team stays compact.
    x += (ballX - HLS.PITCH_CX) * 0.16;
    y += (ballY - HLS.PITCH_CY) * 0.16;
    return { x: x, y: y };
  }

  function makePlayer(teamKey, slot, ballX, ballY) {
    var spot = formationSpot(teamKey, slot, ballX, ballY);
    return {
      team: teamKey,
      num: slot.num,
      role: slot.role,
      x: spot.x, y: spot.y,
      homeX: spot.x, homeY: spot.y,
      vx: 0, vy: 0,
      fx: teamKey === 'home' ? 1 : -1, fy: 0,
      stamina: HLS.STAMINA_MAX,
      pressTimer: 0,
      tackleCd: 0,
      passCd: 0,
      shootCd: 0,
      gkHold: 0,
      controlled: false
    };
  }

  HLS.createMatch = function () {
    var state = {
      phase: 'kickoff',          // kickoff | play | goal | fulltime
      phaseTimer: HLS.KICKOFF_SECONDS,
      matchTime: 0,              // real seconds of play
      scoreHome: 0,
      scoreAway: 0,
      players: [],
      ball: {
        x: HLS.PITCH_CX, y: HLS.PITCH_CY, z: 0,
        vx: 0, vy: 0, vz: 0,
        owner: null,             // player object, or null while loose
        passTarget: null,
        spin: 0,
        lastTouch: null
      },
      controlled: null,          // the player you drive
      kickoffTeam: 'home',
      goalScorer: null,
      goalText: '',
      confetti: [],
      excitement: 0,             // crowd jump energy, 0..1
      time: 0,                   // decorative clock (beam, crowd bob)
      frozen: false,             // screenshot scenes freeze the world
      stats: { passes: 0, shots: 0, tackles: 0 }
    };
    HLS.resetPositions(state, 'home');
    return state;
  };

  // Put everyone on their formation spots and the ball on the centre spot.
  // kickoffTeam takes the kick-off: its midfielder owns the ball.
  HLS.resetPositions = function (state, kickoffTeam) {
    var i, slot, p;
    state.players = [];
    for (i = 0; i < HLS.FORMATION.length; i++) {
      slot = HLS.FORMATION[i];
      p = makePlayer('home', slot, HLS.PITCH_CX, HLS.PITCH_CY);
      state.players.push(p);
      p = makePlayer('away', slot, HLS.PITCH_CX, HLS.PITCH_CY);
      state.players.push(p);
    }
    state.kickoffTeam = kickoffTeam;
    state.ball.x = HLS.PITCH_CX;
    state.ball.y = HLS.PITCH_CY;
    state.ball.z = 0;
    state.ball.vx = 0;
    state.ball.vy = 0;
    state.ball.vz = 0;
    state.ball.passTarget = null;
    state.ball.spin = 0;
    state.ball.owner = null;
    for (i = 0; i < state.players.length; i++) {
      p = state.players[i];
      if (p.team === kickoffTeam && p.num === HLS.PLAYER_CONTROLLED_NUM) {
        state.ball.owner = p;
        p.x = HLS.PITCH_CX - (kickoffTeam === 'home' ? 22 : -22);
        p.y = HLS.PITCH_CY;
      }
      p.vx = 0; p.vy = 0;
      p.pressTimer = 0; p.tackleCd = 0; p.gkHold = 0;
    }
    // Kickoff bubble: nobody but the taker starts inside 120 px of the
    // centre spot, so the taker gets a clean first touch.
    for (i = 0; i < state.players.length; i++) {
      p = state.players[i];
      if (state.ball.owner === p) continue;
      var dx = p.x - HLS.PITCH_CX, dy = p.y - HLS.PITCH_CY;
      var dd = Math.sqrt(dx * dx + dy * dy);
      if (dd < 120 && dd > 0.01) {
        p.x = HLS.PITCH_CX + (dx / dd) * 120;
        p.y = HLS.PITCH_CY + (dy / dd) * 120;
      }
    }
    HLS.pickControlled(state);
  };

  // You drive your team's midfielder when your team has the ball, and the
  // nearest outfield team-mate to the ball when the other team has it.
  // The keeper is never yours to drive: after a save he plays it out.
  HLS.pickControlled = function (state) {
    var i, p, best = null, bestD = 1e9, d;
    if (state.ball.owner && state.ball.owner.team === 'home' &&
        state.ball.owner.role !== 'GK') {
      best = state.ball.owner;
    } else {
      for (i = 0; i < state.players.length; i++) {
        p = state.players[i];
        if (p.team !== 'home' || p.role === 'GK') continue;
        d = HLS.dist(p.x, p.y, state.ball.x, state.ball.y);
        if (d < bestD) { bestD = d; best = p; }
      }
    }
    for (i = 0; i < state.players.length; i++) {
      state.players[i].controlled = false;
    }
    if (best) {
      best.controlled = true;
      state.controlled = best;
    }
  };

  HLS.matchMinutes = function (state) {
    return (state.matchTime / HLS.MATCH_REAL_SECONDS) * HLS.MATCH_MINUTES;
  };

  HLS.halfLabel = function (state) {
    if (state.phase === 'fulltime') return 'FULL TIME';
    if (state.phase === 'goal') return 'GOAL!';
    if (state.phase === 'kickoff') return 'KICK OFF';
    return HLS.matchMinutes(state) < 45 ? '1ST HALF' : '2ND HALF';
  };

  HLS.startKickoff = function (state, kickoffTeam) {
    HLS.resetPositions(state, kickoffTeam);
    state.phase = 'kickoff';
    state.phaseTimer = HLS.KICKOFF_SECONDS;
    state.goalScorer = null;
    state.goalText = '';
  };

  HLS.startMatch = function (state) {
    state.scoreHome = 0;
    state.scoreAway = 0;
    state.matchTime = 0;
    state.confetti = [];
    state.excitement = 0;
    state.stats = { passes: 0, shots: 0, tackles: 0 };
    HLS.startKickoff(state, 'home');
  };

  // The ball crossed a goal line inside the mouth.
  HLS.onGoal = function (state, scoringTeam) {
    var scorer;
    if (scoringTeam === 'home') {
      state.scoreHome += 1;
    } else {
      state.scoreAway += 1;
    }
    scorer = state.ball.lastTouch;
    state.goalScorer = scorer;
    state.goalText = HLS.TEAMS[scoringTeam].name + ' score — ' +
      state.scoreHome + '–' + state.scoreAway;
    state.phase = 'goal';
    state.phaseTimer = HLS.GOAL_SECONDS;
    state.excitement = 1;
    HLS.spawnConfetti(state);
    HLS.soundGoal();
    HLS.soundWhistle(1);
  };

  HLS.spawnConfetti = function (state) {
    var rng = HLS.makeRng(20261207);
    var colours = ['#ffd23e', '#e5484d', '#2f6fed', '#ffffff', '#37c978', '#ff8a3d'];
    var i;
    state.confetti = [];
    for (i = 0; i < 170; i++) {
      state.confetti.push({
        x: HLS.PITCH.x + rng() * HLS.PITCH.w,
        y: HLS.PITCH.y + rng() * HLS.PITCH.h * 0.55,
        vy: 60 + rng() * 90,
        sway: rng() * Math.PI * 2,
        swaySpeed: 1.5 + rng() * 2.5,
        size: 4 + rng() * 5,
        colour: colours[i % colours.length],
        rot: rng() * Math.PI
      });
    }
  };

  // Advance the clock and the phase timers. Called once per frame.
  HLS.updateMatchClock = function (state, dt) {
    if (state.frozen) return;
    state.time += dt;
    if (state.excitement > 0) {
      state.excitement = Math.max(0, state.excitement - dt / 3.2);
    }
    if (state.phase === 'play') {
      state.matchTime += dt;
      if (state.matchTime >= HLS.MATCH_REAL_SECONDS) {
        state.matchTime = HLS.MATCH_REAL_SECONDS;
        state.phase = 'fulltime';
        state.phaseTimer = 0;
        HLS.soundWhistle(3);
        return;
      }
    } else if (state.phase === 'kickoff' || state.phase === 'goal') {
      state.phaseTimer -= dt;
      if (state.phaseTimer <= 0) {
        if (state.phase === 'kickoff') {
          state.phase = 'play';
        } else {
          // The team that conceded kicks off again.
          var conceding = state.goalScorer &&
            state.goalScorer.team === 'home' ? 'away' : 'home';
          HLS.startKickoff(state, conceding);
        }
      }
    }
  };
})();

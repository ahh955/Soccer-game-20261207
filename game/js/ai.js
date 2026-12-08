// Harbour Lights Soccer — the computer-controlled players and the frame.
// One job: decide what every player who is not you does, and run one
// frame of the world: your input, their decisions, the ball, the clock.
(function () {
  'use strict';
  var HLS = window.HLS || (window.HLS = {});
  var pitch = HLS.PITCH;

  function goalXFor(teamKey) {
    return teamKey === 'home' ? pitch.x + pitch.w : pitch.x;
  }

  function nearestOpponentTo(state, x, y, teamKey) {
    var i, p, d, best = null, bestD = 1e9;
    for (i = 0; i < state.players.length; i++) {
      p = state.players[i];
      if (p.team === teamKey) continue;
      d = HLS.dist(p.x, p.y, x, y);
      if (d < bestD) { bestD = d; best = p; }
    }
    return best;
  }

  function nearestTeammateToBall(state, teamKey, exclude) {
    var i, p, d, best = null, bestD = 1e9;
    for (i = 0; i < state.players.length; i++) {
      p = state.players[i];
      if (p.team !== teamKey || p === exclude || p.role === 'GK') continue;
      d = HLS.dist(p.x, p.y, state.ball.x, state.ball.y);
      if (d < bestD) { bestD = d; best = p; }
    }
    return best;
  }

  // The keeper guards his own line, slides with the ball, and dives
  // across when a hard shot is coming at his goal.
  HLS.updateKeeper = function (state, keeper, dt) {
    var b = state.ball;
    var myLine = keeper.team === 'home' ? pitch.x : pitch.x + pitch.w;
    var guardX = keeper.team === 'home'
      ? pitch.x + 30 : pitch.x + pitch.w - 30;
    var mouthTop = HLS.PITCH_CY - HLS.GOAL_MOUTH / 2;
    var mouthBot = HLS.PITCH_CY + HLS.GOAL_MOUTH / 2;

    // A shot is coming: dive for where it will cross the line.
    var ballSpeed = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
    var comingAtMe = keeper.team === 'home' ? b.vx < -80 : b.vx > 80;
    var nearLine = Math.abs(b.x - myLine) < 470;
    if (!b.owner && ballSpeed > 480 && comingAtMe && nearLine && b.z < 40) {
      var t = (myLine - b.x) / (b.vx || 1);
      var crossY = b.y + b.vy * Math.max(0, t);
      crossY = HLS.clamp(crossY, mouthTop - 26, mouthBot + 26);
      HLS.steerPlayer(keeper, guardX, crossY, HLS.GK_SPEED * 1.4, dt);
      return;
    }
    // Otherwise hold the line, shading toward the ball.
    var baseY = HLS.clamp(b.y, mouthTop - 14, mouthBot + 14);
    baseY = HLS.lerp(HLS.PITCH_CY, baseY, 0.72);
    HLS.steerPlayer(keeper, guardX, baseY, HLS.GK_SPEED, dt);
  };

  // A computer carrier dribbles at the goal, bends away from the nearest
  // defender, shoots when close, and passes when he is being pressed.
  HLS.updateCarrierAI = function (state, carrier, dt) {
    var b = state.ball;
    var gx = goalXFor(carrier.team);
    var distGoal = HLS.dist(carrier.x, carrier.y, gx, HLS.PITCH_CY);
    carrier.passCd = Math.max(0, carrier.passCd - dt);
    carrier.shootCd = Math.max(0, carrier.shootCd - dt);

    if (carrier.shootCd <= 0 && distGoal < 310) {
      var aimY = HLS.PITCH_CY + (HLS.PITCH_CY - carrier.y) * 0.15;
      HLS.doShoot(state, carrier, aimY);
      return;
    }
    if (carrier.pressTimer > 0.22 && carrier.passCd <= 0) {
      var mate = HLS.choosePassTarget(state, carrier,
        gx, HLS.PITCH_CY);
      if (mate) {
        HLS.doPass(state, carrier, mate.x, mate.y);
        return;
      }
    }
    var dx = gx - carrier.x, dy = HLS.PITCH_CY - carrier.y;
    var d = Math.sqrt(dx * dx + dy * dy) || 1;
    dx /= d; dy /= d;
    // Bend away from the nearest defender crowding the dribble.
    var foe = nearestOpponentTo(state, carrier.x, carrier.y, carrier.team);
    if (foe && HLS.dist(foe.x, foe.y, carrier.x, carrier.y) < 78) {
      var push = HLS.angleTo(foe.x, foe.y, carrier.x, carrier.y);
      dx += Math.cos(push) * 0.55;
      dy += Math.sin(push) * 0.55;
      var dl = Math.sqrt(dx * dx + dy * dy) || 1;
      dx /= dl; dy /= dl;
    }
    var tx = carrier.x + dx * 60, ty = carrier.y + dy * 60;
    ty = HLS.clamp(ty, pitch.y + 30, pitch.y + pitch.h - 30);
    HLS.steerPlayer(carrier, tx, ty, HLS.AI_SPEED, dt);
    carrier.stamina = Math.min(HLS.STAMINA_MAX,
      carrier.stamina + HLS.STAMINA_REGEN * dt);
  };

  // Everyone else: meet a pass aimed at you, press the ball, chase a
  // loose ball, or hold a shape that leans toward the play.
  HLS.updateOffBallAI = function (state, p, dt) {
    var b = state.ball;
    var ballX = b.x, ballY = b.y;
    if (b.passTarget === p) {
      // A pass is coming to you: run onto it.
      HLS.steerPlayer(p, ballX, ballY, HLS.AI_SPEED * 1.12, dt);
      return;
    }
    if (!b.owner) {
      // Loose ball: the nearest player of each team goes and gets it.
      var nearest = nearestTeammateToBall(state, p.team, null);
      if (nearest === p) {
        HLS.steerPlayer(p, ballX, ballY, HLS.AI_SPEED * 1.08, dt);
        return;
      }
    }
    if (b.owner && b.owner.team !== p.team) {
      // Defending: the two closest outfielders press the carrier.
      var first = nearestTeammateToBall(state, p.team, null);
      var second = null, secondD = 1e9, i, q, d;
      for (i = 0; i < state.players.length; i++) {
        q = state.players[i];
        if (q.team !== p.team || q.role === 'GK' || q === first) continue;
        d = HLS.dist(q.x, q.y, b.owner.x, b.owner.y);
        if (d < secondD) { secondD = d; second = q; }
      }
      if (p === first || p === second) {
        // Press from a stand-off: hover just off the carrier and lean
        // on him instead of running straight through him.
        var ang = HLS.angleTo(b.owner.x, b.owner.y, p.x, p.y);
        HLS.steerPlayer(p,
          b.owner.x + Math.cos(ang) * 34,
          b.owner.y + Math.sin(ang) * 34,
          HLS.AI_SPEED * 1.05, dt);
        return;
      }
    }
    // Hold the team shape, leaning toward the ball.
    var slot = null;
    for (var s = 0; s < HLS.FORMATION.length; s++) {
      if (HLS.FORMATION[s].num === p.num) { slot = HLS.FORMATION[s]; break; }
    }
    var fx = slot.fx, fy = slot.fy;
    if (p.team === 'away') fx = 1 - fx;
    var tx = pitch.x + fx * pitch.w + (ballX - HLS.PITCH_CX) * 0.30;
    var ty = pitch.y + fy * pitch.h + (ballY - HLS.PITCH_CY) * 0.30;
    // Forwards stay high, defenders stay home.
    if (p.role === 'DF') {
      tx = pitch.x + fx * pitch.w + (ballX - HLS.PITCH_CX) * 0.18;
    }
    HLS.steerPlayer(p, tx, ty, HLS.AI_SPEED * 0.92, dt);
    p.stamina = Math.min(HLS.STAMINA_MAX,
      p.stamina + HLS.STAMINA_REGEN * dt);
  };

  // One frame of the world. input is the HLS.input object.
  HLS.updateWorld = function (state, input, dt) {
    var i, p;
    if (state.frozen) return;

    HLS.updateMatchClock(state, dt);
    HLS.stepConfetti(state, dt);

    if (state.phase === 'fulltime') {
      if (input.consume('restart')) HLS.startMatch(state);
      return;
    }
    if (state.phase === 'kickoff' || state.phase === 'goal') {
      // During kickoff the ball sits with the taker; during a goal it
      // stays in the net while the crowd celebrates.
      if (state.phase === 'kickoff') HLS.stickBallToOwner(state);
      if (input.consume('restart')) HLS.startMatch(state);
      return;
    }

    // --- play ---
    var you = state.controlled;
    var sprinting = false;
    if (you) {
      var iv = input.moveVector();
      sprinting = input.sprintHeld() && you.stamina > HLS.STAMINA_MIN_SPRINT;
      HLS.drivePlayer(you, iv.x, iv.y, sprinting, dt);
      HLS.regenStamina(you, dt, sprinting);
      you.passCd = Math.max(0, you.passCd - dt);
      you.shootCd = Math.max(0, you.shootCd - dt);

      if (state.ball.owner === you) {
        if (you.passCd <= 0 && input.consume('pass')) {
          var aim = input.aimPoint();
          HLS.doPass(state, you, aim.x, aim.y);
        } else if (you.shootCd <= 0 && input.consume('shoot')) {
          var aim2 = input.aimPoint();
          HLS.doShoot(state, you, aim2.y);
        }
      } else if (input.consume('pass') || input.consume('shoot')) {
        // No ball: a click switches control to the nearest team-mate.
        HLS.pickControlled(state);
      }
    }
    if (input.consume('restart')) {
      HLS.startMatch(state);
      return;
    }

    // The keeper who just saved holds the ball, then plays it out.
    for (i = 0; i < state.players.length; i++) {
      p = state.players[i];
      if (p.role === 'GK' && state.ball.owner === p && p.gkHold > 0) {
        p.gkHold -= dt;
        if (p.gkHold <= 0) {
          var mate = null, md = 1e9, m, dd;
          for (var k = 0; k < state.players.length; k++) {
            m = state.players[k];
            if (m.team !== p.team || m.role === 'GK') continue;
            dd = HLS.dist(m.x, m.y, p.x, p.y);
            if (dd < md) { md = dd; mate = m; }
          }
          if (mate) HLS.doPass(state, p, mate.x, mate.y);
        }
      }
    }

    for (i = 0; i < state.players.length; i++) {
      p = state.players[i];
      if (p.controlled) continue;
      if (p.role === 'GK') {
        HLS.updateKeeper(state, p, dt);
      } else if (state.ball.owner === p) {
        HLS.updateCarrierAI(state, p, dt);
      } else {
        HLS.updateOffBallAI(state, p, dt);
      }
    }

    HLS.stepBall(state, dt);
    HLS.stepTackles(state, dt);
    HLS.separatePlayers(state);
  };
})();

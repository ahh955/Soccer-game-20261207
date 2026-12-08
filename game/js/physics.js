// Harbour Lights Soccer — movement, ball physics and the actions.
// One job: integrate the world one step at a time — players run,
// the ball rolls and rises, passes travel, shots fly, tackles land,
// goals count. No decisions here; the AI and the input decide.
(function () {
  'use strict';
  var HLS = window.HLS || (window.HLS = {});
  var pitch = HLS.PITCH;

  function clampToPitch(p, margin) {
    p.x = HLS.clamp(p.x, pitch.x + margin, pitch.x + pitch.w - margin);
    p.y = HLS.clamp(p.y, pitch.y + margin, pitch.y + pitch.h - margin);
  }

  // Move one player toward a target point at a capped speed.
  HLS.steerPlayer = function (p, tx, ty, speed, dt) {
    var dx = tx - p.x, dy = ty - p.y;
    var d = Math.sqrt(dx * dx + dy * dy);
    if (d < 4) {
      p.vx *= 0.8; p.vy *= 0.8;
      return;
    }
    var want = Math.min(speed, d * 6);
    p.vx = (dx / d) * want;
    p.vy = (dy / d) * want;
    p.fx = dx / d; p.fy = dy / d;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    clampToPitch(p, HLS.PLAYER_R);
  };

  // Drive the controlled player straight from the input vector.
  HLS.drivePlayer = function (p, ix, iy, sprinting, dt) {
    var len = Math.sqrt(ix * ix + iy * iy);
    if (len < 0.05) {
      p.vx *= 0.82; p.vy *= 0.82;
      p.x += p.vx * dt; p.y += p.vy * dt;
      clampToPitch(p, HLS.PLAYER_R);
      return;
    }
    var speed = sprinting ? HLS.SPRINT_SPEED : HLS.WALK_SPEED;
    if (p.stamina < 30) speed *= 0.92;   // tired legs are slower
    var nx = ix / len, ny = iy / len;
    p.vx = HLS.lerp(p.vx, nx * speed, Math.min(1, dt * 14));
    p.vy = HLS.lerp(p.vy, ny * speed, Math.min(1, dt * 14));
    p.fx = nx; p.fy = ny;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    clampToPitch(p, HLS.PLAYER_R);
    if (sprinting) {
      p.stamina = Math.max(0, p.stamina - HLS.STAMINA_DRAIN * dt);
    }
  };

  HLS.regenStamina = function (p, dt, sprinting) {
    if (!sprinting) {
      p.stamina = Math.min(HLS.STAMINA_MAX, p.stamina + HLS.STAMINA_REGEN * dt);
    }
  };

  // Keep the ball glued just ahead of its owner while dribbling.
  HLS.stickBallToOwner = function (state) {
    var b = state.ball, o = b.owner;
    if (!o) return;
    var ahead = 20;
    b.x = o.x + o.fx * ahead;
    b.y = o.y + o.fy * ahead;
    b.z = 0;
    b.vx = o.vx; b.vy = o.vy; b.vz = 0;
    b.spin += Math.sqrt(o.vx * o.vx + o.vy * o.vy) * 0.02;
  };

  // Choose the best team-mate to receive a pass aimed at (aimX, aimY).
  HLS.choosePassTarget = function (state, carrier, aimX, aimY) {
    var i, mate, dx, dy, d, aimLen, align, score, best = null, bestScore = -1e9;
    var adx = aimX - carrier.x, ady = aimY - carrier.y;
    aimLen = Math.sqrt(adx * adx + ady * ady) || 1;
    adx /= aimLen; ady /= aimLen;
    for (i = 0; i < state.players.length; i++) {
      mate = state.players[i];
      if (mate.team !== carrier.team || mate === carrier) continue;
      dx = mate.x - carrier.x; dy = mate.y - carrier.y;
      d = Math.sqrt(dx * dx + dy * dy) || 1;
      align = (dx / d) * adx + (dy / d) * ady;
      score = align * 2.2 - d / 700;
      if (mate.role === 'GK') score -= 0.6;   // do not pass back to the keeper
      if (score > bestScore) { bestScore = score; best = mate; }
    }
    return best;
  };

  HLS.doPass = function (state, carrier, aimX, aimY) {
    var target = HLS.choosePassTarget(state, carrier, aimX, aimY);
    if (!target) return false;
    var b = state.ball;
    var lead = 0.25;
    var tx = target.x + target.vx * lead;
    var ty = target.y + target.vy * lead;
    var dx = tx - b.x, dy = ty - b.y;
    var d = Math.sqrt(dx * dx + dy * dy) || 1;
    var speed = HLS.clamp(d * 2.4, 430, 700);
    b.vx = (dx / d) * speed;
    b.vy = (dy / d) * speed;
    b.vz = 0;
    b.owner = null;
    b.passTarget = target;
    b.lastTouch = carrier;
    carrier.passCd = 0.35;
    state.stats.passes += 1;
    HLS.soundPass();
    return true;
  };

  // A shot at the goal the carrier's team attacks. aimY bends it.
  HLS.doShoot = function (state, carrier, aimY) {
    var b = state.ball;
    var team = HLS.TEAMS[carrier.team];
    var goalX = team.attacks === 1
      ? pitch.x + pitch.w : pitch.x;
    var goalY = HLS.clamp(
      aimY === undefined ? HLS.PITCH_CY : aimY,
      HLS.PITCH_CY - HLS.GOAL_MOUTH / 2 + 14,
      HLS.PITCH_CY + HLS.GOAL_MOUTH / 2 - 14
    );
    var dx = goalX - b.x, dy = goalY - b.y;
    var d = Math.sqrt(dx * dx + dy * dy) || 1;
    var speed = 660;
    b.vx = (dx / d) * speed;
    b.vy = (dy / d) * speed;
    b.vz = 175;                 // the shot rises off the grass
    b.owner = null;
    b.passTarget = null;
    b.lastTouch = carrier;
    carrier.shootCd = 0.8;
    state.stats.shots += 1;
    HLS.soundKick();
    return true;
  };

  // The ball is loose: roll it, let it rise and fall, bounce off the
  // frame of the goals and the touchlines, trap it when it is catchable.
  HLS.stepBall = function (state, dt) {
    var b = state.ball;
    if (b.owner) {
      HLS.stickBallToOwner(state);
      return;
    }
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.z += b.vz * dt;
    if (b.z > 0 || b.vz !== 0) {
      b.vz -= 950 * dt;                    // gravity
      if (b.z <= 0) {
        b.z = 0;
        b.vz = -b.vz * 0.45;
        if (Math.abs(b.vz) < 45) b.vz = 0;
      }
    }
    var friction = b.z > 0 ? 0.25 : 1.7;   // a bouncing ball keeps rolling
    var damp = Math.exp(-friction * dt);
    b.vx *= damp; b.vy *= damp;
    b.spin += Math.sqrt(b.vx * b.vx + b.vy * b.vy) * dt * 0.06;

    var speed = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
    var mouthTop = HLS.PITCH_CY - HLS.GOAL_MOUTH / 2;
    var mouthBot = HLS.PITCH_CY + HLS.GOAL_MOUTH / 2;

    // Goal lines: inside the mouth the ball goes in, outside it bounces.
    if (b.x - HLS.BALL_R < pitch.x) {
      if (b.y > mouthTop && b.y < mouthBot && b.z < 26) {
        HLS.onGoal(state, 'away');
        return;
      }
      b.x = pitch.x + HLS.BALL_R;
      b.vx = Math.abs(b.vx) * 0.55;
    }
    if (b.x + HLS.BALL_R > pitch.x + pitch.w) {
      if (b.y > mouthTop && b.y < mouthBot && b.z < 26) {
        HLS.onGoal(state, 'home');
        return;
      }
      b.x = pitch.x + pitch.w - HLS.BALL_R;
      b.vx = -Math.abs(b.vx) * 0.55;
    }
    if (b.y - HLS.BALL_R < pitch.y) {
      b.y = pitch.y + HLS.BALL_R;
      b.vy = Math.abs(b.vy) * 0.55;
    }
    if (b.y + HLS.BALL_R > pitch.y + pitch.h) {
      b.y = pitch.y + pitch.h - HLS.BALL_R;
      b.vy = -Math.abs(b.vy) * 0.55;
    }

    // Trapping: a slow ball is caught by the first player close enough.
    // A fast ball is only stopped by a keeper diving across it.
    if (speed < 330) {
      HLS.tryTrap(state);
    } else {
      HLS.tryKeeperSave(state);
    }
    if (speed < 12 && b.z === 0) {
      b.vx = 0; b.vy = 0;
      HLS.tryTrap(state);
    }
  };

  HLS.tryTrap = function (state) {
    var b = state.ball;
    var i, p, d, best = null, bestD = 1e9;
    for (i = 0; i < state.players.length; i++) {
      p = state.players[i];
      d = HLS.dist(p.x, p.y, b.x, b.y);
      var reach = HLS.PLAYER_R + HLS.BALL_R + 4;
      if (b.passTarget && p === b.passTarget) reach += 10;
      if (d < reach && d < bestD) { bestD = d; best = p; }
    }
    if (best) {
      b.owner = best;
      b.passTarget = null;
      b.lastTouch = best;
      HLS.pickControlled(state);
    }
  };

  HLS.tryKeeperSave = function (state) {
    var b = state.ball;
    var i, p;
    for (i = 0; i < state.players.length; i++) {
      p = state.players[i];
      if (p.role !== 'GK') continue;
      if (b.z > 34) continue;   // too high to catch
      if (HLS.dist(p.x, p.y, b.x, b.y) < HLS.PLAYER_R + HLS.BALL_R + 14) {
        b.owner = p;
        b.passTarget = null;
        b.lastTouch = p;
        b.vx = 0; b.vy = 0; b.vz = 0; b.z = 0;
        p.gkHold = 0.7;         // keeper holds it, then plays it out
        return;
      }
    }
  };

  // Defenders press the carrier; lean on them long enough and the ball
  // comes loose. The controlled player can be tackled the same way.
  HLS.stepTackles = function (state, dt) {
    var b = state.ball;
    if (!b.owner) return;
    var carrier = b.owner;
    var i, p, d;
    for (i = 0; i < state.players.length; i++) {
      p = state.players[i];
      if (p.team === carrier.team) continue;
      if (p.tackleCd > 0) { p.tackleCd -= dt; continue; }
      d = HLS.dist(p.x, p.y, carrier.x, carrier.y);
      if (d < HLS.PLAYER_R * 2 + 2) {
        p.pressTimer += dt;
        if (p.pressTimer > 0.55) {
          p.pressTimer = 0;
          p.tackleCd = 0.9;
          b.owner = null;
          b.passTarget = null;
          b.lastTouch = p;
          var a = HLS.angleTo(carrier.x, carrier.y, p.x, p.y);
          b.vx = Math.cos(a) * 210 + p.vx * 0.4;
          b.vy = Math.sin(a) * 210 + p.vy * 0.4;
          b.vz = 0;
          state.stats.tackles += 1;
          HLS.soundKick();
          HLS.pickControlled(state);
          return;
        }
      } else {
        p.pressTimer = Math.max(0, p.pressTimer - dt * 2);
      }
    }
  };

  // Players are solid: push overlapping pairs apart, half each.
  HLS.separatePlayers = function (state) {
    var i, j, a, b, dx, dy, d, push, min;
    var list = state.players;
    for (i = 0; i < list.length; i++) {
      for (j = i + 1; j < list.length; j++) {
        a = list[i]; b = list[j];
        dx = b.x - a.x; dy = b.y - a.y;
        d = Math.sqrt(dx * dx + dy * dy);
        min = HLS.PLAYER_R * 2 - 2;
        if (d > 0.01 && d < min) {
          push = (min - d) / 2;
          dx /= d; dy /= d;
          a.x -= dx * push; a.y -= dy * push;
          b.x += dx * push; b.y += dy * push;
        }
      }
    }
  };

  // Confetti falls and sways while a goal is celebrated.
  HLS.stepConfetti = function (state, dt) {
    var i, c;
    for (i = 0; i < state.confetti.length; i++) {
      c = state.confetti[i];
      c.y += c.vy * dt;
      c.sway += c.swaySpeed * dt;
      c.x += Math.sin(c.sway) * 26 * dt;
      c.rot += dt * 2;
    }
    if (state.phase !== 'goal') state.confetti = [];
  };
})();

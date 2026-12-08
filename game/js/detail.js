// Harbour Lights Soccer — the stadium and the harbour around the pitch.
// One job: draw everything that makes the ground feel like a harbour
// night game — the crowd as people, tiered stands, floodlights, the
// lighthouse and its beam, boats, festoon lights, textured grass, and
// the dressed-up players, ball and goals. All crowd and grass positions
// come from fixed seeds, so every load looks the same.
(function () {
  'use strict';
  var HLS = window.HLS || (window.HLS = {});
  var pitch = HLS.PITCH;

  var SHIRTS = ['#e5484d', '#2f6fed', '#ffd23e', '#ffffff', '#37c978',
    '#ff8a3d', '#c084fc', '#f472b6'];
  var SKINS = ['#f2c89b', '#e0ac69', '#c68642', '#8d5524', '#f6d7b0'];

  var stadium = null;

  HLS.buildStadium = function () {
    if (stadium) return stadium;
    var rng = HLS.makeRng(41);
    var fans = [];
    var x, y, row, col;
    // Top stand: rows of fans across the whole top band.
    for (row = 0; row < 6; row++) {
      y = 16 + row * 13;
      for (x = 10; x < 1272; x += 13) {
        fans.push({
          x: x + (rng() - 0.5) * 6,
          y: y + (rng() - 0.5) * 4,
          shirt: SHIRTS[Math.floor(rng() * SHIRTS.length)],
          skin: SKINS[Math.floor(rng() * SKINS.length)],
          phase: rng() * Math.PI * 2
        });
      }
    }
    // Side stands: columns of fans down both sides of the pitch.
    for (col = 0; col < 6; col++) {
      for (y = 128; y < 756; y += 13) {
        fans.push({
          x: 12 + col * 13 + (rng() - 0.5) * 5,
          y: y + (rng() - 0.5) * 4,
          shirt: SHIRTS[Math.floor(rng() * SHIRTS.length)],
          skin: SKINS[Math.floor(rng() * SKINS.length)],
          phase: rng() * Math.PI * 2
        });
        fans.push({
          x: 1268 - col * 13 + (rng() - 0.5) * 5,
          y: y + (rng() - 0.5) * 4,
          shirt: SHIRTS[Math.floor(rng() * SHIRTS.length)],
          skin: SKINS[Math.floor(rng() * SKINS.length)],
          phase: rng() * Math.PI * 2
        });
      }
    }
    // Seeded grass flecks across the pitch.
    var rng2 = HLS.makeRng(97);
    var flecks = [];
    var i;
    for (i = 0; i < 700; i++) {
      flecks.push({
        x: pitch.x + rng2() * pitch.w,
        y: pitch.y + rng2() * pitch.h,
        len: 2 + rng2() * 3,
        ang: rng2() * Math.PI,
        light: rng2() > 0.5
      });
    }
    stadium = { fans: fans, flecks: flecks };
    return stadium;
  };

  // Dark green stand base with alternating tier bands.
  HLS.drawStands = function (ctx) {
    var i;
    ctx.fillStyle = '#12351f';
    ctx.fillRect(0, 0, HLS.VIEW_W, HLS.TOP_STAND_H);
    ctx.fillRect(0, pitch.y, pitch.x, pitch.h);
    ctx.fillRect(pitch.x + pitch.w, pitch.y, pitch.x, pitch.h);
    // Tier bands: horizontal in the top stand, vertical at the sides.
    ctx.fillStyle = 'rgba(255,255,255,0.045)';
    for (i = 0; i < 6; i += 2) {
      ctx.fillRect(0, 10 + i * 14, HLS.VIEW_W, 13);
    }
    for (i = 0; i < 6; i += 2) {
      ctx.fillRect(8 + i * 15, pitch.y, 14, pitch.h);
      ctx.fillRect(HLS.VIEW_W - 8 - (i + 1) * 15, pitch.y, 14, pitch.h);
    }
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 1;
    for (i = 0; i <= 6; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 10 + i * 14);
      ctx.lineTo(HLS.VIEW_W, 10 + i * 14);
      ctx.stroke();
    }
  };

  // Every fan is a body and a head. On a goal the crowd jumps.
  HLS.drawCrowd = function (ctx, state) {
    var fans = HLS.buildStadium().fans;
    var t = state.time;
    var exc = state.excitement;
    var i, f, jump;
    for (i = 0; i < fans.length; i++) {
      f = fans[i];
      jump = Math.sin(t * 2 + f.phase) * 0.9;
      if (exc > 0) jump -= Math.abs(Math.sin(t * 7 + f.phase)) * 8 * exc;
      ctx.fillStyle = f.shirt;
      ctx.beginPath();
      ctx.arc(f.x, f.y + jump, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = f.skin;
      ctx.beginPath();
      ctx.arc(f.x, f.y - 7 + jump, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  // Four towers: mast, lamp head, and a soft glow spilling over the pitch.
  HLS.drawFloodlights = function (ctx) {
    var towers = [
      { x: 118, y: 12, dir: 1 }, { x: 1162, y: 12, dir: -1 },
      { x: 48, y: 300, dir: 1 }, { x: 1232, y: 300, dir: -1 }
    ];
    var i, tw, j;
    for (i = 0; i < towers.length; i++) {
      tw = towers[i];
      ctx.fillStyle = '#3a4552';
      ctx.fillRect(tw.x - 2, tw.y, 4, 46);
      ctx.fillStyle = '#222b36';
      ctx.fillRect(tw.x - 15, tw.y - 4, 30, 11);
      for (j = 0; j < 6; j++) {
        ctx.fillStyle = '#fff6c8';
        ctx.beginPath();
        ctx.arc(tw.x - 11 + j * 4.4, tw.y + 1.5, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };

  HLS.drawFloodGlow = function (ctx) {
    var heads = [
      { x: 118, y: 14 }, { x: 1162, y: 14 },
      { x: 48, y: 302 }, { x: 1232, y: 302 }
    ];
    var i, g;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (i = 0; i < heads.length; i++) {
      g = ctx.createRadialGradient(heads[i].x, heads[i].y, 8,
        heads[i].x, heads[i].y, 300);
      g.addColorStop(0, 'rgba(255,246,200,0.10)');
      g.addColorStop(1, 'rgba(255,246,200,0)');
      ctx.fillStyle = g;
      ctx.fillRect(heads[i].x - 300, heads[i].y - 300, 600, 600);
    }
    ctx.restore();
  };

  // Red/white lighthouse with a slowly sweeping beam, two boats with
  // sails and cabin lights, and warm festoon lights along the top edge.
  HLS.drawHarbour = function (ctx, state) {
    var t = state.time;
    var lx = 185, baseY = 88, topY = 30;
    // Beam: a soft wedge sweeping slowly back and forth.
    var beamAngle = -0.5 + Math.sin(t * 0.35) * 0.85;
    var bx = lx, by = topY - 4;
    var beamLen = 330;
    var tipX = bx + Math.cos(beamAngle) * beamLen;
    var tipY = by + Math.sin(beamAngle) * beamLen;
    var spread = 0.10;
    ctx.save();
    ctx.fillStyle = 'rgba(255,230,140,0.10)';
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + Math.cos(beamAngle - spread) * beamLen,
      by + Math.sin(beamAngle - spread) * beamLen);
    ctx.lineTo(tipX, tipY);
    ctx.lineTo(bx + Math.cos(beamAngle + spread) * beamLen,
      by + Math.sin(beamAngle + spread) * beamLen);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // Tower: tapered, banded red and white.
    ctx.fillStyle = '#c23b2e';
    ctx.beginPath();
    ctx.moveTo(lx - 14, baseY);
    ctx.lineTo(lx - 8, topY);
    ctx.lineTo(lx + 8, topY);
    ctx.lineTo(lx + 14, baseY);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f4f1e6';
    ctx.fillRect(lx - 12, baseY - 16, 24, 11);
    ctx.fillRect(lx - 9, baseY - 38, 18, 11);
    ctx.fillStyle = '#222b36';
    ctx.fillRect(lx - 15, topY - 8, 30, 6);
    ctx.fillStyle = '#ffd23e';
    ctx.fillRect(lx - 7, topY - 16, 14, 9);
    ctx.strokeStyle = '#222b36';
    ctx.lineWidth = 1;
    ctx.strokeRect(lx - 7, topY - 16, 14, 9);

    // Boats, top right.
    drawBoat(ctx, 1012, 52, 1);
    drawBoat(ctx, 1140, 38, 0.8);

    // Festoon lights along the top edge.
    var x;
    ctx.strokeStyle = 'rgba(40,30,20,0.9)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(6, 5);
    for (x = 6; x <= 1274; x += 53) {
      ctx.quadraticCurveTo(x + 26, 12, x + 53, 5);
    }
    ctx.stroke();
    for (x = 20; x < 1272; x += 27) {
      var sag = 5 + Math.sin((x / 53) * Math.PI) * 5;
      ctx.fillStyle = 'rgba(255,214,120,0.25)';
      ctx.beginPath();
      ctx.arc(x, sag + 3, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd878';
      ctx.beginPath();
      ctx.arc(x, sag + 3, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  function drawBoat(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    // Hull.
    ctx.fillStyle = '#274b63';
    ctx.beginPath();
    ctx.moveTo(-26, 0);
    ctx.lineTo(26, 0);
    ctx.lineTo(18, 12);
    ctx.lineTo(-18, 12);
    ctx.closePath();
    ctx.fill();
    // Mast and sails.
    ctx.strokeStyle = '#5b4632';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -34);
    ctx.stroke();
    ctx.fillStyle = '#f4ead2';
    ctx.beginPath();
    ctx.moveTo(2, -32);
    ctx.lineTo(2, -4);
    ctx.lineTo(20, -4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8dcc0';
    ctx.beginPath();
    ctx.moveTo(-2, -30);
    ctx.lineTo(-2, -4);
    ctx.lineTo(-16, -4);
    ctx.closePath();
    ctx.fill();
    // Warm cabin lights.
    ctx.fillStyle = '#ffd878';
    ctx.beginPath();
    ctx.arc(-8, 4, 2, 0, Math.PI * 2);
    ctx.arc(6, 4, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Grass flecks, a soft glow in the middle, and a corner vignette.
  HLS.drawPitchDetail = function (ctx) {
    var flecks = HLS.buildStadium().flecks;
    var i, f;
    ctx.save();
    ctx.beginPath();
    ctx.rect(pitch.x, pitch.y, pitch.w, pitch.h);
    ctx.clip();
    for (i = 0; i < flecks.length; i++) {
      f = flecks[i];
      ctx.strokeStyle = f.light
        ? 'rgba(255,255,255,0.07)' : 'rgba(0,40,0,0.09)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(f.x, f.y);
      ctx.lineTo(f.x + Math.cos(f.ang) * f.len,
        f.y + Math.sin(f.ang) * f.len);
      ctx.stroke();
    }
    var g = ctx.createRadialGradient(HLS.PITCH_CX, HLS.PITCH_CY, 40,
      HLS.PITCH_CX, HLS.PITCH_CY, 430);
    g.addColorStop(0, 'rgba(255,255,210,0.07)');
    g.addColorStop(1, 'rgba(255,255,210,0)');
    ctx.fillStyle = g;
    ctx.fillRect(pitch.x, pitch.y, pitch.w, pitch.h);
    var v = ctx.createRadialGradient(HLS.PITCH_CX, HLS.PITCH_CY, 380,
      HLS.PITCH_CX, HLS.PITCH_CY, 780);
    v.addColorStop(0, 'rgba(0,25,0,0)');
    v.addColorStop(1, 'rgba(0,25,0,0.16)');
    ctx.fillStyle = v;
    ctx.fillRect(pitch.x, pitch.y, pitch.w, pitch.h);
    ctx.restore();
  };

  // Goals: a pale net grid outside each line and red/white striped posts.
  HLS.drawGoalDetail = function (ctx) {
    var mouthTop = HLS.PITCH_CY - HLS.GOAL_MOUTH / 2;
    var mouthBot = HLS.PITCH_CY + HLS.GOAL_MOUTH / 2;
    var i, x, y;
    // Left net.
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    ctx.fillRect(pitch.x - HLS.GOAL_DEPTH, mouthTop,
      HLS.GOAL_DEPTH, HLS.GOAL_MOUTH);
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    ctx.fillRect(pitch.x + pitch.w, mouthTop,
      HLS.GOAL_DEPTH, HLS.GOAL_MOUTH);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 1;
    for (i = 0; i <= 3; i++) {
      x = pitch.x - HLS.GOAL_DEPTH + i * (HLS.GOAL_DEPTH / 3);
      ctx.beginPath(); ctx.moveTo(x, mouthTop); ctx.lineTo(x, mouthBot); ctx.stroke();
      x = pitch.x + pitch.w + i * (HLS.GOAL_DEPTH / 3);
      ctx.beginPath(); ctx.moveTo(x, mouthTop); ctx.lineTo(x, mouthBot); ctx.stroke();
    }
    for (y = mouthTop; y <= mouthBot; y += 9) {
      ctx.beginPath(); ctx.moveTo(pitch.x - HLS.GOAL_DEPTH, y); ctx.lineTo(pitch.x, y); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(pitch.x + pitch.w, y); ctx.lineTo(pitch.x + pitch.w + HLS.GOAL_DEPTH, y); ctx.stroke();
    }
    // Striped posts on both lines.
    drawStripedPost(ctx, pitch.x - 3, mouthTop, mouthBot);
    drawStripedPost(ctx, pitch.x + pitch.w - 3, mouthTop, mouthBot);
  };

  function drawStripedPost(ctx, x, top, bot) {
    var y, red = true;
    for (y = top; y < bot; y += 10) {
      ctx.fillStyle = red ? '#d92626' : '#ffffff';
      ctx.fillRect(x, y, 6, Math.min(10, bot - y));
      red = !red;
    }
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x, top, 6, bot - top);
  }

  // One player: shadow, white outline, shirt stripe, light, direction
  // tick, number, and the rings that say who has the ball and who is you.
  HLS.drawPlayerKit = function (ctx, state, p) {
    var team = HLS.TEAMS[p.team];
    var r = HLS.PLAYER_R;
    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + r - 2, r * 0.95, r * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    // Rings first so the body sits on top of them.
    if (p.controlled) {
      ctx.strokeStyle = '#ffd23e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r + 5.5, 0, Math.PI * 2);
      ctx.stroke();
      // Little gold marker above you.
      ctx.fillStyle = '#ffd23e';
      ctx.beginPath();
      ctx.moveTo(p.x - 6, p.y - r - 13);
      ctx.lineTo(p.x + 6, p.y - r - 13);
      ctx.lineTo(p.x, p.y - r - 5);
      ctx.closePath();
      ctx.fill();
    } else if (state.ball.owner === p) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r + 4.5, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Body.
    ctx.fillStyle = team.colour;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.fill();
    // White outline ring.
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.stroke();
    // Darker shirt stripe across the chest.
    ctx.save();
    ctx.beginPath();
    ctx.arc(p.x, p.y, r - 1, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = team.dark;
    ctx.fillRect(p.x - r, p.y - 1, r * 2, 6);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.arc(p.x - r * 0.35, p.y - r * 0.4, r * 0.42, Math.PI * 0.9, Math.PI * 1.7);
    ctx.stroke();
    ctx.restore();
    // Direction tick.
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(p.x + p.fx * r * 0.4, p.y + p.fy * r * 0.4);
    ctx.lineTo(p.x + p.fx * (r + 7), p.y + p.fy * (r + 7));
    ctx.stroke();
    // Number.
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(p.num), p.x, p.y + 0.5);
  };

  // The ball: ground shadow, white body with spinning panel dots,
  // and a pale ring so it pops off the grass. It rises on shots.
  HLS.drawBallDetail = function (ctx, state) {
    var b = state.ball;
    var groundY = b.y;
    var drawY = b.y - b.z;
    var lift = HLS.clamp(b.z / 60, 0, 1);
    // Shadow shrinks and fades as the ball rises.
    ctx.fillStyle = 'rgba(0,0,0,' + (0.30 - lift * 0.18).toFixed(2) + ')';
    ctx.beginPath();
    ctx.ellipse(b.x, groundY + 6, HLS.BALL_R * (1 - lift * 0.25),
      HLS.BALL_R * 0.42 * (1 - lift * 0.25), 0, 0, Math.PI * 2);
    ctx.fill();
    // Motion trail when the ball is flying.
    var speed = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
    if (!b.owner && speed > 260) {
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.arc(b.x - b.vx * 0.03, drawY - b.vy * 0.03, HLS.BALL_R * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(b.x, drawY, HLS.BALL_R, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#dfe8ff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(b.x, drawY, HLS.BALL_R + 1.5, 0, Math.PI * 2);
    ctx.stroke();
    // Spinning panel dots.
    ctx.fillStyle = '#22252c';
    var i, a;
    for (i = 0; i < 3; i++) {
      a = b.spin + i * 2.094;
      ctx.beginPath();
      ctx.arc(b.x + Math.cos(a) * 4, drawY + Math.sin(a) * 4, 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath();
    ctx.arc(b.x - 2.5, drawY - 3, 1.6, 0, Math.PI * 2);
    ctx.fill();
  };
})();

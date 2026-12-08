// Harbour Lights Soccer — the frame: pitch, lines, players, HUD.
// One job: draw one whole frame in the right order, calling the detail
// and design layers for their pieces.
(function () {
  'use strict';
  var HLS = window.HLS || (window.HLS = {});
  var pitch = HLS.PITCH;

  function drawPitchBase(ctx) {
    // Mowing stripes: alternating light and dark green bands.
    var stripes = 12, i, w = pitch.w / stripes;
    for (i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#2f9e4f' : '#2a8f47';
      ctx.fillRect(pitch.x + i * w, pitch.y, w + 1, pitch.h);
    }
    HLS.drawPitchDetail(ctx);
    HLS.drawFloodGlow(ctx);
  }

  // Boundary, halfway line, centre circle and boxes, re-stroked bold.
  function drawPitchLines(ctx) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.strokeRect(pitch.x, pitch.y, pitch.w, pitch.h);
    // Halfway line.
    ctx.beginPath();
    ctx.moveTo(HLS.PITCH_CX, pitch.y);
    ctx.lineTo(HLS.PITCH_CX, pitch.y + pitch.h);
    ctx.stroke();
    // Centre circle and spot.
    ctx.beginPath();
    ctx.arc(HLS.PITCH_CX, HLS.PITCH_CY, 74, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(HLS.PITCH_CX, HLS.PITCH_CY, 5, 0, Math.PI * 2);
    ctx.fill();
    // Penalty boxes and six-yard boxes, both ends.
    var boxW = 138, boxH = 300, sixW = 58, sixH = 170;
    var top = HLS.PITCH_CY - boxH / 2, sixTop = HLS.PITCH_CY - sixH / 2;
    ctx.strokeRect(pitch.x, top, boxW, boxH);
    ctx.strokeRect(pitch.x, sixTop, sixW, sixH);
    ctx.strokeRect(pitch.x + pitch.w - boxW, top, boxW, boxH);
    ctx.strokeRect(pitch.x + pitch.w - sixW, sixTop, sixW, sixH);
    // Penalty arcs.
    ctx.beginPath();
    ctx.arc(pitch.x + boxW, HLS.PITCH_CY, 62, -Math.PI / 3.2, Math.PI / 3.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(pitch.x + pitch.w - boxW, HLS.PITCH_CY, 62,
      Math.PI - Math.PI / 3.2, Math.PI + Math.PI / 3.2);
    ctx.stroke();
    // Penalty spots.
    ctx.beginPath();
    ctx.arc(pitch.x + 104, HLS.PITCH_CY, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(pitch.x + pitch.w - 104, HLS.PITCH_CY, 4, 0, Math.PI * 2);
    ctx.fill();
    // Corner arcs.
    var cr = 16;
    ctx.beginPath();
    ctx.arc(pitch.x, pitch.y, cr, 0, Math.PI / 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(pitch.x + pitch.w, pitch.y, cr, Math.PI / 2, Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(pitch.x, pitch.y + pitch.h, cr, -Math.PI / 2, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(pitch.x + pitch.w, pitch.y + pitch.h, cr, Math.PI, Math.PI * 1.5);
    ctx.stroke();
  }

  // The derby ribbon between the top stand and the pitch.
  function drawRibbon(ctx) {
    var y = HLS.TOP_STAND_H;
    ctx.fillStyle = '#16305a';
    ctx.fillRect(0, y, HLS.VIEW_W, HLS.RIBBON_H);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('★  HARBOUR LIGHTS CUP  ★  EMBER ROVERS v HARBOUR BLUES',
      HLS.VIEW_W / 2, y + HLS.RIBBON_H / 2 + 0.5);
  }

  function drawConfetti(ctx, state) {
    var i, c;
    for (i = 0; i < state.confetti.length; i++) {
      c = state.confetti[i];
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.fillStyle = c.colour;
      ctx.fillRect(-c.size / 2, -c.size / 4, c.size, c.size / 2);
      ctx.restore();
    }
  }

  function drawPassAim(ctx, state) {
    var you = state.controlled;
    var b = state.ball;
    if (!you || b.owner !== you) return;
    var goalX = HLS.TEAMS[you.team].attacks === 1
      ? pitch.x + pitch.w : pitch.x;
    var target = HLS.choosePassTarget(state, you, goalX, HLS.PITCH_CY);
    if (!target) return;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(you.x, you.y);
    ctx.lineTo(target.x, target.y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.beginPath();
    ctx.arc(target.x, target.y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  HLS.drawGame = function (ctx, state) {
    var i;
    // Night sky behind everything.
    ctx.fillStyle = '#0a1626';
    ctx.fillRect(0, 0, HLS.VIEW_W, HLS.VIEW_H);

    HLS.drawStands(ctx);
    HLS.drawCrowd(ctx, state);
    HLS.drawFloodlights(ctx);
    HLS.drawHarbour(ctx, state);
    drawRibbon(ctx);

    drawPitchBase(ctx);
    drawPitchLines(ctx);
    HLS.drawGoalDetail(ctx);
    drawPassAim(ctx, state);

    // Players, then the ball on top.
    for (i = 0; i < state.players.length; i++) {
      HLS.drawPlayerKit(ctx, state, state.players[i]);
    }
    HLS.drawBallDetail(ctx, state);
    drawConfetti(ctx, state);

    HLS.drawScorePill(ctx, state);
    HLS.drawPlayerPanel(ctx, state);
    HLS.drawHintBar(ctx);
    HLS.drawSponsorStrip(ctx);

    if (state.phase === 'goal') {
      HLS.drawCentreBanner(ctx, 'GOAL!', state.goalText);
    } else if (state.phase === 'fulltime') {
      var winner = state.scoreHome > state.scoreAway
        ? 'EMBER ROVERS WIN'
        : (state.scoreAway > state.scoreHome
          ? 'HARBOUR BLUES WIN' : 'A DRAW');
      HLS.drawCentreBanner(ctx, 'FULL TIME',
        state.scoreHome + '–' + state.scoreAway + '  •  ' + winner +
        '  •  Press R to play again');
    } else if (state.phase === 'kickoff') {
      HLS.drawTitleScreen(ctx, state);
    }
  };
})();

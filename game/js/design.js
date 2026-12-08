// Harbour Lights Soccer — the screens and panels drawn over the game.
// One job: the title screen, the compact scoreboard pill, the goal and
// full-time banners, the stamina panel and the sponsor strip.
(function () {
  'use strict';
  var HLS = window.HLS || (window.HLS = {});
  var pitch = HLS.PITCH;

  // One dark pill at top centre: codes in team colours, score white,
  // clock gold, half grey. At full time the half slot is dropped.
  HLS.drawScorePill = function (ctx, state) {
    var home = HLS.TEAMS.home, away = HLS.TEAMS.away;
    var clock = HLS.formatMatchClock(HLS.matchMinutes(state));
    var half = HLS.halfLabel(state);
    var label = state.phase === 'fulltime'
      ? home.code + '  ' + state.scoreHome + ' – ' + state.scoreAway +
        '  ' + half + '  ' + away.code
      : home.code + '  ' + state.scoreHome + ' – ' + state.scoreAway +
        '  ' + clock + '  ' + half + '  ' + away.code;

    ctx.save();
    ctx.font = 'bold 17px Arial, sans-serif';
    var textW = ctx.measureText(label).width;
    var w = textW + 150;   // room for the coloured code swatches
    var x = (HLS.VIEW_W - w) / 2;
    var y = 26, h = 34;
    ctx.fillStyle = 'rgba(8,20,38,0.92)';
    HLS.roundRectPath(ctx, x, y, w, h, 17);
    ctx.fill();
    ctx.strokeStyle = '#d9a521';
    ctx.lineWidth = 1.5;
    HLS.roundRectPath(ctx, x, y, w, h, 17);
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    var cx = x + 18;
    ctx.fillStyle = home.colour;
    ctx.fillText(home.code, cx, y + h / 2 + 0.5);
    cx += ctx.measureText(home.code).width + 12;
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 19px Arial, sans-serif';
    var scoreText = state.scoreHome + ' – ' + state.scoreAway;
    ctx.fillText(scoreText, cx, y + h / 2 + 0.5);
    cx += ctx.measureText(scoreText).width + 12;
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 17px Arial, sans-serif';
    if (state.phase !== 'fulltime') {
      ctx.fillText(clock, cx, y + h / 2 + 0.5);
      cx += ctx.measureText(clock).width + 12;
    }
    ctx.fillStyle = '#b8c4d4';
    ctx.fillText(half, cx, y + h / 2 + 0.5);
    cx += ctx.measureText(half).width + 12;
    ctx.fillStyle = away.colour;
    ctx.fillText(away.code, cx, y + h / 2 + 0.5);
    ctx.restore();
  };

  // Title screen over a dimmed pitch: gold title, controls, difficulty
  // buttons with Pro highlighted, match-length pill, big KICK OFF button.
  HLS.drawTitleScreen = function (ctx, state) {
    var cx = HLS.VIEW_W / 2;
    var panelX = 358, panelY = 208, panelW = 564, panelH = 552;
    // Dim the pitch behind the panel.
    ctx.fillStyle = 'rgba(4,12,24,0.55)';
    ctx.fillRect(0, HLS.TOP_STAND_H + HLS.RIBBON_H,
      HLS.VIEW_W, pitch.h + 2);
    // Panel.
    ctx.fillStyle = 'rgba(10,22,40,0.96)';
    HLS.roundRectPath(ctx, panelX, panelY, panelW, panelH, 10);
    ctx.fill();
    ctx.strokeStyle = '#d9a521';
    ctx.lineWidth = 3;
    HLS.roundRectPath(ctx, panelX, panelY, panelW, panelH, 10);
    ctx.stroke();

    var y = panelY + 62;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 52px Arial, sans-serif';
    ctx.fillText('HARBOUR LIGHTS', cx, y);
    y += 44;
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 27px Arial, sans-serif';
    ctx.fillText('S  O  C  C  E  R', cx, y);
    y += 36;
    ctx.fillStyle = '#b8c4d4';
    ctx.font = '15px Arial, sans-serif';
    ctx.fillText('Ember Rovers v Harbour Blues — a two-minute harbour derby.',
      cx, y);

    // Controls list.
    var rows = [
      ['WASD / Arrows', 'move'],
      ['Space / Click', 'pass'],
      ['X / Shift+Click', 'shoot'],
      ['Shift', 'sprint (watch stamina)'],
      ['R', 'restart']
    ];
    y += 34;
    var i, r;
    ctx.font = '15px Arial, sans-serif';
    for (i = 0; i < rows.length; i++) {
      r = rows[i];
      ctx.textAlign = 'right';
      ctx.fillStyle = '#ffd23e';
      ctx.font = 'bold 15px Arial, sans-serif';
      ctx.fillText(r[0], cx - 8, y);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#dfe6f0';
      ctx.font = '15px Arial, sans-serif';
      ctx.fillText(r[1], cx + 8, y);
      y += 26;
    }

    // Difficulty buttons (menu art; the game plays one difficulty).
    y += 14;
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 13px Arial, sans-serif';
    ctx.fillText('DIFFICULTY', cx, y);
    y += 26;
    var labels = ['Amateur', 'Pro', 'Legend'];
    var bw = 118, bh = 40, gap = 14;
    var totalW = bw * 3 + gap * 2;
    var bx = cx - totalW / 2;
    for (i = 0; i < 3; i++) {
      var selected = labels[i] === 'Pro';
      ctx.fillStyle = selected ? '#ffd23e' : '#22344f';
      HLS.roundRectPath(ctx, bx, y, bw, bh, 8);
      ctx.fill();
      if (!selected) {
        ctx.strokeStyle = '#3d5878';
        ctx.lineWidth = 1.5;
        HLS.roundRectPath(ctx, bx, y, bw, bh, 8);
        ctx.stroke();
      }
      ctx.fillStyle = selected ? '#1a2a44' : '#ffffff';
      ctx.font = 'bold 16px Arial, sans-serif';
      ctx.fillText(labels[i], bx + bw / 2, y + bh / 2 + 1);
      bx += bw + gap;
    }
    y += bh + 22;
    // Match length pill.
    ctx.fillStyle = '#22344f';
    HLS.roundRectPath(ctx, cx - 95, y, 190, 30, 15);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px Arial, sans-serif';
    ctx.fillText('Match length: 2:00', cx, y + 16);
    y += 30 + 26;
    // Big green KICK OFF button.
    ctx.fillStyle = '#22a35c';
    HLS.roundRectPath(ctx, cx - 130, y, 260, 56, 10);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(cx - 96, y + 17);
    ctx.lineTo(cx - 96, y + 39);
    ctx.lineTo(cx - 76, y + 28);
    ctx.closePath();
    ctx.fill();
    ctx.font = 'bold 26px Arial, sans-serif';
    ctx.fillText('KICK OFF', cx + 12, y + 29);
  };

  // Centre banner used for GOAL! and for FULL TIME.
  HLS.drawCentreBanner = function (ctx, title, sub) {
    var cx = HLS.VIEW_W / 2;
    var w = 560, h = sub ? 132 : 96;
    var x = cx - w / 2, y = 300;
    ctx.fillStyle = 'rgba(8,20,38,0.94)';
    HLS.roundRectPath(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.strokeStyle = '#d9a521';
    ctx.lineWidth = 2.5;
    HLS.roundRectPath(ctx, x, y, w, h, 8);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 46px Arial, sans-serif';
    ctx.fillText(title, cx, y + (sub ? 46 : h / 2 + 2));
    if (sub) {
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 17px Arial, sans-serif';
      ctx.fillText(sub, cx, y + 96);
    }
  };

  // Stamina bar and pass hint, bottom left over the pitch.
  HLS.drawPlayerPanel = function (ctx, state) {
    var you = state.controlled;
    if (!you) return;
    var x = 12, y = 694, w = 222, h = 62;
    var team = HLS.TEAMS[you.team];
    ctx.fillStyle = 'rgba(8,20,38,0.88)';
    HLS.roundRectPath(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px Arial, sans-serif';
    ctx.fillText('YOU  •  #' + you.num + ' ' + team.shortName, x + 12, y + 15);
    // Stamina bar.
    var frac = you.stamina / HLS.STAMINA_MAX;
    var barW = w - 24;
    ctx.fillStyle = '#1c2f47';
    HLS.roundRectPath(ctx, x + 12, y + 30, barW, 10, 5);
    ctx.fill();
    ctx.fillStyle = frac > 0.5 ? '#37c978' : (frac > 0.22 ? '#ffd23e' : '#e5484d');
    if (frac > 0.01) {
      HLS.roundRectPath(ctx, x + 12, y + 30, Math.max(10, barW * frac), 10, 5);
      ctx.fill();
    }
    ctx.fillStyle = '#b8c4d4';
    ctx.font = '12px Arial, sans-serif';
    var hint = 'STAMINA — sprint with SHIFT';
    if (state.ball.owner === you) {
      var goalX = HLS.TEAMS[you.team].attacks === 1
        ? HLS.PITCH.x + HLS.PITCH.w : HLS.PITCH.x;
      var target = HLS.choosePassTarget(state, you, goalX, HLS.PITCH_CY);
      if (target) hint = 'PASS → #' + target.num + '  •  X TO SHOOT';
    }
    ctx.fillText(hint, x + 12, y + 51);
  };

  // The controls hint bar along the bottom of the pitch.
  HLS.drawHintBar = function (ctx) {
    var y = pitch.y + pitch.h;
    ctx.fillStyle = '#16305a';
    ctx.fillRect(0, y, HLS.VIEW_W, HLS.BOTTOM_BAR_H);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      'PASS WITH SPACE OR CLICK  •  SHOOT WITH X OR SHIFT+CLICK  •  ' +
      'SPRINT WITH SHIFT  •  R TO RESTART',
      HLS.VIEW_W / 2, y + HLS.BOTTOM_BAR_H / 2 + 0.5);
  };

  // Our own sponsor chips along the very bottom.
  HLS.drawSponsorStrip = function (ctx) {
    var y = pitch.y + pitch.h + HLS.BOTTOM_BAR_H;
    ctx.fillStyle = '#0a1626';
    ctx.fillRect(0, y, HLS.VIEW_W, HLS.SPONSOR_H);
    var chips = HLS.SPONSORS;
    var widths = [200, 180, 160, 140, 220];
    var gap = 12;
    var totalW = 0, i;
    for (i = 0; i < widths.length; i++) totalW += widths[i];
    totalW += gap * (chips.length - 1);
    var x = (HLS.VIEW_W - totalW) / 2;
    ctx.font = 'bold 13px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (i = 0; i < chips.length; i++) {
      ctx.fillStyle = chips[i].bg;
      HLS.roundRectPath(ctx, x, y + 5, widths[i], 22, 11);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillText(chips[i].text, x + widths[i] / 2, y + 17);
      x += widths[i] + gap;
    }
  };
})();

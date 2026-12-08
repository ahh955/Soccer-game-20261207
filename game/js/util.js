// Harbour Lights Soccer — small maths and seeded-random helpers.
// One job: deterministic helpers shared by the game and the artwork.
(function () {
  'use strict';
  var HLS = window.HLS || (window.HLS = {});

  HLS.clamp = function (v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  };

  HLS.lerp = function (a, b, t) {
    return a + (b - a) * t;
  };

  HLS.dist = function (ax, ay, bx, by) {
    var dx = bx - ax, dy = by - ay;
    return Math.sqrt(dx * dx + dy * dy);
  };

  HLS.angleTo = function (ax, ay, bx, by) {
    return Math.atan2(by - ay, bx - ax);
  };

  // Mulberry32: a tiny deterministic PRNG, so the crowd, the grass flecks
  // and the confetti look the same on every load.
  HLS.makeRng = function (seed) {
    var s = seed >>> 0;
    return function () {
      s |= 0; s = (s + 0x6D2B79F5) | 0;
      var t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  HLS.pick = function (rng, list) {
    return list[Math.floor(rng() * list.length)];
  };

  // Format match minutes (a float in 0..90) as "MM:SS".
  HLS.formatMatchClock = function (matchMinutes) {
    var total = Math.floor(matchMinutes * 60);
    var m = Math.floor(total / 60);
    var s = total % 60;
    return (m < 10 ? '0' + m : '' + m) + ':' + (s < 10 ? '0' + s : '' + s);
  };

  // Round a rectangle path helper, used by panels and chips.
  HLS.roundRectPath = function (ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  };
})();

// Harbour Lights Soccer — keyboard and mouse input.
// One job: turn keys and clicks into a move vector plus edge-triggered
// actions (pass, shoot, restart). The game reads actions with consume(),
// so one press is one pass even if the frame rate wobbles.
(function () {
  'use strict';
  var HLS = window.HLS || (window.HLS = {});

  var keys = {};
  var actions = { pass: false, shoot: false, restart: false };
  var mouse = { x: 640, y: 440, seen: false };
  var canvasEl = null;

  function keyName(e) {
    return (e.key || '').toLowerCase();
  }

  function isMoveKey(k) {
    return k === 'w' || k === 'a' || k === 's' || k === 'd' ||
      k === 'arrowup' || k === 'arrowdown' || k === 'arrowleft' || k === 'arrowright';
  }

  HLS.input = {
    attach: function (canvas) {
      canvasEl = canvas;
      window.addEventListener('keydown', function (e) {
        var k = keyName(e);
        if (isMoveKey(k) || k === ' ' || k === 'x' || k === 'shift') {
          e.preventDefault();
        }
        if (e.repeat) return;
        keys[k] = true;
        if (k === ' ') actions.pass = true;
        if (k === 'x') actions.shoot = true;
        if (k === 'r') actions.restart = true;
        HLS.unlockSound();
      });
      window.addEventListener('keyup', function (e) {
        keys[keyName(e)] = false;
      });
      window.addEventListener('blur', function () {
        keys = {};
      });
      canvas.addEventListener('mousemove', function (e) {
        var r = canvas.getBoundingClientRect();
        mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
        mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
        mouse.seen = true;
      });
      canvas.addEventListener('mousedown', function (e) {
        HLS.unlockSound();
        var r = canvas.getBoundingClientRect();
        mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
        mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
        mouse.seen = true;
        if (e.shiftKey) {
          actions.shoot = true;   // Shift+click: shoot toward the click
        } else {
          actions.pass = true;    // click: pass toward the click
        }
        e.preventDefault();
      });
      canvas.addEventListener('contextmenu', function (e) {
        e.preventDefault();
      });
    },

    // Normalised WASD / arrows vector, (0,0) when nothing is held.
    moveVector: function () {
      var x = 0, y = 0;
      if (keys['a'] || keys['arrowleft']) x -= 1;
      if (keys['d'] || keys['arrowright']) x += 1;
      if (keys['w'] || keys['arrowup']) y -= 1;
      if (keys['s'] || keys['arrowdown']) y += 1;
      var len = Math.sqrt(x * x + y * y);
      if (len > 0) { x /= len; y /= len; }
      return { x: x, y: y };
    },

    sprintHeld: function () {
      return !!keys['shift'];
    },

    // Where passes and shots are aimed: the mouse when it has moved,
    // otherwise straight at the goal the team attacks.
    aimPoint: function () {
      if (mouse.seen) return { x: mouse.x, y: mouse.y };
      return { x: 1184, y: 440 };
    },

    // Take a queued action once; returns true only on the frame it fired.
    consume: function (name) {
      if (actions[name]) {
        actions[name] = false;
        return true;
      }
      return false;
    },

    // Test hooks: let the autotest press keys and click without a browser.
    pressKey: function (k) {
      keys[k] = true;
      if (k === ' ') actions.pass = true;
      if (k === 'x') actions.shoot = true;
      if (k === 'r') actions.restart = true;
    },
    releaseKey: function (k) { keys[k] = false; },
    clickAt: function (x, y, shiftKey) {
      mouse.x = x; mouse.y = y; mouse.seen = true;
      if (shiftKey) actions.shoot = true;
      else actions.pass = true;
    }
  };
})();

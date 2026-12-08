// Harbour Lights Soccer — tiny synthesised sound effects.
// One job: kick thumps, whistles and a goal cheer, all made with the
// Web Audio API. No audio files, no network. Silent until the first
// key press or click (browsers need a gesture before sound may play).
(function () {
  'use strict';
  var HLS = window.HLS || (window.HLS = {});

  var ctx = null;
  var unlocked = false;

  function audioCtx() {
    if (ctx) return ctx;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    } catch (e) {
      ctx = null;
    }
    return ctx;
  }

  // Call from any real user gesture so later sounds are allowed.
  HLS.unlockSound = function () {
    var ac = audioCtx();
    if (!ac) return;
    unlocked = true;
    if (ac.state === 'suspended') {
      try { ac.resume(); } catch (e) { /* sound stays off */ }
    }
  };

  function tone(freq, dur, type, vol, slideTo) {
    if (!unlocked) return;
    var ac = audioCtx();
    if (!ac) return;
    try {
      var osc = ac.createOscillator();
      var gain = ac.createGain();
      var t = ac.currentTime;
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, t);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
      gain.gain.setValueAtTime(vol || 0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    } catch (e) { /* sound stays off */ }
  }

  function noiseBurst(dur, vol) {
    if (!unlocked) return;
    var ac = audioCtx();
    if (!ac) return;
    try {
      var len = Math.floor(ac.sampleRate * dur);
      var buf = ac.createBuffer(1, len, ac.sampleRate);
      var data = buf.getChannelData(0);
      for (var i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      }
      var src = ac.createBufferSource();
      var gain = ac.createGain();
      src.buffer = buf;
      gain.gain.value = vol || 0.08;
      src.connect(gain);
      gain.connect(ac.destination);
      src.start();
    } catch (e) { /* sound stays off */ }
  }

  HLS.soundKick = function () { tone(150, 0.09, 'sine', 0.16, 55); };

  HLS.soundPass = function () { tone(220, 0.07, 'triangle', 0.10, 140); };

  HLS.soundWhistle = function (blasts) {
    var i;
    for (i = 0; i < (blasts || 1); i++) {
      setTimeout(function () { tone(2350, 0.22, 'square', 0.05); }, i * 280);
    }
  };

  HLS.soundGoal = function () {
    noiseBurst(0.9, 0.10);
    tone(523, 0.16, 'triangle', 0.10);
    setTimeout(function () { tone(659, 0.16, 'triangle', 0.10); }, 130);
    setTimeout(function () { tone(784, 0.30, 'triangle', 0.12); }, 260);
  };
})();

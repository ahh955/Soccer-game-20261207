// Harbour Lights Soccer — shared constants and team definitions.
// One job: every number the rest of the game agrees on lives here.
(function () {
  'use strict';
  var HLS = window.HLS || (window.HLS = {});

  HLS.VIEW_W = 1280;
  HLS.VIEW_H = 820;

  // Stadium bands inside the canvas.
  HLS.TOP_STAND_H = 92;      // crowd + lighthouse + boats
  HLS.RIBBON_H = 24;         // derby ribbon under the top stand
  HLS.BOTTOM_BAR_H = 24;     // controls hint bar
  HLS.SPONSOR_H = 32;        // sponsor chips strip

  // The pitch rectangle.
  HLS.PITCH = { x: 96, y: 116, w: 1088, h: 648 };
  HLS.PITCH_CX = 96 + 1088 / 2;   // 640
  HLS.PITCH_CY = 116 + 648 / 2;   // 440
  HLS.GOAL_MOUTH = 150;           // goal mouth height in px
  HLS.GOAL_DEPTH = 26;            // net depth drawn outside the line

  // Match rules.
  HLS.MATCH_REAL_SECONDS = 120;   // a match lasts 2 real minutes
  HLS.MATCH_MINUTES = 90;         // shown as a 90 minute game
  HLS.KICKOFF_SECONDS = 1.2;      // kickoff pause before play resumes
  HLS.GOAL_SECONDS = 2.6;         // goal celebration pause

  // Players and ball.
  HLS.PLAYER_R = 15;
  HLS.BALL_R = 8;
  HLS.WALK_SPEED = 235;
  HLS.SPRINT_SPEED = 330;
  HLS.AI_SPEED = 212;
  HLS.GK_SPEED = 255;

  // Stamina.
  HLS.STAMINA_MAX = 100;
  HLS.STAMINA_DRAIN = 22;   // per second while sprinting
  HLS.STAMINA_REGEN = 14;   // per second while not sprinting
  HLS.STAMINA_MIN_SPRINT = 15;

  HLS.TEAMS = {
    home: {
      code: 'EMB',
      name: 'Ember Rovers',
      shortName: 'EMBER',
      colour: '#e5484d',
      dark: '#a92c31',
      light: '#ff7a6e',
      attacks: 1            // attacks the right-hand goal
    },
    away: {
      code: 'HAR',
      name: 'Harbour Blues',
      shortName: 'HARBOUR',
      colour: '#2f6fed',
      dark: '#1d4fb0',
      light: '#6ea8ff',
      attacks: -1           // attacks the left-hand goal
    }
  };

  // Formation spots as fractions of the pitch (home side, attacks right).
  // Five a side: one keeper, two defenders, one midfielder, one forward.
  HLS.FORMATION = [
    { num: 1, role: 'GK', fx: 0.045, fy: 0.50 },
    { num: 2, role: 'DF', fx: 0.26, fy: 0.27 },
    { num: 3, role: 'DF', fx: 0.26, fy: 0.73 },
    { num: 4, role: 'MF', fx: 0.46, fy: 0.50 },
    { num: 5, role: 'FW', fx: 0.66, fy: 0.50 }
  ];

  HLS.PLAYER_CONTROLLED_NUM = 4;  // you play Ember Rovers number 4

  HLS.SPONSORS = [
    { text: 'HARBOUR LIGHTS', bg: '#b3271e' },
    { text: 'EMBER ROVERS', bg: '#2563eb' },
    { text: 'GOLDEN BOOT', bg: '#d9a521' },
    { text: 'MAKE.FUN', bg: '#1e3a5f' },
    { text: 'HARBOUR LIGHTS CUP', bg: '#0f766e' }
  ];
})();

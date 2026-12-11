/* 贪吃蛇 · 零依赖单文件实现
   想改成自己的小游戏：复制 apps/snake 整个文件夹，替换这里的逻辑即可 */
(function () {
  'use strict';

  var COLS = 20;
  var ROWS = 20;
  var CELL = 20;

  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var overlay = document.getElementById('overlay');
  var overlayText = document.getElementById('overlayText');
  var overlayBtn = document.getElementById('overlayBtn');
  var scoreEl = document.getElementById('score');
  var bestEl = document.getElementById('best');
  var soundBtn = document.getElementById('soundBtn');
  var seg = document.querySelector('.seg');
  var segButtons = Array.prototype.slice.call(document.querySelectorAll('.seg button'));

  var DIFFS = {
    easy: { label: '悠闲', base: 175, min: 115, accel: 2.5 },
    normal: { label: '标准', base: 135, min: 85, accel: 4 },
    hard: { label: '挑战', base: 105, min: 65, accel: 6 }
  };

  var LS = { diff: 'snake:diff', mute: 'snake:mute', best: 'snake:best:' };

  function store(key, value) {
    try { localStorage.setItem(key, String(value)); } catch (e) { /* 隐私模式忽略 */ }
  }

  function load(key, fallback) {
    try {
      var v = localStorage.getItem(key);
      return v === null ? fallback : v;
    } catch (e) {
      return fallback;
    }
  }

  var diffKey = load(LS.diff, 'normal');
  var diff = DIFFS[diffKey] ? diffKey : 'normal';
  var muted = load(LS.mute, '0') === '1';
  var best = Number(load(LS.best + diff, '0')) || 0;

  var snake = [];
  var prev = [];
  var dir = { x: 1, y: 0 };
  var queue = [];
  var food = { x: -1, y: -1 };
  var score = 0;
  var state = 'ready'; // ready | running | paused | over
  var acc = 0;
  var lastTs = 0;
  var flash = 0;

  // 高分屏按设备像素比放大，避免画面发虚
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = COLS * CELL * dpr;
  canvas.height = ROWS * CELL * dpr;
  ctx.scale(dpr, dpr);

  // ---------- 音效：WebAudio 合成，不加载任何音频文件 ----------
  var actx = null;

  function tone(freq, dur, type, vol) {
    if (muted) return;
    try {
      if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      var t = actx.currentTime;
      var osc = actx.createOscillator();
      var gain = actx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(vol || 0.05, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain);
      gain.connect(actx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.03);
    } catch (e) { /* 浏览器不支持时静默 */ }
  }

  // ---------- 基础工具 ----------
  function interval() {
    var d = DIFFS[diff];
    return Math.max(d.min, d.base - score * d.accel);
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') ctx.roundRect(x, y, w, h, r);
    else ctx.rect(x, y, w, h);
  }

  function same(a, b) { return a.x === b.x && a.y === b.y; }

  function placeFood() {
    var free = [];
    for (var y = 0; y < ROWS; y++) {
      for (var x = 0; x < COLS; x++) {
        var taken = false;
        for (var i = 0; i < snake.length; i++) {
          if (snake[i].x === x && snake[i].y === y) { taken = true; break; }
        }
        if (!taken) free.push({ x: x, y: y });
      }
    }
    food = free.length ? free[Math.floor(Math.random() * free.length)] : { x: -1, y: -1 };
  }

  // ---------- 绘制 ----------
  function render(p) {
    var i;
    ctx.fillStyle = '#0b0e13';
    ctx.fillRect(0, 0, COLS * CELL, ROWS * CELL);

    ctx.strokeStyle = 'rgba(255,255,255,0.035)';
    ctx.lineWidth = 1;
    for (i = 1; i < COLS; i++) {
      ctx.beginPath();
      ctx.moveTo(i * CELL + 0.5, 0);
      ctx.lineTo(i * CELL + 0.5, ROWS * CELL);
      ctx.stroke();
    }
    for (i = 1; i < ROWS; i++) {
      ctx.beginPath();
      ctx.moveTo(0, i * CELL + 0.5);
      ctx.lineTo(COLS * CELL, i * CELL + 0.5);
      ctx.stroke();
    }

    // 食物：呼吸光晕
    if (food.x >= 0) {
      var pulse = Math.sin(performance.now() / 260) * 1.6;
      ctx.save();
      ctx.shadowColor = 'rgba(248,113,113,0.85)';
      ctx.shadowBlur = 16;
      ctx.fillStyle = '#f87171';
      ctx.beginPath();
      ctx.arc(food.x * CELL + CELL / 2, food.y * CELL + CELL / 2, CELL * 0.28 + pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 吃到食物时的闪光
    if (flash > 0 && snake.length) {
      var hx0 = snake[0].x * CELL + CELL / 2;
      var hy0 = snake[0].y * CELL + CELL / 2;
      var glow = ctx.createRadialGradient(hx0, hy0, 1, hx0, hy0, CELL * 2.4);
      glow.addColorStop(0, 'rgba(74,222,128,' + (0.55 * flash).toFixed(3) + ')');
      glow.addColorStop(1, 'rgba(74,222,128,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(hx0 - CELL * 2.4, hy0 - CELL * 2.4, CELL * 4.8, CELL * 4.8);
    }

    // 蛇身：在两格之间插值，移动看起来是连续的
    for (i = 0; i < snake.length; i++) {
      var from = prev[i] || snake[i];
      var to = snake[i];
      var x = from.x + (to.x - from.x) * p;
      var y = from.y + (to.y - from.y) * p;
      var pad = i === 0 ? 1.2 : 1.8;
      roundRect(x * CELL + pad, y * CELL + pad, CELL - pad * 2, CELL - pad * 2, i === 0 ? 7 : 6);
      if (i === 0) {
        ctx.fillStyle = '#bff7d2';
      } else {
        var t = snake.length > 1 ? i / (snake.length - 1) : 0;
        ctx.fillStyle = 'rgb(' +
          Math.round(94 + (30 - 94) * t) + ',' +
          Math.round(228 + (130 - 228) * t) + ',' +
          Math.round(142 + (86 - 142) * t) + ')';
      }
      ctx.fill();
    }

    // 蛇头眼睛，朝向当前前进方向
    if (snake.length) {
      var from0 = prev[0] || snake[0];
      var hx = (from0.x + (snake[0].x - from0.x) * p) * CELL + CELL / 2;
      var hy = (from0.y + (snake[0].y - from0.y) * p) * CELL + CELL / 2;
      var ex = dir.x * 3;
      var ey = dir.y * 3;
      var px = -dir.y * 3.4;
      var py = dir.x * 3.4;
      ctx.fillStyle = '#12321f';
      ctx.beginPath();
      ctx.arc(hx + ex + px, hy + ey + py, 1.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(hx + ex - px, hy + ey - py, 1.9, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // ---------- 游戏流程 ----------
  function reset() {
    snake = [{ x: 9, y: 10 }, { x: 8, y: 10 }, { x: 7, y: 10 }];
    prev = snake.map(function (c) { return { x: c.x, y: c.y }; });
    dir = { x: 1, y: 0 };
    queue = [];
    score = 0;
    acc = 0;
    lastTs = 0;
    flash = 0;
    scoreEl.textContent = '0';
    bestEl.textContent = String(best);
    placeFood();
    render(1);
  }

  function step() {
    if (queue.length) dir = queue.shift();

    var head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
    var dead = head.x < 0 || head.y < 0 || head.x >= COLS || head.y >= ROWS;
    if (!dead) {
      for (var i = 0; i < snake.length - 1; i++) {
        if (same(snake[i], head)) { dead = true; break; }
      }
    }
    if (dead) { gameOver(); return; }

    prev = snake.map(function (c) { return { x: c.x, y: c.y }; });
    snake.unshift(head);

    if (same(head, food)) {
      score += 1;
      scoreEl.textContent = String(score);
      flash = 1;
      tone(680 + Math.min(score, 8) * 20, 0.08, 'triangle', 0.05);
      if (score > best) {
        best = score;
        bestEl.textContent = String(best);
        store(LS.best + diff, best);
      }
      placeFood();
    } else {
      snake.pop();
    }
  }

  function frame(ts) {
    window.requestAnimationFrame(frame);

    if (state === 'running') {
      if (!lastTs) lastTs = ts;
      var dt = Math.min(ts - lastTs, 150);
      lastTs = ts;
      acc += dt;

      var iv = interval();
      var guard = 0;
      while (acc >= iv && state === 'running' && guard < 4) {
        acc -= iv;
        step();
        iv = interval();
        guard += 1;
      }
    } else {
      lastTs = 0;
      acc = 0;
    }

    if (flash > 0) flash = Math.max(0, flash - 0.06);

    render(state === 'running' ? Math.min(acc / interval(), 1) : 1);
  }

  // ---------- 界面状态 ----------
  function showOverlay(text, label) {
    overlayText.textContent = text;
    overlayBtn.textContent = label;
    overlay.classList.remove('hidden');
  }

  function hideOverlay() {
    overlay.classList.add('hidden');
  }

  function setSegLock(locked) {
    seg.classList.toggle('locked', locked);
    segButtons.forEach(function (b) { b.disabled = locked; });
  }

  function start() {
    reset();
    state = 'running';
    hideOverlay();
    setSegLock(true);
    tone(520, 0.07, 'sine', 0.045);
  }

  function pause() {
    if (state !== 'running') return;
    state = 'paused';
    lastTs = 0;
    acc = 0;
    setSegLock(false);
    showOverlay('已暂停', '继续游戏');
  }

  function resume() {
    if (state !== 'paused') return;
    state = 'running';
    lastTs = 0;
    acc = 0;
    hideOverlay();
    setSegLock(true);
  }

  function gameOver() {
    state = 'over';
    lastTs = 0;
    setSegLock(false);
    tone(220, 0.32, 'sawtooth', 0.055);
    showOverlay('游戏结束 · 得分 ' + score, '再来一局');
  }

  function togglePause() {
    if (state === 'running') pause();
    else if (state === 'paused') resume();
    else start();
  }

  overlayBtn.addEventListener('click', togglePause);

  // ---------- 难度切换 ----------
  function updateSeg() {
    segButtons.forEach(function (b) {
      var on = b.dataset.diff === diff;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  segButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (state === 'running') return;
      var key = btn.dataset.diff;
      if (!DIFFS[key]) return;
      diff = key;
      store(LS.diff, diff);
      best = Number(load(LS.best + diff, '0')) || 0;
      bestEl.textContent = String(best);
      updateSeg();
      state = 'ready';
      reset();
      showOverlay('难度：' + DIFFS[diff].label, '开始游戏');
    });
  });

  // ---------- 音效开关 ----------
  function updateSoundBtn() {
    soundBtn.textContent = muted ? '🔇' : '🔊';
    soundBtn.setAttribute('aria-pressed', muted ? 'false' : 'true');
    soundBtn.title = muted ? '音效已关闭' : '音效已开启';
  }

  soundBtn.addEventListener('click', function () {
    muted = !muted;
    store(LS.mute, muted ? '1' : '0');
    updateSoundBtn();
    if (!muted) tone(620, 0.06, 'sine', 0.04);
  });

  // ---------- 输入 ----------
  function pushDir(x, y) {
    var last = queue.length ? queue[queue.length - 1] : dir;
    if (x === -last.x && y === -last.y) return; // 不能原地掉头
    if (x === last.x && y === last.y) return;
    if (queue.length < 2) queue.push({ x: x, y: y });
  }

  var KEYS = {
    ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
    w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0],
    W: [0, -1], S: [0, 1], A: [-1, 0], D: [1, 0]
  };

  window.addEventListener('keydown', function (e) {
    if (e.key === ' ' || e.code === 'Space' || e.key === 'p' || e.key === 'P') {
      e.preventDefault();
      togglePause();
      return;
    }
    var k = KEYS[e.key];
    if (!k) return;
    e.preventDefault();
    if (state === 'ready' || state === 'over') start();
    if (state === 'running') pushDir(k[0], k[1]);
  });

  var DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  var padButtons = document.querySelectorAll('.pad-btn');
  for (var p = 0; p < padButtons.length; p++) {
    (function (btn) {
      btn.addEventListener('click', function () {
        var k = DIRS[btn.dataset.dir];
        if (!k) return;
        if (state === 'ready' || state === 'over') start();
        if (state === 'running') pushDir(k[0], k[1]);
      });
    })(padButtons[p]);
  }

  // 手机滑动
  var touchStart = null;
  canvas.addEventListener('touchstart', function (e) {
    var t = e.changedTouches[0];
    touchStart = { x: t.clientX, y: t.clientY };
  }, { passive: true });

  canvas.addEventListener('touchend', function (e) {
    if (!touchStart) return;
    var t = e.changedTouches[0];
    var dx = t.clientX - touchStart.x;
    var dy = t.clientY - touchStart.y;
    touchStart = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    if (state === 'ready' || state === 'over') start();
    if (state !== 'running') return;
    if (Math.abs(dx) > Math.abs(dy)) pushDir(dx > 0 ? 1 : -1, 0);
    else pushDir(0, dy > 0 ? 1 : -1);
  }, { passive: true });

  // 切到后台自动暂停，回来不会直接撞死
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) pause();
  });

  // ---------- 启动 ----------
  updateSeg();
  updateSoundBtn();
  reset();
  showOverlay('准备好就来一局', '开始游戏');
  window.requestAnimationFrame(frame);
})();

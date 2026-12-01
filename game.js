// STAR CATCHER — one prompt, one game.
// Built by an AI agent from a single prompt: "Build a tiny browser game:
// catch falling stars in a basket, 60 seconds on the clock, bombs cost a
// life — best score wins." Plain canvas, no dependencies, no network.
(function () {
  'use strict';

  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var W = canvas.width, H = canvas.height;

  var scoreEl = document.getElementById('score');
  var timeEl = document.getElementById('time');
  var livesEl = document.getElementById('lives');
  var comboEl = document.getElementById('combo');
  var overlay = document.getElementById('overlay');
  var gameover = document.getElementById('gameover');
  var finalScoreEl = document.getElementById('finalScore');
  var finalLineEl = document.getElementById('finalLine');
  var bestLineEl = document.getElementById('bestLine');

  var GAME_SECONDS = 60;
  var BASKET_W = 120, BASKET_H = 26, BASKET_Y = H - 44;
  var GRAVITY = 0.12;

  var state = 'menu'; // menu | playing | over
  var score = 0, lives = 3, combo = 0, bestCombo = 0;
  var timeLeft = GAME_SECONDS, elapsed = 0;
  var basketX = W / 2, basketTarget = W / 2, basketVX = 0;
  var userTookControl = false;
  var items = [], particles = [], floats = [], bgStars = [];
  var spawnTimer = 0, shake = 0, frame = 0, lastTs = 0, loopRunning = false;
  var best = 0;
  try { best = parseInt(localStorage.getItem('starCatcherBest') || '0', 10) || 0; } catch (e) {}

  for (var i = 0; i < 90; i++) {
    bgStars.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.6 + 0.4, p: Math.random() * Math.PI * 2, s: 0.01 + Math.random() * 0.03 });
  }

  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
  function rand(lo, hi) { return lo + Math.random() * (hi - lo); }

  function spawnItem() {
    var roll = Math.random();
    var kind = 'star';
    if (roll > 0.93) kind = 'purple';
    else if (roll > 0.80) kind = 'bomb';
    items.push({
      kind: kind,
      x: rand(30, W - 30),
      y: -24,
      vy: rand(2.2, 3.4) + elapsed * 0.012,
      vx: rand(-0.6, 0.6),
      r: kind === 'bomb' ? 15 : 14,
      rot: rand(0, Math.PI * 2),
      vr: rand(-0.03, 0.03)
    });
  }

  function burst(x, y, color, n) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, sp = rand(1, 4.5);
      particles.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1, life: 26 + Math.random() * 14, color: color });
    }
  }

  function addFloat(x, y, text, color) {
    floats.push({ x: x, y: y, text: text, color: color, life: 40 });
  }

  function catchItem(it) {
    if (it.kind === 'bomb') {
      lives -= 1;
      combo = 0;
      shake = 14;
      burst(it.x, BASKET_Y, '#ff5c5c', 26);
      addFloat(it.x, BASKET_Y - 30, 'BOOM! -1 LIFE', '#ff5c5c');
      if (lives <= 0) endGame('The bombs got you — but the sky remembers.');
    } else {
      combo += 1;
      if (combo > bestCombo) bestCombo = combo;
      var mult = 1 + Math.floor(combo / 5);
      var pts = (it.kind === 'purple' ? 25 : 10) * mult;
      score += pts;
      burst(it.x, BASKET_Y, it.kind === 'purple' ? '#c07bff' : '#ffd23f', 16);
      addFloat(it.x, BASKET_Y - 30, '+' + pts + (mult > 1 ? '  x' + mult : ''), it.kind === 'purple' ? '#c07bff' : '#ffd23f');
    }
  }

  function missItem(it) {
    if (it.kind !== 'bomb') {
      combo = 0;
      addFloat(it.x, H - 60, 'miss', '#8f86a8');
    }
  }

  // dt is real seconds since the last frame; k scales per-frame motion so the
  // game runs at the same speed on 30Hz, 60Hz and 120Hz screens alike.
  function update(dt) {
    var k = dt * 60;
    frame++;
    elapsed += dt;
    timeLeft = Math.max(0, GAME_SECONDS - elapsed);
    if (timeLeft <= 0) { endGame('You caught the sky.'); return; }

    // Basket: follow the player, or auto-play (attract mode) until they touch it.
    if (!userTookControl) {
      var nearest = null, nearestY = -1;
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        if (it.kind !== 'bomb' && it.y > nearestY) { nearest = it; nearestY = it.y; }
      }
      if (nearest) basketTarget = nearest.x;
    }
    basketVX += (basketTarget - basketX) * 0.12 * k;
    basketVX *= Math.pow(0.82, k);
    basketX = clamp(basketX + basketVX, BASKET_W / 2, W - BASKET_W / 2);

    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnItem();
      spawnTimer = Math.max(0.3, 0.87 - elapsed * 0.009);
      if (Math.random() < 0.25) spawnItem();
    }

    for (var j = items.length - 1; j >= 0; j--) {
      var it2 = items[j];
      it2.y += it2.vy * k;
      it2.vy += 0.03 * k;
      it2.x += it2.vx * k;
      it2.rot += it2.vr * k;
      if (it2.x < 16 || it2.x > W - 16) it2.vx *= -1;
      if (it2.y >= BASKET_Y - 6 && it2.y <= BASKET_Y + 22 && Math.abs(it2.x - basketX) < BASKET_W / 2 + 6) {
        catchItem(it2);
        items.splice(j, 1);
      } else if (it2.y > H + 20) {
        missItem(it2);
        items.splice(j, 1);
      }
    }

    for (var k = particles.length - 1; k >= 0; k--) {
      var p = particles[k];
      p.x += p.vx; p.y += p.vy; p.vy += 0.08; p.life--;
      if (p.life <= 0) particles.splice(k, 1);
    }
    for (var m = floats.length - 1; m >= 0; m--) {
      floats[m].y -= 1.1; floats[m].life--;
      if (floats[m].life <= 0) floats.splice(m, 1);
    }
    if (shake > 0) shake *= 0.88;

    scoreEl.textContent = score;
    timeEl.textContent = Math.ceil(timeLeft);
    livesEl.textContent = '♥'.repeat(Math.max(0, lives)) + '♡'.repeat(Math.max(0, 3 - lives));
    comboEl.textContent = '×' + (1 + Math.floor(combo / 5));
  }

  function drawStar(x, y, r, rot, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 14;
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var rad = (i % 2 === 0) ? r : r * 0.45;
      var a = -Math.PI / 2 + i * Math.PI / 5;
      ctx[i === 0 ? 'moveTo' : 'lineTo'](Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawBomb(x, y, r, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = '#2a2a33';
    ctx.strokeStyle = '#ff5c5c';
    ctx.lineWidth = 2;
    ctx.shadowColor = '#ff5c5c';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ff5c5c';
    ctx.beginPath();
    ctx.arc(-r * 0.3, -r * 0.3, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffd23f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(r * 0.5, -r * 1.6, r * 0.9, -r * 1.2);
    ctx.stroke();
    ctx.restore();
  }

  function drawBasket() {
    ctx.save();
    if (shake > 0.5) ctx.translate(rand(-shake, shake) * 0.4, rand(-shake, shake) * 0.4);
    var x = basketX - BASKET_W / 2, y = BASKET_Y;
    var grad = ctx.createLinearGradient(x, y, x, y + BASKET_H);
    grad.addColorStop(0, '#ffb52e');
    grad.addColorStop(1, '#c41c83');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + BASKET_W, y);
    ctx.lineTo(x + BASKET_W - 12, y + BASKET_H);
    ctx.lineTo(x + 12, y + BASKET_H);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 8, y + 8);
    ctx.lineTo(x + BASKET_W - 8, y + 8);
    ctx.moveTo(x + 14, y + 17);
    ctx.lineTo(x + BASKET_W - 14, y + 17);
    ctx.stroke();
    ctx.restore();
  }

  function draw() {
    ctx.save();
    if (shake > 0.5) ctx.translate(rand(-shake, shake) * 0.3, rand(-shake, shake) * 0.3);
    var sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#12082b');
    sky.addColorStop(0.6, '#1d0f45');
    sky.addColorStop(1, '#3a1160');
    ctx.fillStyle = sky;
    ctx.fillRect(-20, -20, W + 40, H + 40);

    for (var i = 0; i < bgStars.length; i++) {
      var s = bgStars[i];
      ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(frame * s.s + s.p));
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    var moon = ctx.createRadialGradient(W - 110, 70, 8, W - 110, 70, 46);
    moon.addColorStop(0, 'rgba(255,244,200,0.95)');
    moon.addColorStop(1, 'rgba(255,244,200,0)');
    ctx.fillStyle = moon;
    ctx.beginPath();
    ctx.arc(W - 110, 70, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff4c8';
    ctx.beginPath();
    ctx.arc(W - 110, 70, 26, 0, Math.PI * 2);
    ctx.fill();

    for (var j = 0; j < items.length; j++) {
      var it = items[j];
      if (it.kind === 'bomb') drawBomb(it.x, it.y, it.r, it.rot);
      else drawStar(it.x, it.y, it.r, it.rot, it.kind === 'purple' ? '#c07bff' : '#ffd23f');
    }

    drawBasket();

    for (var k = 0; k < particles.length; k++) {
      var p = particles[k];
      ctx.globalAlpha = Math.max(0, p.life / 40);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.textAlign = 'center';
    ctx.font = '800 18px "Segoe UI", system-ui, sans-serif';
    for (var m = 0; m < floats.length; m++) {
      var f = floats[m];
      ctx.globalAlpha = Math.max(0, f.life / 40);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    if (state === 'menu') {
      ctx.fillStyle = 'rgba(11,7,20,0.25)';
      ctx.fillRect(0, 0, W, H);
    }
  }

  function loop(ts) {
    if (!lastTs) lastTs = ts || 0;
    var dt = Math.min(0.05, Math.max(0.001, ((ts || 0) - lastTs) / 1000 || 0.016));
    lastTs = ts || 0;
    if (state === 'playing') update(dt);
    draw();
    if (state !== 'over') {
      requestAnimationFrame(loop);
    } else {
      loopRunning = false;
    }
  }

  function startGame() {
    score = 0; lives = 3; combo = 0; bestCombo = 0;
    timeLeft = GAME_SECONDS; elapsed = 0;
    items = []; particles = []; floats = [];
    basketX = W / 2; basketTarget = W / 2; basketVX = 0;
    userTookControl = false;
    overlay.classList.add('hidden');
    gameover.classList.add('hidden');
    state = 'playing';
    // The page-load loop is usually still running; only start a new one
    // after a game over stopped it. Starting a second loop here used to
    // run update() twice per frame (game at 2x speed).
    if (!loopRunning) {
      loopRunning = true;
      lastTs = 0;
      requestAnimationFrame(loop);
    }
  }

  function endGame(line) {
    state = 'over';
    var isBest = score > best;
    if (isBest) {
      best = score;
      try { localStorage.setItem('starCatcherBest', String(best)); } catch (e) {}
    }
    finalScoreEl.textContent = score;
    finalLineEl.textContent = line;
    bestLineEl.textContent = 'Best combo ×' + (1 + Math.floor(bestCombo / 5)) + '  ·  Best score ' + best + (isBest ? ' — NEW BEST!' : '');
    gameover.classList.remove('hidden');
    draw();
  }

  function takeControl(x) {
    userTookControl = true;
    basketTarget = clamp(x, BASKET_W / 2, W - BASKET_W / 2);
  }

  document.getElementById('startBtn').addEventListener('click', startGame);
  document.getElementById('againBtn').addEventListener('click', startGame);
  canvas.addEventListener('mousemove', function (e) {
    var rect = canvas.getBoundingClientRect();
    takeControl((e.clientX - rect.left) * (W / rect.width));
  });
  canvas.addEventListener('touchmove', function (e) {
    var rect = canvas.getBoundingClientRect();
    takeControl((e.touches[0].clientX - rect.left) * (W / rect.width));
    e.preventDefault();
  }, { passive: false });
  document.addEventListener('keydown', function (e) {
    if (state !== 'playing') return;
    if (e.key === 'ArrowLeft' || e.key === 'a') { userTookControl = true; basketTarget = clamp(basketTarget - 34, BASKET_W / 2, W - BASKET_W / 2); }
    if (e.key === 'ArrowRight' || e.key === 'd') { userTookControl = true; basketTarget = clamp(basketTarget + 34, BASKET_W / 2, W - BASKET_W / 2); }
  });

  // Test hooks: headless checks read these, players never see them.
  window.__starCatcher = {
    state: function () { return { mode: state, score: score, lives: lives, timeLeft: timeLeft, items: items.length }; },
    start: startGame
  };

  draw();
  loopRunning = true;
  requestAnimationFrame(loop);
})();

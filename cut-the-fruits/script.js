(() => {
  "use strict";

  const canvas = document.querySelector("#game");
  const ctx = canvas.getContext("2d");
  const playArea = document.querySelector(".play-area");
  const scoreEl = document.querySelector("#score");
  const missedEl = document.querySelector("#missed");
  const highScoreEl = document.querySelector("#highScore");
  const comboEl = document.querySelector("#combo");
  const startPanel = document.querySelector("#startPanel");
  const gameOverPanel = document.querySelector("#gameOverPanel");
  const finalScoreEl = document.querySelector("#finalScore");
  const finalHighScoreEl = document.querySelector("#finalHighScore");
  const reasonEl = document.querySelector("#reason");
  const muteButton = document.querySelector("#mute");

  const TAU = Math.PI * 2;
  const GRAVITY = 760;
  const FRUIT_COLORS = ["#ff4d6d", "#ff9f1c", "#ffe66d", "#6ede8a", "#9b5de5"];
  let width = 0, height = 0, dpr = 1;
  let running = false, score = 0, missed = 0;
  let highScore = Number(localStorage.getItem("cutTheFruitsHighScore")) || 0;
  let objects = [], particles = [], halves = [], trail = [];
  let pointerDown = false, swipeHits = 0, nextSpawn = 0, lastTime = 0, comboTimer = 0;
  let muted = false, audioContext = null;

  highScoreEl.textContent = String(highScore);

  function resize() {
    const rect = playArea.getBoundingClientRect();
    width = rect.width; height = rect.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function random(min, max) { return min + Math.random() * (max - min); }

  function startGame() {
    unlockAudio();
    score = 0; missed = 0; objects = []; particles = []; halves = []; trail = [];
    pointerDown = false; swipeHits = 0; nextSpawn = 0.25; comboTimer = 0;
    scoreEl.textContent = "0"; missedEl.textContent = "0";
    startPanel.classList.add("hidden"); gameOverPanel.classList.add("hidden"); comboEl.classList.remove("show");
    running = true; lastTime = performance.now(); requestAnimationFrame(loop);
  }

  function spawnWave() {
    const count = Math.random() < 0.3 ? 2 : 1;
    for (let i = 0; i < count; i++) spawnObject(false, i, count);
    if (Math.random() < 0.18) spawnObject(true, count, count + 1);
  }

  function spawnObject(isBomb, index, total) {
    const radius = isBomb ? 27 : random(25, 34);
    const spread = width * 0.65;
    const x = width / 2 + (index - (total - 1) / 2) * 70 + random(-spread / 2, spread / 2);
    objects.push({
      x: Math.max(radius, Math.min(width - radius, x)), y: height + radius,
      vx: random(-155, 155), vy: random(-780, -620), radius,
      rotation: random(0, TAU), spin: random(-4, 4), isBomb,
      color: FRUIT_COLORS[Math.floor(Math.random() * FRUIT_COLORS.length)], sliced: false
    });
  }

  function loop(now) {
    if (!running) return;
    const dt = Math.min((now - lastTime) / 1000, 0.034); lastTime = now;
    update(dt); draw(); requestAnimationFrame(loop);
  }

  function update(dt) {
    nextSpawn -= dt;
    if (nextSpawn <= 0) { spawnWave(); nextSpawn = random(0.62, 1.05); }
    for (let i = objects.length - 1; i >= 0; i--) {
      const o = objects[i]; o.vy += GRAVITY * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.rotation += o.spin * dt;
      if (o.y - o.radius > height) {
        objects.splice(i, 1);
        if (!o.isBomb && !o.sliced) { missed++; missedEl.textContent = String(missed); if (missed >= 3) return endGame("Three fruits were missed."); }
      }
    }
    updateEffects(particles, dt, 920); updateEffects(halves, dt, GRAVITY);
    const cutoff = performance.now() - 130;
    trail = trail.filter(p => p.time >= cutoff);
    if (comboTimer > 0) { comboTimer -= dt; if (comboTimer <= 0) comboEl.classList.remove("show"); }
  }

  function updateEffects(list, dt, gravity) {
    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i]; p.life -= dt; p.vy += gravity * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rotation = (p.rotation || 0) + (p.spin || 0) * dt;
      if (p.life <= 0) list.splice(i, 1);
    }
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    drawGroundGlow();
    objects.forEach(drawObject); halves.forEach(drawHalf); particles.forEach(drawParticle); drawTrail();
  }

  function drawGroundGlow() {
    const gradient = ctx.createRadialGradient(width / 2, height, 5, width / 2, height, width * .7);
    gradient.addColorStop(0, "rgba(113,255,178,.18)"); gradient.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, width, height);
  }

  function drawObject(o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.rotation);
    if (o.isBomb) {
      ctx.fillStyle = "#171923"; ctx.beginPath(); ctx.arc(0, 0, o.radius, 0, TAU); ctx.fill();
      ctx.strokeStyle = "#50576a"; ctx.lineWidth = 4; ctx.stroke();
      ctx.strokeStyle = "#e7a33e"; ctx.beginPath(); ctx.moveTo(10, -22); ctx.quadraticCurveTo(22, -39, 29, -28); ctx.stroke();
      ctx.fillStyle = "#ffdb57"; ctx.beginPath(); ctx.arc(30, -29, 5, 0, TAU); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.3)"; ctx.beginPath(); ctx.arc(-8, -9, 7, 0, TAU); ctx.fill();
    } else {
      ctx.fillStyle = o.color; ctx.beginPath(); ctx.arc(0, 0, o.radius, 0, TAU); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.32)"; ctx.beginPath(); ctx.ellipse(-8, -9, 6, 10, -.55, 0, TAU); ctx.fill();
      ctx.strokeStyle = "#5d3a1a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -o.radius + 3); ctx.lineTo(3, -o.radius - 9); ctx.stroke();
      ctx.fillStyle = "#5fce62"; ctx.beginPath(); ctx.ellipse(10, -o.radius - 4, 10, 5, -.35, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }

  function drawHalf(h) {
    ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.rotation); ctx.fillStyle = h.color;
    ctx.beginPath(); ctx.arc(0, 0, h.radius, h.side ? -Math.PI / 2 : Math.PI / 2, h.side ? Math.PI / 2 : Math.PI * 1.5); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.45)"; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
  }

  function drawParticle(p) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife); ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
  }

  function drawTrail() {
    if (trail.length < 2) return;
    ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 5; ctx.shadowBlur = 12; ctx.shadowColor = "#b8f8ff";
    ctx.beginPath(); ctx.moveTo(trail[0].x, trail[0].y); for (let i = 1; i < trail.length; i++) ctx.lineTo(trail[i].x, trail[i].y); ctx.stroke(); ctx.restore();
  }

  function pointerPosition(event) {
    const rect = canvas.getBoundingClientRect(); return { x: event.clientX - rect.left, y: event.clientY - rect.top, time: performance.now() };
  }

  function onPointerDown(event) {
    if (!running) return; event.preventDefault(); pointerDown = true; swipeHits = 0; trail = [pointerPosition(event)]; canvas.setPointerCapture?.(event.pointerId);
  }

  function onPointerMove(event) {
    if (!running || !pointerDown) return; event.preventDefault();
    const point = pointerPosition(event), previous = trail[trail.length - 1] || point; trail.push(point); testSegment(previous, point);
  }

  function endSwipe(event) {
    if (!pointerDown) return; event.preventDefault(); pointerDown = false;
    if (swipeHits > 1) {
      const bonus = swipeHits * (swipeHits - 1) * 5; score += bonus; scoreEl.textContent = String(score);
      comboEl.textContent = `${swipeHits}x COMBO +${bonus}`; comboEl.classList.add("show"); comboTimer = .85; playSound("combo");
    }
    swipeHits = 0;
  }

  function testSegment(a, b) {
    for (let i = objects.length - 1; i >= 0; i--) {
      const o = objects[i]; if (o.sliced || distanceToSegment(o.x, o.y, a.x, a.y, b.x, b.y) > o.radius + 5) continue;
      o.sliced = true;
      if (o.isBomb) { burst(o, "#ffb02e"); playSound("over"); return endGame("A bomb was sliced."); }
      objects.splice(i, 1); swipeHits++; score += 10; scoreEl.textContent = String(score); createFruitEffects(o); playSound("slice");
    }
  }

  function distanceToSegment(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay; if (dx === 0 && dy === 0) return Math.hypot(px - ax, py - ay);
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
  }

  function createFruitEffects(o) {
    for (let side = 0; side < 2; side++) halves.push({ x:o.x, y:o.y, vx:o.vx + (side ? 120 : -120), vy:o.vy - 60, radius:o.radius, color:o.color, side, life:1.1, rotation:o.rotation, spin:side ? 5 : -5 });
    burst(o, o.color);
  }

  function burst(o, color) {
    for (let i = 0; i < 16; i++) { const life = random(.35, .75), angle = random(0, TAU), speed = random(90, 310); particles.push({ x:o.x, y:o.y, vx:Math.cos(angle)*speed, vy:Math.sin(angle)*speed, size:random(2,6), color, life, maxLife:life }); }
  }

  function endGame(reason) {
    if (!running) return; running = false; pointerDown = false;
    if (score > highScore) { highScore = score; localStorage.setItem("cutTheFruitsHighScore", String(highScore)); }
    highScoreEl.textContent = String(highScore); finalScoreEl.textContent = String(score); finalHighScoreEl.textContent = String(highScore); reasonEl.textContent = reason;
    gameOverPanel.classList.remove("hidden"); playSound("over");
  }

  function unlockAudio() {
    if (!audioContext) audioContext = new (window.AudioContext || window.webkitAudioContext)();
    if (audioContext.state === "suspended") audioContext.resume();
  }

  function tone(frequency, duration, offset = 0, type = "sine") {
    if (muted || !audioContext) return;
    const oscillator = audioContext.createOscillator(), gain = audioContext.createGain(), start = audioContext.currentTime + offset;
    oscillator.type = type; oscillator.frequency.setValueAtTime(frequency, start); gain.gain.setValueAtTime(.09, start); gain.gain.exponentialRampToValueAtTime(.001, start + duration);
    oscillator.connect(gain).connect(audioContext.destination); oscillator.start(start); oscillator.stop(start + duration);
  }

  function playSound(kind) {
    if (kind === "slice") { tone(480, .08, 0, "triangle"); tone(760, .09, .035, "triangle"); }
    if (kind === "combo") { tone(520, .1); tone(680, .1, .08); tone(900, .15, .16); }
    if (kind === "over") { tone(190, .3, 0, "sawtooth"); tone(110, .45, .16, "sawtooth"); }
  }

  document.querySelector("#start").addEventListener("click", startGame);
  document.querySelector("#playAgain").addEventListener("click", startGame);
  muteButton.addEventListener("click", () => { muted = !muted; muteButton.setAttribute("aria-pressed", String(muted)); muteButton.setAttribute("aria-label", muted ? "Unmute sound" : "Mute sound"); muteButton.textContent = muted ? "🔇" : "🔊"; });
  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", endSwipe);
  canvas.addEventListener("pointercancel", endSwipe);
  window.addEventListener("resize", resize, { passive:true });
  resize(); draw();
})();

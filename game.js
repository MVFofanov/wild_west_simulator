const stage = document.querySelector("#stage");
const enemyLayer = document.querySelector("#enemyLayer");
const gunCursor = document.querySelector("#gunCursor");
const shotFlash = document.querySelector("#shotFlash");
const overlay = document.querySelector("#overlay");
const overlayTitle = document.querySelector("#overlayTitle");
const overlayText = document.querySelector("#overlayText");
const startButton = document.querySelector("#startButton");
const recordsButton = document.querySelector("#recordsButton");
const recordsPanel = document.querySelector("#recordsPanel");
const resetRecordsButton = document.querySelector("#resetRecordsButton");
const recordScoreEl = document.querySelector("#recordScore");
const recordBonusEl = document.querySelector("#recordBonus");
const recordKillsEl = document.querySelector("#recordKills");
const recordStreakEl = document.querySelector("#recordStreak");
const scoreEl = document.querySelector("#score");
const killsEl = document.querySelector("#kills");
const streakEl = document.querySelector("#streak");
const bonusEl = document.querySelector("#bonus");
const bestBonusEl = document.querySelector("#bestBonus");
const bestEl = document.querySelector("#best");
const timeEl = document.querySelector("#time");
const saloonMusic = document.querySelector("#saloonMusic");
const gunShotTemplate = document.querySelector("#gunShotTemplate");
const dryFireTemplate = document.querySelector("#dryFireTemplate");

const enemyImages = [
  "images/cowboy_enemy_1.png",
  "images/cowboy_enemy_2.png",
  "images/cowboy_enemy_3.png",
  "images/cowboy_enemy_4.png"
];

const state = {
  running: false,
  score: 0,
  kills: 0,
  streak: 0,
  best: Number(localStorage.getItem("wild-west-best") || 0),
  bestBonus: Number(localStorage.getItem("wild-west-best-bonus") || 0),
  bestKills: Number(localStorage.getItem("wild-west-best-kills") || 0),
  bestStreak: Number(localStorage.getItem("wild-west-best-streak") || 0),
  timeLeft: 60,
  lastTime: 0,
  lastKillTime: 0,
  spawnTimer: 0,
  enemyId: 0,
  enemies: new Map()
};

bestEl.textContent = state.best;
bestBonusEl.textContent = `+${state.bestBonus}`;
saloonMusic.volume = 0.7;
gunShotTemplate.volume = 0.3;
dryFireTemplate.volume = 0.8;

function updateStats() {
  scoreEl.textContent = state.score;
  killsEl.textContent = state.kills;
  streakEl.textContent = state.streak;
  bonusEl.textContent = `+${scoreValue()}`;
  bestBonusEl.textContent = `+${state.bestBonus}`;
  bestEl.textContent = state.best;
  timeEl.textContent = Math.ceil(state.timeLeft);
  updateRecordsPanel();
}

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

function cornerPosition() {
  const rect = stage.getBoundingClientRect();
  const zone = Math.floor(Math.random() * 4);
  const left = zone === 0 || zone === 2;
  const top = zone === 0 || zone === 1;

  return {
    x: left ? randomBetween(rect.width * 0.12, rect.width * 0.34) : randomBetween(rect.width * 0.66, rect.width * 0.88),
    y: top ? randomBetween(rect.height * 0.22, rect.height * 0.42) : randomBetween(rect.height * 0.58, rect.height * 0.82)
  };
}

function maxEnemies() {
  const elapsed = 60 - state.timeLeft;
  if (elapsed > 50) return 10;
  if (elapsed > 42) return 8;
  if (elapsed > 32) return 6;
  if (elapsed > 20) return 4;
  if (elapsed > 10) return 2;
  return 1;
}

function spawnDelay() {
  const elapsed = 60 - state.timeLeft;
  return Math.max(0.22, 1.05 - elapsed * 0.016 + Math.random() * 0.24);
}

function scoreValue() {
  if (state.streak >= 50) return 100;
  if (state.streak >= 46) return 90;
  if (state.streak >= 41) return 75;
  if (state.streak >= 36) return 60;
  if (state.streak >= 31) return 50;
  if (state.streak >= 26) return 40;
  if (state.streak >= 21) return 30;
  if (state.streak >= 16) return 25;
  if (state.streak >= 11) return 20;
  if (state.streak >= 6) return 15;
  return 10;
}

function updateRecordsPanel() {
  recordScoreEl.textContent = state.best;
  recordBonusEl.textContent = `+${state.bestBonus}`;
  recordKillsEl.textContent = state.bestKills;
  recordStreakEl.textContent = state.bestStreak;
}

function reduceStreak() {
  state.streak = Math.floor(state.streak * 0.5);
  updateStats();
}

function speedBonus(killTime) {
  if (!state.lastKillTime) return { rate: 0, label: "" };

  const secondsSinceKill = (killTime - state.lastKillTime) / 1000;
  if (secondsSinceKill < 0.5) return { rate: 0.5, label: " speed +50%" };
  if (secondsSinceKill <= 0.8) return { rate: 0.3, label: " speed +30%" };
  if (secondsSinceKill <= 1.2) return { rate: 0.1, label: " speed +10%" };
  return { rate: 0, label: "" };
}

function endgameBonus() {
  const elapsed = 60 - state.timeLeft;
  if (elapsed >= 58) return { rate: 0.25, label: "end +25%" };
  if (elapsed >= 55) return { rate: 0.2, label: "end +20%" };
  if (elapsed >= 50) return { rate: 0.1, label: "end +10%" };
  if (elapsed >= 30) return { rate: 0.05, label: "end +5%" };
  return { rate: 0, label: "" };
}

function finalKillsBonus() {
  if (state.kills > 110) return { rate: 0.2, label: "kills +20%" };
  if (state.kills > 90) return { rate: 0.1, label: "kills +10%" };
  return { rate: 0, label: "" };
}

function showPoints(x, y, value, label = "") {
  const popup = document.createElement("div");
  popup.className = "points";
  popup.textContent = `+${value}${label}`;
  popup.style.left = `${x}px`;
  popup.style.top = `${y}px`;
  enemyLayer.append(popup);
  popup.addEventListener("animationend", () => popup.remove(), { once: true });
}

function playMusic() {
  saloonMusic.currentTime = 0;
  const playPromise = saloonMusic.play();
  if (playPromise) playPromise.catch(() => {});
}

function stopMusic() {
  saloonMusic.pause();
  saloonMusic.currentTime = 0;
}

function playGunShot() {
  const shot = gunShotTemplate.cloneNode();
  shot.volume = gunShotTemplate.volume;
  shot.play().catch(() => {});
  shot.addEventListener("ended", () => shot.remove(), { once: true });
}

function playDryFire() {
  const shot = dryFireTemplate.cloneNode();
  shot.volume = dryFireTemplate.volume;
  shot.play().catch(() => {});
  shot.addEventListener("ended", () => shot.remove(), { once: true });
}

function spawnEnemy() {
  if (!state.running || state.enemies.size >= maxEnemies()) return;

  const id = state.enemyId;
  state.enemyId += 1;

  const button = document.createElement("button");
  const image = document.createElement("img");
  const position = cornerPosition();

  button.type = "button";
  button.className = "enemy";
  button.setAttribute("aria-label", "Shoot outlaw");
  button.dataset.id = String(id);
  button.style.left = `${position.x}px`;
  button.style.top = `${position.y}px`;

  image.src = enemyImages[Math.floor(Math.random() * enemyImages.length)];
  image.alt = "";
  button.append(image);

  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    shootAt(event);
    hitEnemy(id, button, event.offsetX, event.offsetY);
  });

  enemyLayer.append(button);
  state.enemies.set(id, {
    element: button,
    age: 0,
    lifetime: 3
  });
}

function hitEnemy(id, enemy, offsetX, offsetY) {
  const enemyState = state.enemies.get(id);
  if (!enemyState) return;

  const killTime = performance.now();
  const fastShot = speedBonus(killTime);
  const endShot = endgameBonus();
  const lastSecondBonus = enemyState.lifetime - enemyState.age <= 1 ? 20 : 0;
  state.enemies.delete(id);
  state.streak += 1;
  state.kills += 1;
  const basePoints = scoreValue();
  const points = Math.round(basePoints * (1 + fastShot.rate + endShot.rate)) + lastSecondBonus;
  const labels = [];
  if (fastShot.label) labels.push(fastShot.label.trim());
  if (endShot.label) labels.push(endShot.label);
  if (lastSecondBonus) labels.push("last second +20");
  state.score += points;
  state.bestBonus = Math.max(state.bestBonus, points);
  state.bestKills = Math.max(state.bestKills, state.kills);
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  state.lastKillTime = killTime;
  localStorage.setItem("wild-west-best-bonus", String(state.bestBonus));
  localStorage.setItem("wild-west-best-kills", String(state.bestKills));
  localStorage.setItem("wild-west-best-streak", String(state.bestStreak));
  updateStats();

  enemy.classList.add("hit");
  showPoints(enemy.offsetLeft + offsetX, enemy.offsetTop + offsetY, points, labels.length ? ` ${labels.join(" ")}` : "");
  enemy.addEventListener("animationend", () => enemy.remove(), { once: true });
}

function shootAt(event, missed = false) {
  const rect = stage.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;

  gunCursor.style.left = `${x}px`;
  gunCursor.style.top = `${y}px`;
  shotFlash.style.left = `${x}px`;
  shotFlash.style.top = `${y}px`;
  shotFlash.classList.remove("active");
  void shotFlash.offsetWidth;
  shotFlash.classList.add("active");

  gunCursor.classList.remove("shooting");
  void gunCursor.offsetWidth;
  gunCursor.classList.add("shooting");
  if (missed) playDryFire();
  else playGunShot();
}

function moveGun(event) {
  const rect = stage.getBoundingClientRect();
  gunCursor.style.left = `${event.clientX - rect.left}px`;
  gunCursor.style.top = `${event.clientY - rect.top}px`;
}

function clearEnemies() {
  for (const enemy of state.enemies.values()) enemy.element.remove();
  state.enemies.clear();
  enemyLayer.querySelectorAll(".points").forEach((point) => point.remove());
}

function missEnemy(id, enemy) {
  if (!state.enemies.has(id)) return;

  state.enemies.delete(id);
  enemy.element.classList.add("missed");
  enemy.element.addEventListener("animationend", () => enemy.element.remove(), { once: true });
}

function startGame() {
  state.running = true;
  state.score = 0;
  state.kills = 0;
  state.streak = 0;
  state.lastKillTime = 0;
  state.timeLeft = 60;
  state.lastTime = performance.now();
  state.spawnTimer = 0;
  clearEnemies();
  playMusic();
  overlay.classList.add("hidden");
  recordsButton.hidden = true;
  recordsPanel.hidden = true;
  startButton.textContent = "Start showdown";
  updateStats();
  requestAnimationFrame(loop);
}

function finishGame() {
  state.running = false;
  const scoreBeforeFinalBonus = state.score;
  const killBonus = finalKillsBonus();
  const finalBonusPoints = Math.round(scoreBeforeFinalBonus * killBonus.rate);
  if (finalBonusPoints) state.score += finalBonusPoints;
  state.best = Math.max(state.best, state.score);
  localStorage.setItem("wild-west-best", String(state.best));
  stopMusic();
  clearEnemies();
  updateStats();
  overlayTitle.textContent = `Final score: ${state.score}`;
  overlayText.textContent = finalBonusPoints
    ? `Final kill bonus: +${finalBonusPoints} (${killBonus.label}).`
    : state.score >= state.best
      ? "New best. The saloon is briefly peaceful."
      : "The dust settles. Another round is ready.";
  startButton.textContent = "Play again";
  recordsButton.hidden = false;
  recordsPanel.hidden = true;
  overlay.classList.remove("hidden");
}

function update(dt) {
  if (!state.running) return;

  state.timeLeft -= dt;
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    finishGame();
    return;
  }

  state.spawnTimer -= dt;
  if (state.spawnTimer <= 0) {
    const count = 1 + Math.floor(Math.random() * maxEnemies());
    for (let i = 0; i < count; i += 1) spawnEnemy();
    state.spawnTimer = spawnDelay();
  }

  for (const [id, enemy] of state.enemies) {
    enemy.age += dt;
    enemy.element.classList.toggle("warning", state.timeLeft <= 10 || enemy.lifetime - enemy.age <= 0.75);
    if (enemy.age >= enemy.lifetime) missEnemy(id, enemy);
  }

  updateStats();
}

function loop(timestamp) {
  const dt = Math.min(0.033, (timestamp - state.lastTime) / 1000 || 0);
  state.lastTime = timestamp;
  update(dt);
  if (state.running) requestAnimationFrame(loop);
}

stage.addEventListener("pointermove", moveGun);
stage.addEventListener("pointerdown", (event) => {
  if (event.target.closest(".enemy")) return;
  if (state.running) {
    shootAt(event, true);
    reduceStreak();
  }
});
startButton.addEventListener("click", startGame);
recordsButton.addEventListener("click", () => {
  recordsPanel.hidden = !recordsPanel.hidden;
});
resetRecordsButton.addEventListener("click", () => {
  state.best = 0;
  state.bestBonus = 0;
  state.bestKills = 0;
  state.bestStreak = 0;
  localStorage.setItem("wild-west-best", "0");
  localStorage.setItem("wild-west-best-bonus", "0");
  localStorage.setItem("wild-west-best-kills", "0");
  localStorage.setItem("wild-west-best-streak", "0");
  updateStats();
});

updateStats();

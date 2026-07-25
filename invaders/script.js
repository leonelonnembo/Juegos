const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const livesEl = document.getElementById('lives');

const player = { width: 36, height: 16, x: canvas.width / 2 - 18, y: canvas.height - 30, speed: 5 };
const enemyRows = 4;
const enemyCols = 8;
const enemyWidth = 32;
const enemyHeight = 22;
const enemyPadding = 12;
const enemyOffsetTop = 50;
const enemyOffsetLeft = 30;

let enemies = [];
let enemyDir = 1;
let enemySpeed = 0.6;
let playerBullets = [];
let enemyBullets = [];
let score = 0;
let lives = 3;
let gameOver = false;
let won = false;
let wave = 1;

const keys = {};
let lastShot = 0;

function buildEnemies() {
  enemies = [];
  for (let r = 0; r < enemyRows; r++) {
    for (let c = 0; c < enemyCols; c++) {
      enemies.push({
        x: enemyOffsetLeft + c * (enemyWidth + enemyPadding),
        y: enemyOffsetTop + r * (enemyHeight + enemyPadding),
        alive: true,
        row: r,
      });
    }
  }
}

function resetGame() {
  buildEnemies();
  enemyDir = 1;
  enemySpeed = 0.6 + (wave - 1) * 0.2;
  playerBullets = [];
  enemyBullets = [];
  player.x = canvas.width / 2 - player.width / 2;
  score = 0;
  lives = 3;
  wave = 1;
  gameOver = false;
  won = false;
  scoreEl.textContent = score;
  livesEl.textContent = lives;
}

function nextWave() {
  wave++;
  buildEnemies();
  enemyDir = 1;
  enemySpeed = 0.6 + (wave - 1) * 0.2;
  playerBullets = [];
  enemyBullets = [];
}

document.addEventListener('keydown', (e) => {
  keys[e.key] = true;
  if (e.code === 'Space') e.preventDefault();
  if (gameOver && e.key === 'Enter') resetGame();
});
document.addEventListener('keyup', (e) => { keys[e.key] = false; });

function update() {
  if (gameOver) return;

  if (keys['ArrowLeft']) player.x -= player.speed;
  if (keys['ArrowRight']) player.x += player.speed;
  player.x = Math.max(0, Math.min(canvas.width - player.width, player.x));

  const now = Date.now();
  if (keys['Space'] || keys[' ']) {
    if (now - lastShot > 350) {
      playerBullets.push({ x: player.x + player.width / 2 - 2, y: player.y });
      lastShot = now;
    }
  }

  playerBullets.forEach((b) => { b.y -= 6; });
  playerBullets = playerBullets.filter((b) => b.y > 0);

  const aliveEnemies = enemies.filter((e) => e.alive);
  let hitEdge = false;
  aliveEnemies.forEach((e) => {
    e.x += enemySpeed * enemyDir;
    if (e.x <= 0 || e.x + enemyWidth >= canvas.width) hitEdge = true;
  });

  if (hitEdge) {
    enemyDir *= -1;
    aliveEnemies.forEach((e) => { e.y += 14; });
  }

  if (Math.random() < 0.015 * wave && aliveEnemies.length > 0) {
    const shooter = aliveEnemies[Math.floor(Math.random() * aliveEnemies.length)];
    enemyBullets.push({ x: shooter.x + enemyWidth / 2 - 2, y: shooter.y + enemyHeight });
  }

  enemyBullets.forEach((b) => { b.y += 4; });
  enemyBullets = enemyBullets.filter((b) => b.y < canvas.height);

  playerBullets.forEach((bullet) => {
    aliveEnemies.forEach((enemy) => {
      if (
        enemy.alive &&
        bullet.x < enemy.x + enemyWidth &&
        bullet.x + 4 > enemy.x &&
        bullet.y < enemy.y + enemyHeight &&
        bullet.y > enemy.y
      ) {
        enemy.alive = false;
        bullet.hit = true;
        score += 10;
        scoreEl.textContent = score;
      }
    });
  });
  playerBullets = playerBullets.filter((b) => !b.hit);

  enemyBullets.forEach((bullet) => {
    if (
      bullet.x < player.x + player.width &&
      bullet.x + 4 > player.x &&
      bullet.y < player.y + player.height &&
      bullet.y + 8 > player.y
    ) {
      bullet.hit = true;
      loseLife();
    }
  });
  enemyBullets = enemyBullets.filter((b) => !b.hit);

  if (aliveEnemies.some((e) => e.y + enemyHeight >= player.y)) {
    loseLife();
  }

  if (enemies.every((e) => !e.alive)) {
    nextWave();
  }
}

function loseLife() {
  lives--;
  livesEl.textContent = lives;
  if (lives <= 0) {
    gameOver = true;
    won = false;
  } else {
    buildEnemies();
    enemyDir = 1;
    enemyBullets = [];
  }
}

function draw() {
  ctx.fillStyle = '#0b0b12';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#00cec9';
  ctx.fillRect(player.x, player.y, player.width, player.height);

  const rowColors = ['#ff7675', '#fdcb6e', '#55efc4', '#a29bfe'];
  enemies.forEach((e) => {
    if (!e.alive) return;
    ctx.fillStyle = rowColors[e.row % rowColors.length];
    ctx.fillRect(e.x, e.y, enemyWidth, enemyHeight);
  });

  ctx.fillStyle = '#00cec9';
  playerBullets.forEach((b) => ctx.fillRect(b.x, b.y, 4, 10));

  ctx.fillStyle = '#ff7675';
  enemyBullets.forEach((b) => ctx.fillRect(b.x, b.y, 4, 10));

  ctx.fillStyle = 'white';
  ctx.font = '14px Arial';
  ctx.textAlign = 'left';
  ctx.fillText(`Oleada ${wave}`, 10, 20);

  if (gameOver) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'white';
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Game Over', canvas.width / 2, canvas.height / 2 - 10);
    ctx.font = '16px Arial';
    ctx.fillText('Enter para reiniciar', canvas.width / 2, canvas.height / 2 + 20);
  }
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

resetGame();
loop();

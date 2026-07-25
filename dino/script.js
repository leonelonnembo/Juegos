const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');

const groundY = 170;
const gravity = 0.6;
const jumpPower = -11;

let dino, obstacles, frame, speed, score, best, gameOver, started;

function resetGame() {
  dino = { x: 50, y: groundY - 40, width: 34, height: 40, velocityY: 0, jumping: false, ducking: false };
  obstacles = [];
  frame = 0;
  speed = 5;
  score = 0;
  gameOver = false;
  started = false;
  best = Number(localStorage.getItem('dinoBest') || 0);
  scoreEl.textContent = score;
  bestEl.textContent = best;
}

function jump() {
  if (gameOver) {
    resetGame();
    return;
  }
  started = true;
  if (!dino.jumping) {
    dino.velocityY = jumpPower;
    dino.jumping = true;
  }
}

function setDuck(state) {
  if (!dino.jumping) dino.ducking = state;
}

document.addEventListener('keydown', (e) => {
  if (e.code === 'Space' || e.key === 'ArrowUp') { e.preventDefault(); jump(); }
  if (e.key === 'ArrowDown') { e.preventDefault(); setDuck(true); }
});
document.addEventListener('keyup', (e) => {
  if (e.key === 'ArrowDown') setDuck(false);
});
canvas.addEventListener('mousedown', jump);
canvas.addEventListener('touchstart', (e) => { e.preventDefault(); jump(); });

function spawnObstacle() {
  const isBird = Math.random() < 0.3 && score > 5;
  if (isBird) {
    obstacles.push({ x: canvas.width, y: groundY - 60, width: 30, height: 20, type: 'bird' });
  } else {
    const height = 30 + Math.random() * 20;
    obstacles.push({ x: canvas.width, y: groundY - height, width: 18, height, type: 'cactus' });
  }
}

function dinoHeight() {
  return dino.ducking ? 22 : dino.height;
}

function update() {
  if (!started || gameOver) return;

  frame++;
  speed += 0.001;

  if (frame % Math.max(50, Math.floor(90 - speed * 3)) === 0) spawnObstacle();

  dino.velocityY += gravity;
  dino.y += dino.velocityY;
  if (dino.y >= groundY - dino.height) {
    dino.y = groundY - dino.height;
    dino.velocityY = 0;
    dino.jumping = false;
  }

  obstacles.forEach((o) => { o.x -= speed; });
  obstacles = obstacles.filter((o) => o.x + o.width > 0);

  const dTop = dino.y + (dino.height - dinoHeight());
  const dBottom = dino.y + dino.height;

  obstacles.forEach((o) => {
    const withinX = dino.x + dino.width > o.x && dino.x < o.x + o.width;
    const withinY = dBottom > o.y && dTop < o.y + o.height;
    if (withinX && withinY) {
      gameOver = true;
      if (score > best) {
        best = score;
        localStorage.setItem('dinoBest', best);
        bestEl.textContent = best;
      }
    }
  });

  score = Math.floor(frame / 6);
  scoreEl.textContent = score;
}

function draw() {
  ctx.fillStyle = '#14141f';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#3a3a5c';
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  ctx.lineTo(canvas.width, groundY);
  ctx.stroke();

  const h = dinoHeight();
  ctx.fillStyle = '#00cec9';
  ctx.fillRect(dino.x, dino.y + (dino.height - h), dino.width, h);

  obstacles.forEach((o) => {
    ctx.fillStyle = o.type === 'bird' ? '#ff7675' : '#55efc4';
    ctx.fillRect(o.x, o.y, o.width, o.height);
  });

  if (!started) {
    ctx.fillStyle = 'white';
    ctx.font = 'bold 18px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Espacio para empezar', canvas.width / 2, canvas.height / 2);
  }

  if (gameOver) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'white';
    ctx.font = 'bold 22px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Game Over', canvas.width / 2, canvas.height / 2 - 10);
    ctx.font = '15px Arial';
    ctx.fillText('Espacio para reiniciar', canvas.width / 2, canvas.height / 2 + 18);
  }
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

resetGame();
loop();

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');

const gravity = 0.45;
const flapPower = -7.5;
const pipeGap = 140;
const pipeWidth = 60;
const pipeSpeed = 2.6;
const pipeInterval = 100;

let bird, pipes, frame, score, best, gameOver, started;

function resetGame() {
  bird = { x: 70, y: canvas.height / 2, radius: 14, velocity: 0 };
  pipes = [];
  frame = 0;
  score = 0;
  gameOver = false;
  started = false;
  best = Number(localStorage.getItem('flappyBest') || 0);
  scoreEl.textContent = score;
  bestEl.textContent = best;
}

function flap() {
  if (gameOver) {
    resetGame();
    return;
  }
  started = true;
  bird.velocity = flapPower;
}

canvas.addEventListener('mousedown', flap);
canvas.addEventListener('touchstart', (e) => { e.preventDefault(); flap(); });
document.addEventListener('keydown', (e) => {
  if (e.code === 'Space') { e.preventDefault(); flap(); }
});

function spawnPipe() {
  const minTop = 40;
  const maxTop = canvas.height - pipeGap - 40;
  const topHeight = Math.random() * (maxTop - minTop) + minTop;
  pipes.push({ x: canvas.width, top: topHeight, passed: false });
}

function update() {
  if (!started || gameOver) return;

  frame++;
  if (frame % pipeInterval === 0) spawnPipe();

  bird.velocity += gravity;
  bird.y += bird.velocity;

  pipes.forEach((pipe) => { pipe.x -= pipeSpeed; });
  pipes = pipes.filter((pipe) => pipe.x + pipeWidth > 0);

  pipes.forEach((pipe) => {
    if (!pipe.passed && pipe.x + pipeWidth < bird.x) {
      pipe.passed = true;
      score++;
      scoreEl.textContent = score;
    }

    const withinX = bird.x + bird.radius > pipe.x && bird.x - bird.radius < pipe.x + pipeWidth;
    const hitsTop = bird.y - bird.radius < pipe.top;
    const hitsBottom = bird.y + bird.radius > pipe.top + pipeGap;

    if (withinX && (hitsTop || hitsBottom)) {
      endGame();
    }
  });

  if (bird.y + bird.radius > canvas.height || bird.y - bird.radius < 0) {
    endGame();
  }
}

function endGame() {
  if (gameOver) return;
  gameOver = true;
  if (score > best) {
    best = score;
    localStorage.setItem('flappyBest', best);
    bestEl.textContent = best;
  }
}

function draw() {
  ctx.fillStyle = '#14141f';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#00b894';
  pipes.forEach((pipe) => {
    ctx.fillRect(pipe.x, 0, pipeWidth, pipe.top);
    ctx.fillRect(pipe.x, pipe.top + pipeGap, pipeWidth, canvas.height - pipe.top - pipeGap);
  });

  ctx.fillStyle = '#fdcb6e';
  ctx.beginPath();
  ctx.arc(bird.x, bird.y, bird.radius, 0, Math.PI * 2);
  ctx.fill();

  if (!started) {
    ctx.fillStyle = 'white';
    ctx.font = 'bold 20px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Click o Espacio para empezar', canvas.width / 2, canvas.height / 2);
  }

  if (gameOver) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'white';
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Game Over', canvas.width / 2, canvas.height / 2 - 10);
    ctx.font = '16px Arial';
    ctx.fillText('Click para reiniciar', canvas.width / 2, canvas.height / 2 + 20);
  }
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

resetGame();
loop();

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const livesEl = document.getElementById('lives');

const paddleWidth = 90;
const paddleHeight = 12;
const ballRadius = 7;

const brickRows = 5;
const brickCols = 8;
const brickWidth = 50;
const brickHeight = 18;
const brickGap = 6;
const brickOffsetTop = 40;
const brickOffsetLeft = (canvas.width - (brickCols * (brickWidth + brickGap) - brickGap)) / 2;
const brickColors = ['#ff7675', '#fdcb6e', '#55efc4', '#74b9ff', '#a29bfe'];

let paddleX = canvas.width / 2 - paddleWidth / 2;
let ball = { x: canvas.width / 2, y: canvas.height - 40, dx: 3, dy: -3 };
let bricks = [];
let score = 0;
let lives = 3;
let gameOver = false;
let won = false;

function buildBricks() {
  bricks = [];
  for (let r = 0; r < brickRows; r++) {
    for (let c = 0; c < brickCols; c++) {
      bricks.push({
        x: brickOffsetLeft + c * (brickWidth + brickGap),
        y: brickOffsetTop + r * (brickHeight + brickGap),
        alive: true,
        color: brickColors[r % brickColors.length],
      });
    }
  }
}

function resetBall() {
  ball = { x: canvas.width / 2, y: canvas.height - 40, dx: 3, dy: -3 };
  paddleX = canvas.width / 2 - paddleWidth / 2;
}

function resetGame() {
  buildBricks();
  resetBall();
  score = 0;
  lives = 3;
  gameOver = false;
  won = false;
  scoreEl.textContent = score;
  livesEl.textContent = lives;
}

canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  const mouseX = e.clientX - rect.left;
  paddleX = mouseX - paddleWidth / 2;
});

const keys = {};
document.addEventListener('keydown', (e) => {
  keys[e.key] = true;
  if (gameOver && e.key === 'Enter') resetGame();
});
document.addEventListener('keyup', (e) => { keys[e.key] = false; });

function clampPaddle() {
  paddleX = Math.max(0, Math.min(canvas.width - paddleWidth, paddleX));
}

function update() {
  if (gameOver) return;

  if (keys['ArrowLeft']) paddleX -= 6;
  if (keys['ArrowRight']) paddleX += 6;
  clampPaddle();

  ball.x += ball.dx;
  ball.y += ball.dy;

  if (ball.x - ballRadius < 0 || ball.x + ballRadius > canvas.width) ball.dx *= -1;
  if (ball.y - ballRadius < 0) ball.dy *= -1;

  const paddleY = canvas.height - 20;
  if (
    ball.y + ballRadius > paddleY &&
    ball.y + ballRadius < paddleY + paddleHeight &&
    ball.x > paddleX &&
    ball.x < paddleX + paddleWidth &&
    ball.dy > 0
  ) {
    const hitPos = (ball.x - (paddleX + paddleWidth / 2)) / (paddleWidth / 2);
    ball.dy = -Math.abs(ball.dy);
    ball.dx = hitPos * 5;
  }

  if (ball.y - ballRadius > canvas.height) {
    lives--;
    livesEl.textContent = lives;
    if (lives <= 0) {
      gameOver = true;
    } else {
      resetBall();
    }
  }

  bricks.forEach((brick) => {
    if (!brick.alive) return;
    if (
      ball.x > brick.x &&
      ball.x < brick.x + brickWidth &&
      ball.y - ballRadius < brick.y + brickHeight &&
      ball.y + ballRadius > brick.y
    ) {
      brick.alive = false;
      ball.dy *= -1;
      score += 10;
      scoreEl.textContent = score;
    }
  });

  if (bricks.every((b) => !b.alive)) {
    gameOver = true;
    won = true;
  }
}

function draw() {
  ctx.fillStyle = '#14141f';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  bricks.forEach((brick) => {
    if (!brick.alive) return;
    ctx.fillStyle = brick.color;
    ctx.fillRect(brick.x, brick.y, brickWidth, brickHeight);
  });

  ctx.fillStyle = '#6c5ce7';
  ctx.fillRect(paddleX, canvas.height - 20, paddleWidth, paddleHeight);

  ctx.fillStyle = 'white';
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ballRadius, 0, Math.PI * 2);
  ctx.fill();

  if (gameOver) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'white';
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(won ? '¡Ganaste! 🎉' : 'Game Over', canvas.width / 2, canvas.height / 2 - 10);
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

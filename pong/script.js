const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scorePlayerEl = document.getElementById('scorePlayer');
const scoreCpuEl = document.getElementById('scoreCpu');

const paddleWidth = 10;
const paddleHeight = 80;
const winScore = 5;

const player = { x: 15, y: canvas.height / 2 - paddleHeight / 2, score: 0 };
const cpu = { x: canvas.width - 25, y: canvas.height / 2 - paddleHeight / 2, score: 0 };

const ball = { x: canvas.width / 2, y: canvas.height / 2, r: 8, speedX: 4, speedY: 4 };

let gameOver = false;

function resetBall() {
  ball.x = canvas.width / 2;
  ball.y = canvas.height / 2;
  ball.speedX = (Math.random() > 0.5 ? 1 : -1) * 4;
  ball.speedY = (Math.random() > 0.5 ? 1 : -1) * 4;
}

canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  const mouseY = e.clientY - rect.top;
  player.y = mouseY - paddleHeight / 2;
});

document.addEventListener('keydown', (e) => {
  if (gameOver && e.key === 'Enter') {
    player.score = 0;
    cpu.score = 0;
    scorePlayerEl.textContent = 0;
    scoreCpuEl.textContent = 0;
    gameOver = false;
    resetBall();
    return;
  }
  if (e.key === 'ArrowUp') player.y -= 30;
  if (e.key === 'ArrowDown') player.y += 30;
});

function clampPaddles() {
  player.y = Math.max(0, Math.min(canvas.height - paddleHeight, player.y));
  cpu.y = Math.max(0, Math.min(canvas.height - paddleHeight, cpu.y));
}

function update() {
  if (gameOver) return;

  ball.x += ball.speedX;
  ball.y += ball.speedY;

  if (ball.y - ball.r < 0 || ball.y + ball.r > canvas.height) {
    ball.speedY *= -1;
  }

  const cpuCenter = cpu.y + paddleHeight / 2;
  if (cpuCenter < ball.y - 10) cpu.y += 3.5;
  else if (cpuCenter > ball.y + 10) cpu.y -= 3.5;

  clampPaddles();

  if (
    ball.x - ball.r < player.x + paddleWidth &&
    ball.y > player.y &&
    ball.y < player.y + paddleHeight &&
    ball.speedX < 0
  ) {
    ball.speedX *= -1.05;
    const hitPos = (ball.y - (player.y + paddleHeight / 2)) / (paddleHeight / 2);
    ball.speedY = hitPos * 5;
  }

  if (
    ball.x + ball.r > cpu.x &&
    ball.y > cpu.y &&
    ball.y < cpu.y + paddleHeight &&
    ball.speedX > 0
  ) {
    ball.speedX *= -1.05;
    const hitPos = (ball.y - (cpu.y + paddleHeight / 2)) / (paddleHeight / 2);
    ball.speedY = hitPos * 5;
  }

  if (ball.x < 0) {
    cpu.score++;
    scoreCpuEl.textContent = cpu.score;
    checkWin();
    resetBall();
  }

  if (ball.x > canvas.width) {
    player.score++;
    scorePlayerEl.textContent = player.score;
    checkWin();
    resetBall();
  }
}

function checkWin() {
  if (player.score >= winScore || cpu.score >= winScore) {
    gameOver = true;
  }
}

function draw() {
  ctx.fillStyle = '#14141f';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = 'rgba(255,255,255,0.15)';
  ctx.setLineDash([6, 10]);
  ctx.beginPath();
  ctx.moveTo(canvas.width / 2, 0);
  ctx.lineTo(canvas.width / 2, canvas.height);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#00cec9';
  ctx.fillRect(player.x, player.y, paddleWidth, paddleHeight);

  ctx.fillStyle = '#ff7675';
  ctx.fillRect(cpu.x, cpu.y, paddleWidth, paddleHeight);

  ctx.fillStyle = 'white';
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
  ctx.fill();

  if (gameOver) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'white';
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'center';
    const winner = player.score > cpu.score ? '¡Ganaste!' : 'Perdiste';
    ctx.fillText(winner, canvas.width / 2, canvas.height / 2 - 10);
    ctx.font = '16px Arial';
    ctx.fillText('Enter para reiniciar', canvas.width / 2, canvas.height / 2 + 20);
  }
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

loop();

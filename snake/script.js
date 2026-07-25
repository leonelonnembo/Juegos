const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');

const box = 20;
const cols = canvas.width / box;
const rows = canvas.height / box;

let snake, direction, nextDirection, food, score, best, gameOver, loop;

function randomFood() {
  return {
    x: Math.floor(Math.random() * cols),
    y: Math.floor(Math.random() * rows),
  };
}

function resetGame() {
  snake = [{ x: 8, y: 10 }, { x: 7, y: 10 }, { x: 6, y: 10 }];
  direction = 'RIGHT';
  nextDirection = 'RIGHT';
  food = randomFood();
  score = 0;
  gameOver = false;
  scoreEl.textContent = score;
  best = Number(localStorage.getItem('snakeBest') || 0);
  bestEl.textContent = best;
}

function draw() {
  ctx.fillStyle = '#14141f';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#ff7675';
  ctx.fillRect(food.x * box, food.y * box, box, box);

  snake.forEach((segment, i) => {
    ctx.fillStyle = i === 0 ? '#00cec9' : '#6c5ce7';
    ctx.fillRect(segment.x * box, segment.y * box, box - 2, box - 2);
  });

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

function update() {
  if (gameOver) return;

  direction = nextDirection;
  const head = { ...snake[0] };

  if (direction === 'UP') head.y--;
  if (direction === 'DOWN') head.y++;
  if (direction === 'LEFT') head.x--;
  if (direction === 'RIGHT') head.x++;

  const hitsWall = head.x < 0 || head.x >= cols || head.y < 0 || head.y >= rows;
  const willEat = head.x === food.x && head.y === food.y;
  const body = willEat ? snake : snake.slice(0, -1);
  const hitsSelf = body.some((s) => s.x === head.x && s.y === head.y);

  if (hitsWall || hitsSelf) {
    gameOver = true;
    if (score > best) {
      best = score;
      localStorage.setItem('snakeBest', best);
      bestEl.textContent = best;
    }
    draw();
    return;
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score++;
    scoreEl.textContent = score;
    food = randomFood();
  } else {
    snake.pop();
  }

  draw();
}

document.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();

  if (gameOver && key === 'enter') {
    resetGame();
    return;
  }

  if ((key === 'arrowup' || key === 'w') && nextDirection !== 'DOWN') nextDirection = 'UP';
  if ((key === 'arrowdown' || key === 's') && nextDirection !== 'UP') nextDirection = 'DOWN';
  if ((key === 'arrowleft' || key === 'a') && nextDirection !== 'RIGHT') nextDirection = 'LEFT';
  if ((key === 'arrowright' || key === 'd') && nextDirection !== 'LEFT') nextDirection = 'RIGHT';
});

resetGame();
draw();
loop = setInterval(update, 110);

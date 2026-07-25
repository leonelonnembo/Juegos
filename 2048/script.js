const SIZE = 4;
const CELL = 80;
const GAP = 10;

const boardEl = document.getElementById('board');
const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');
const restartBtn = document.getElementById('restart');

let grid = [];
let score = 0;
let best = Number(localStorage.getItem('2048best') || 0);
let gameOver = false;

bestEl.textContent = best;

function emptyGrid() {
  return Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
}

function drawBackground() {
  for (let i = 0; i < SIZE * SIZE; i++) {
    const bg = document.createElement('div');
    bg.className = 'tile-bg';
    boardEl.appendChild(bg);
  }
}

function addRandomTile() {
  const empties = [];
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      if (grid[y][x] === 0) empties.push({ x, y });
    }
  }
  if (empties.length === 0) return;
  const { x, y } = empties[Math.floor(Math.random() * empties.length)];
  grid[y][x] = Math.random() < 0.9 ? 2 : 4;
}

function render() {
  boardEl.querySelectorAll('.tile').forEach((t) => t.remove());

  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const value = grid[y][x];
      if (value === 0) continue;
      const tile = document.createElement('div');
      tile.className = `tile tile-${value > 2048 ? 2048 : value}`;
      tile.textContent = value;
      tile.style.left = `${x * (CELL + GAP) + 10}px`;
      tile.style.top = `${y * (CELL + GAP) + 10}px`;
      boardEl.appendChild(tile);
    }
  }

  scoreEl.textContent = score;
}

function slideRowLeft(row) {
  const filtered = row.filter((v) => v !== 0);
  const merged = [];
  let gained = 0;

  for (let i = 0; i < filtered.length; i++) {
    if (filtered[i] === filtered[i + 1]) {
      const value = filtered[i] * 2;
      merged.push(value);
      gained += value;
      i++;
    } else {
      merged.push(filtered[i]);
    }
  }

  while (merged.length < SIZE) merged.push(0);
  return { row: merged, gained };
}

function rotateGrid(g) {
  const newGrid = emptyGrid();
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      newGrid[x][SIZE - 1 - y] = g[y][x];
    }
  }
  return newGrid;
}

function move(direction) {
  if (gameOver) return;

  let workingGrid = grid;
  let rotations = 0;

  if (direction === 'up') rotations = 3;
  if (direction === 'right') rotations = 2;
  if (direction === 'down') rotations = 1;

  for (let i = 0; i < rotations; i++) workingGrid = rotateGrid(workingGrid);

  let moved = false;
  let gainedTotal = 0;

  const resultGrid = workingGrid.map((row) => {
    const before = row.join(',');
    const { row: newRow, gained } = slideRowLeft(row);
    if (newRow.join(',') !== before) moved = true;
    gainedTotal += gained;
    return newRow;
  });

  let finalGrid = resultGrid;
  for (let i = 0; i < (4 - rotations) % 4; i++) finalGrid = rotateGrid(finalGrid);

  if (!moved) return;

  grid = finalGrid;
  score += gainedTotal;
  if (score > best) {
    best = score;
    localStorage.setItem('2048best', best);
    bestEl.textContent = best;
  }

  addRandomTile();
  render();
  checkGameOver();
}

function checkGameOver() {
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      if (grid[y][x] === 0) return;
      if (x < SIZE - 1 && grid[y][x] === grid[y][x + 1]) return;
      if (y < SIZE - 1 && grid[y][x] === grid[y + 1][x]) return;
    }
  }
  gameOver = true;
  setTimeout(() => alert(`Game Over. Puntaje final: ${score}`), 100);
}

document.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  if (['arrowup', 'w'].includes(key)) { e.preventDefault(); move('up'); }
  if (['arrowdown', 's'].includes(key)) { e.preventDefault(); move('down'); }
  if (['arrowleft', 'a'].includes(key)) { e.preventDefault(); move('left'); }
  if (['arrowright', 'd'].includes(key)) { e.preventDefault(); move('right'); }
});

let touchStartX = 0;
let touchStartY = 0;

boardEl.addEventListener('touchstart', (e) => {
  touchStartX = e.touches[0].clientX;
  touchStartY = e.touches[0].clientY;
});

boardEl.addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].clientX - touchStartX;
  const dy = e.changedTouches[0].clientY - touchStartY;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 30) return;
  if (Math.abs(dx) > Math.abs(dy)) {
    move(dx > 0 ? 'right' : 'left');
  } else {
    move(dy > 0 ? 'down' : 'up');
  }
});

function restart() {
  boardEl.innerHTML = '';
  drawBackground();
  grid = emptyGrid();
  score = 0;
  gameOver = false;
  addRandomTile();
  addRandomTile();
  render();
}

restartBtn.addEventListener('click', restart);

restart();

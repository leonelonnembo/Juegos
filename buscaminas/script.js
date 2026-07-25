const SIZE = 10;
const MINES = 10;

const boardEl = document.getElementById('board');
const minesLeftEl = document.getElementById('minesLeft');
const statusEl = document.getElementById('status');
const restartBtn = document.getElementById('restart');

let grid = [];
let firstClick = true;
let gameOver = false;
let flagsPlaced = 0;
let revealedCount = 0;

function createGrid() {
  grid = [];
  for (let y = 0; y < SIZE; y++) {
    const row = [];
    for (let x = 0; x < SIZE; x++) {
      row.push({ mine: false, revealed: false, flagged: false, adjacent: 0 });
    }
    grid.push(row);
  }
}

function placeMines(safeX, safeY) {
  let placed = 0;
  while (placed < MINES) {
    const x = Math.floor(Math.random() * SIZE);
    const y = Math.floor(Math.random() * SIZE);
    const tooClose = Math.abs(x - safeX) <= 1 && Math.abs(y - safeY) <= 1;
    if (grid[y][x].mine || tooClose) continue;
    grid[y][x].mine = true;
    placed++;
  }

  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      if (grid[y][x].mine) continue;
      grid[y][x].adjacent = countAdjacentMines(x, y);
    }
  }
}

function countAdjacentMines(x, y) {
  let count = 0;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx >= 0 && nx < SIZE && ny >= 0 && ny < SIZE && grid[ny][nx].mine) count++;
    }
  }
  return count;
}

function buildBoard() {
  boardEl.innerHTML = '';
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const cellEl = document.createElement('div');
      cellEl.className = 'cell';
      cellEl.dataset.x = x;
      cellEl.dataset.y = y;
      cellEl.addEventListener('click', () => handleClick(x, y));
      cellEl.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        handleFlag(x, y);
      });
      boardEl.appendChild(cellEl);
    }
  }
}

function cellEl(x, y) {
  return boardEl.children[y * SIZE + x];
}

function handleClick(x, y) {
  if (gameOver) return;
  const cell = grid[y][x];
  if (cell.flagged || cell.revealed) return;

  if (firstClick) {
    placeMines(x, y);
    firstClick = false;
  }

  if (cell.mine) {
    revealAllMines();
    gameOver = true;
    statusEl.textContent = '💥 ¡Boom! Perdiste. Presioná "Reiniciar" para jugar de nuevo.';
    return;
  }

  reveal(x, y);
  checkWin();
}

function reveal(x, y) {
  const cell = grid[y][x];
  if (cell.revealed || cell.flagged) return;
  cell.revealed = true;
  revealedCount++;

  const el = cellEl(x, y);
  el.classList.add('revealed');

  if (cell.adjacent > 0) {
    el.textContent = cell.adjacent;
    el.classList.add(`num-${cell.adjacent}`);
  } else {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx >= 0 && nx < SIZE && ny >= 0 && ny < SIZE) {
          reveal(nx, ny);
        }
      }
    }
  }
}

function handleFlag(x, y) {
  if (gameOver) return;
  const cell = grid[y][x];
  if (cell.revealed) return;

  cell.flagged = !cell.flagged;
  flagsPlaced += cell.flagged ? 1 : -1;
  minesLeftEl.textContent = MINES - flagsPlaced;

  const el = cellEl(x, y);
  el.classList.toggle('flag');
  el.textContent = cell.flagged ? '🚩' : '';
}

function revealAllMines() {
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      if (grid[y][x].mine) {
        const el = cellEl(x, y);
        el.classList.add('revealed', 'mine');
        el.textContent = '💣';
      }
    }
  }
}

function checkWin() {
  if (revealedCount === SIZE * SIZE - MINES) {
    gameOver = true;
    statusEl.textContent = '🎉 ¡Ganaste! Encontraste todas las casillas seguras.';
  }
}

function restart() {
  createGrid();
  buildBoard();
  firstClick = true;
  gameOver = false;
  flagsPlaced = 0;
  revealedCount = 0;
  minesLeftEl.textContent = MINES;
  statusEl.textContent = 'Click izquierdo para revelar · Click derecho para marcar bandera';
}

restartBtn.addEventListener('click', restart);

restart();

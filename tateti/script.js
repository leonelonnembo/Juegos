const boardEl = document.getElementById('board');
const statusEl = document.getElementById('status');
const restartBtn = document.getElementById('restart');
const winsPlayerEl = document.getElementById('winsPlayer');
const winsCpuEl = document.getElementById('winsCpu');
const drawsEl = document.getElementById('draws');

const lines = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

let cells = Array(9).fill(null);
let gameActive = true;
let wins = { player: 0, cpu: 0, draws: 0 };

function buildBoard() {
  boardEl.innerHTML = '';
  cells.forEach((_, i) => {
    const cell = document.createElement('div');
    cell.className = 'cell';
    cell.dataset.index = i;
    cell.addEventListener('click', () => playerMove(i));
    boardEl.appendChild(cell);
  });
}

function render() {
  cells.forEach((value, i) => {
    const cellEl = boardEl.children[i];
    cellEl.textContent = value || '';
    cellEl.className = 'cell' + (value ? ` taken ${value.toLowerCase()}` : '');
  });
}

function checkWinner(board) {
  for (const line of lines) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  if (board.every((c) => c)) return { winner: 'draw' };
  return null;
}

function playerMove(index) {
  if (!gameActive || cells[index]) return;
  cells[index] = 'X';
  render();

  const result = checkWinner(cells);
  if (result) return endGame(result);

  statusEl.textContent = 'Turno de la CPU...';
  gameActive = false;
  setTimeout(cpuMove, 450);
}

function cpuMove() {
  const bestMove = getBestMove();
  cells[bestMove] = 'O';
  render();

  const result = checkWinner(cells);
  if (result) return endGame(result);

  gameActive = true;
  statusEl.textContent = 'Tu turno (X)';
}

function getBestMove() {
  let bestScore = -Infinity;
  let move = null;

  cells.forEach((value, i) => {
    if (!value) {
      cells[i] = 'O';
      const score = minimax(cells, 0, false);
      cells[i] = null;
      if (score > bestScore) {
        bestScore = score;
        move = i;
      }
    }
  });

  return move;
}

function minimax(board, depth, isMaximizing) {
  const result = checkWinner(board);
  if (result) {
    if (result.winner === 'O') return 10 - depth;
    if (result.winner === 'X') return depth - 10;
    return 0;
  }

  if (isMaximizing) {
    let best = -Infinity;
    board.forEach((value, i) => {
      if (!value) {
        board[i] = 'O';
        best = Math.max(best, minimax(board, depth + 1, false));
        board[i] = null;
      }
    });
    return best;
  }

  let best = Infinity;
  board.forEach((value, i) => {
    if (!value) {
      board[i] = 'X';
      best = Math.min(best, minimax(board, depth + 1, true));
      board[i] = null;
    }
  });
  return best;
}

function endGame(result) {
  gameActive = false;

  if (result.winner === 'draw') {
    statusEl.textContent = 'Empate';
    wins.draws++;
    drawsEl.textContent = wins.draws;
  } else {
    if (result.line) {
      result.line.forEach((i) => boardEl.children[i].classList.add('win'));
    }
    if (result.winner === 'X') {
      statusEl.textContent = '¡Ganaste! 🎉';
      wins.player++;
      winsPlayerEl.textContent = wins.player;
    } else {
      statusEl.textContent = 'Ganó la CPU';
      wins.cpu++;
      winsCpuEl.textContent = wins.cpu;
    }
  }
}

function restart() {
  cells = Array(9).fill(null);
  gameActive = true;
  statusEl.textContent = 'Tu turno (X)';
  render();
}

restartBtn.addEventListener('click', restart);

buildBoard();
render();

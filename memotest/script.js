const emojis = ['🍕', '🚀', '🐶', '🎮', '🎵', '⚽', '🌵', '🍩'];
const board = document.getElementById('board');
const movesEl = document.getElementById('moves');
const pairsEl = document.getElementById('pairs');
const restartBtn = document.getElementById('restart');

let cards = [];
let flipped = [];
let matched = 0;
let moves = 0;
let locked = false;

function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function buildBoard() {
  board.innerHTML = '';
  cards = shuffle([...emojis, ...emojis]);
  flipped = [];
  matched = 0;
  moves = 0;
  locked = false;
  movesEl.textContent = moves;
  pairsEl.textContent = matched;

  cards.forEach((emoji, index) => {
    const tile = document.createElement('div');
    tile.className = 'tile';
    tile.dataset.index = index;
    tile.dataset.emoji = emoji;
    tile.addEventListener('click', () => flipTile(tile));
    board.appendChild(tile);
  });
}

function flipTile(tile) {
  if (locked) return;
  if (tile.classList.contains('flipped') || tile.classList.contains('matched')) return;
  if (flipped.length === 2) return;

  tile.classList.add('flipped');
  tile.textContent = tile.dataset.emoji;
  flipped.push(tile);

  if (flipped.length === 2) {
    moves++;
    movesEl.textContent = moves;
    locked = true;

    const [first, second] = flipped;
    if (first.dataset.emoji === second.dataset.emoji) {
      setTimeout(() => {
        first.classList.add('matched');
        second.classList.add('matched');
        matched++;
        pairsEl.textContent = matched;
        flipped = [];
        locked = false;

        if (matched === emojis.length) {
          setTimeout(() => alert(`¡Ganaste en ${moves} movimientos!`), 200);
        }
      }, 400);
    } else {
      setTimeout(() => {
        first.classList.remove('flipped');
        second.classList.remove('flipped');
        first.textContent = '';
        second.textContent = '';
        flipped = [];
        locked = false;
      }, 700);
    }
  }
}

restartBtn.addEventListener('click', buildBoard);

buildBoard();

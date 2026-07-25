const pads = document.querySelectorAll('.pad');
const startBtn = document.getElementById('startBtn');
const roundEl = document.getElementById('round');
const bestEl = document.getElementById('best');
const hintEl = document.getElementById('hint');

const colors = ['green', 'red', 'yellow', 'blue'];
const frequencies = { green: 392, red: 330, yellow: 262, blue: 220 };

let sequence = [];
let playerStep = 0;
let round = 0;
let best = Number(localStorage.getItem('simonBest') || 0);
let acceptingInput = false;

bestEl.textContent = best;

const AudioContextClass = window.AudioContext || window.webkitAudioContext;
const audioCtx = AudioContextClass ? new AudioContextClass() : null;

function playTone(color) {
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.frequency.value = frequencies[color];
  osc.type = 'sine';
  gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.35);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + 0.35);
}

function flashPad(color) {
  const pad = document.getElementById(color);
  pad.classList.add('active');
  playTone(color);
  setTimeout(() => pad.classList.remove('active'), 300);
}

function nextRound() {
  playerStep = 0;
  round++;
  roundEl.textContent = round;
  sequence.push(colors[Math.floor(Math.random() * colors.length)]);
  acceptingInput = false;
  hintEl.textContent = 'Mirá la secuencia...';

  let i = 0;
  const interval = setInterval(() => {
    flashPad(sequence[i]);
    i++;
    if (i >= sequence.length) {
      clearInterval(interval);
      setTimeout(() => {
        acceptingInput = true;
        hintEl.textContent = 'Tu turno: repetí la secuencia.';
      }, 400);
    }
  }, 650);
}

function handlePadClick(color) {
  if (!acceptingInput) return;

  flashPad(color);

  if (color === sequence[playerStep]) {
    playerStep++;
    if (playerStep === sequence.length) {
      acceptingInput = false;
      hintEl.textContent = '¡Bien! Preparando la próxima ronda...';
      setTimeout(nextRound, 900);
    }
  } else {
    acceptingInput = false;
    if (round - 1 > best) {
      best = round - 1;
      localStorage.setItem('simonBest', best);
      bestEl.textContent = best;
    }
    hintEl.textContent = `Perdiste en la ronda ${round}. Presioná "Empezar" para reintentar.`;
    startBtn.disabled = false;
    startBtn.textContent = 'Reintentar';
  }
}

pads.forEach((pad) => {
  pad.addEventListener('click', () => handlePadClick(pad.dataset.color));
});

startBtn.addEventListener('click', () => {
  sequence = [];
  round = 0;
  startBtn.disabled = true;
  nextRound();
});

const countEl = document.getElementById('count');
const rateText = document.getElementById('rateText');
const cookieBtn = document.getElementById('cookie');
const buyClickBtn = document.getElementById('buyClick');
const buyAutoBtn = document.getElementById('buyAuto');
const clickCostEl = document.getElementById('clickCost');
const autoCostEl = document.getElementById('autoCost');
const resetBtn = document.getElementById('reset');

let state = {
  cookies: 0,
  perClick: 1,
  perSecond: 0,
  clickCost: 10,
  autoCost: 50,
};

function load() {
  const saved = localStorage.getItem('clickerState');
  if (saved) state = JSON.parse(saved);
}

function save() {
  localStorage.setItem('clickerState', JSON.stringify(state));
}

function render() {
  countEl.textContent = Math.floor(state.cookies);
  rateText.textContent = state.perSecond > 0 ? `+${state.perSecond} por segundo` : '';
  clickCostEl.textContent = `Costo: ${state.clickCost}`;
  autoCostEl.textContent = `Costo: ${state.autoCost}`;
  buyClickBtn.disabled = state.cookies < state.clickCost;
  buyAutoBtn.disabled = state.cookies < state.autoCost;
}

cookieBtn.addEventListener('click', () => {
  state.cookies += state.perClick;
  save();
  render();
});

buyClickBtn.addEventListener('click', () => {
  if (state.cookies < state.clickCost) return;
  state.cookies -= state.clickCost;
  state.perClick += 1;
  state.clickCost = Math.floor(state.clickCost * 1.8);
  save();
  render();
});

buyAutoBtn.addEventListener('click', () => {
  if (state.cookies < state.autoCost) return;
  state.cookies -= state.autoCost;
  state.perSecond += 1;
  state.autoCost = Math.floor(state.autoCost * 2);
  save();
  render();
});

resetBtn.addEventListener('click', () => {
  if (!confirm('¿Reiniciar todo el progreso?')) return;
  state = { cookies: 0, perClick: 1, perSecond: 0, clickCost: 10, autoCost: 50 };
  save();
  render();
});

setInterval(() => {
  if (state.perSecond > 0) {
    state.cookies += state.perSecond / 10;
    save();
    render();
  }
}, 100);

load();
render();

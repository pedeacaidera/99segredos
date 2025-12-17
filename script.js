const btn = document.getElementById("btnSegredo");
const box = document.getElementById("segredo");
const titulo = document.getElementById("titulo");
const bio = document.getElementById("bio");
const loading = document.getElementById("loading");
const contador = document.getElementById("contador");
const historicoList = document.getElementById("historico");
const historicoBox = document.getElementById("historicoBox");
const resetBtn = document.getElementById("reset");
const toggleTheme = document.getElementById("toggleTheme");
const copyBtn = document.getElementById("copy");
const storyBtn = document.getElementById("story");

/* ===============================
   Sorteio de Cores do Background
================================ */
const BG_COLORS = [
  "#AD9999", "#D1B6B6", "#F2E7EA", "#FFFFFF",
  "#A4A4F4", "#FFB0DD", "#FFE6A1", "#8FEACC",
  "#92D0FF", "#E29B8D", "#FFBE88", "#918181",
  "#654949", "#BC8484", "#E8A68B", "#FFC897",
  "#FFD0B8", "#FFEAD2", "#99E2FF", "#B3FFC7",
  "#FFF19F", "#FFC2DF", "#C5C5FF", "#83FFC1",
  "#A1E9FF", "#FFEA8F", "#FFC897", "#FFB3E6",
  "#FFE780"
];

/* ===============================
   Background
================================ */
function applyBackground(color) {
  document.body.style.backgroundColor = color;
}

/* ===============================
   Relógio Global (1 Segredo por Dia)
================================ */
function getNextMidnight() {
  const d = new Date();
  d.setHours(24, 0, 0, 0);
  return d.getTime();
}

function startCountdown(target) {
  contador.classList.remove("hidden");

  const timer = setInterval(() => {
    const diff = target - Date.now();

    if (diff <= 0) {
      localStorage.removeItem("nextGlobal");
      localStorage.removeItem("bgColor");
      contador.classList.add("hidden");
      btn.disabled = false;
      btn.textContent = "Abrir um Segredo";
      clearInterval(timer);
      return;
    }

    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);

    contador.textContent = `Volte em ${h}h ${m}m ${s}s`;
  }, 1000);
}

/* ===============================
   Mostrar Segredo
================================ */
function showSegredo(segredo) {
  titulo.textContent = segredo.titulo;
  bio.textContent = segredo.bio;
  box.classList.remove("hidden");
}

/* ===============================
   Botão Principal
================================ */
btn.onclick = () => {
  const next = localStorage.getItem("nextGlobal");

  if (next) {
    startCountdown(Number(next));
    btn.disabled = true;
    btn.textContent = "Segredo diário já revelado! Volte amanhã!";
    return;
  }

  loading.classList.remove("hidden");
  box.classList.add("hidden");

  setTimeout(() => {
    const segredo = SEGREDOS[Math.floor(Math.random() * SEGREDOS.length)];

    // Sorteia e salva o background
    const bg =
      BG_COLORS[Math.floor(Math.random() * BG_COLORS.length)];
    localStorage.setItem("bgColor", bg);
    applyBackground(bg);

    showSegredo(segredo);
    saveHistory(segredo);
    renderHistory();

    loading.classList.add("hidden");

    const midnight = getNextMidnight();
    localStorage.setItem("nextGlobal", midnight);
    startCountdown(midnight);

    btn.disabled = true;
    btn.textContent = "Segredo diário já revelado! Volte amanhã!";
  }, 1200);
};

/* ===============================
   Histórico
================================ */
function saveHistory(segredo) {
  const h = JSON.parse(localStorage.getItem("history") || "[]");
  if (!h.find(i => i.titulo === segredo.titulo)) {
    h.push(segredo);
    localStorage.setItem("history", JSON.stringify(h));
  }
}

function renderHistory() {
  const h = JSON.parse(localStorage.getItem("history") || "[]");
  historicoList.innerHTML = "";

  h.forEach(item => {
    const li = document.createElement("li");
    li.textContent = item.titulo;
    li.onclick = () => showSegredo(item);
    historicoList.appendChild(li);
  });

  if (h.length) historicoBox.classList.remove("hidden");
}

renderHistory();

/* ===============================
   Resetar Memória (OBS.: NÃO AFETA BACKGROUND DIÁRIO)
================================ */
resetBtn.onclick = () => {
  localStorage.removeItem("history");
  historicoList.innerHTML = "";
  historicoBox.classList.add("hidden");
  box.classList.add("hidden");
};

/* ===============================
   Copiar
================================ */
copyBtn.onclick = () => {
  navigator.clipboard.writeText(
    `${titulo.textContent} — ${bio.textContent}`
  );
};

/* ===============================
   Modo Storie
================================ */
storyBtn.onclick = () => {
  document.body.classList.toggle("story");
};

/* ===============================
   Tema
================================ */
toggleTheme.onclick = () => {
  const html = document.documentElement;
  const theme = html.dataset.theme === "light" ? "dark" : "light";
  html.dataset.theme = theme;
  localStorage.setItem("theme", theme);
};

document.documentElement.dataset.theme =
  localStorage.getItem("theme") || "light";

/* ===============================
   Início
================================ */
const savedBg = localStorage.getItem("bgColor");
if (savedBg) applyBackground(savedBg);

const nextGlobal = localStorage.getItem("nextGlobal");
if (nextGlobal) {
  btn.disabled = true;
  btn.textContent = "Segredo diário já revelado";
  startCountdown(Number(nextGlobal));
}

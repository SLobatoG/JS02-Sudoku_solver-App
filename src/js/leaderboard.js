// leaderboard.js → Gestiona el histórico/top partidas con persistencia

const STORAGE_KEY = "sudoku_leaderboard";
const MAX_SCORES = 10;

// --- OBTENER RANKING DE LOCAL STORAGE --- //
function getScores() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
}

// --- GUARDAR RESULTADO PARTIDA EN LOCAL STORAGE --- //
function saveScores(scores) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(scores));
}

// --- AÑADIR PUNTUACIÓN --- //
export function addScore(player, timeInSec) {
  if (!player || !timeInSec || isNaN(timeInSec) || timeInSec <= 0) return;
  // Obtener los resultados de partidas anteriores
  const scores = getScores();
  // Guardar puntuación partida actual
  scores.push({ player, time: timeInSec });
  // Ordenar histórico de partidas por tiempo (menor = mejor)
  scores.sort((a, b) => a.time - b.time);
  // Limitar el número de partidas guardadas a MAX_SCORES
  const trimmed = scores.slice(0, MAX_SCORES);
  saveScores(trimmed);
}

// --- IMPRIMIR LEADERBOARD --- //
export function renderLeaderboard(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
    const scores = getScores();
  // No imprimir nada si no hay partidas
  if (scores.length === 0) {
    container.style.display = "none";
    return;
  }
  // Mostrar contenedor si hay datos
  container.style.display = "block";
  container.innerHTML = "";

  // --- TÍTULO --- //
  const title = document.createElement("span");
  title.textContent = `Top ${MAX_SCORES} partidas`;
  container.appendChild(title);

  // --- CONTENEDOR COLUMNAS --- //
  const columnsDiv = document.createElement("div");
  columnsDiv.classList.add("topGames");
  const colLeft = document.createElement("div");
  colLeft.classList.add("colLeft");
  const colRight = document.createElement("div");
  colRight.classList.add("colRight");

  // --- DISTRIBUIR SCORES --- //
  scores.forEach((score, index) => {
    const totalSec = Math.floor(score.time / 1000);
    const min = Math.floor(totalSec / 60);
    const sec = totalSec % 60;
    // Crea el texto a mostrar en el histórico de partidas
    const text = `${score.player} ${String(min).padStart(2,'0')}' ${String(sec).padStart(2,'0')}''`;
    const item = document.createElement("span");
    item.textContent = `${index + 1}. ${text}`;
    // Organizar automaticamente los elementos en dos columnas: izquierda y derecha
    if (index % 2 === 0) {
      colLeft.appendChild(item);   // 0,2,4,6...
    } else {
      colRight.appendChild(item);  // 1,3,5,7...
    }
  });
  columnsDiv.appendChild(colLeft);
  columnsDiv.appendChild(colRight);
  container.appendChild(columnsDiv);
}

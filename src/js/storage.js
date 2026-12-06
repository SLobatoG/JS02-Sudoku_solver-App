// storage.js → Guarda los datos de partida no finalizada en el local storage del navegador

const STORAGE_KEY = "sudoku_game";

// Guardar partida completa
export function saveGame(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// Cargar partida
export function loadGame() {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) return null;
  return JSON.parse(data);
}

// Borrar partida (cuando se completa o se limpia)
export function clearGame() {
  localStorage.removeItem(STORAGE_KEY);
}

// gameState.js → Estado global de la partida

// Objeto centralizado que contiene todo el estado del juego
export const gameState = {
  currentPlayer: "",      // Iniciales del jugador
  puzzle: null,           // Puzzle que verá el jugador
  solution: null,         // Solución completa del Sudoku
  stopwatch: null,        // Instancia del temporizador
  gameInProgress: false   // Indica si hay una partida activa
};

// Función iniciar nueva partida
export function startGame(player, puzzle, solution, stopwatchInstance) {
  gameState.currentPlayer = player;
  gameState.puzzle = puzzle;
  gameState.solution = solution;
  gameState.stopwatch = stopwatchInstance;
  gameState.gameInProgress = true;
}

// Función finalizar partida
export function endGame() {
  gameState.currentPlayer = "";
  gameState.puzzle = null;
  gameState.solution = null;
  gameState.stopwatch = null;
  gameState.gameInProgress = false;
}

// Función cargar partida guardada
export function loadGameState(savedGame, stopwatchInstance) {
  gameState.currentPlayer = savedGame.player;
  gameState.puzzle = savedGame.board;
  gameState.solution = savedGame.solution;
  gameState.stopwatch = stopwatchInstance;
  gameState.gameInProgress = true;
}

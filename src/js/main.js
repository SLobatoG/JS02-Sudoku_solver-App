// main.js → Controla eventos y flujo de la aplicación (interacción usuario)

import '../styles/main.scss';
import { createGrid, updateNumberStyles } from './ui.js';
import { createPuzzleFromSolution } from './initiate.js';
import { gameState, startGame, endGame, loadGameState } from './gameState.js';
import { validateBoard, getBoardFromDOM, isBoardComplete } from './validate.js';
import { generateSolvedBoard } from './solver.js';
import { createStopwatch } from './utils.js';
import { addScore, renderLeaderboard } from './leaderboard.js';
import { saveGame, loadGame, clearGame } from './storage.js';

gameState.stopwatch = createStopwatch();

// --- FUNCIÓN PARA SOLICITAR INICIALES AL JUGADOR --- //
function promptPlayer(playerDisplay) {
  let initials = "";
  while (!initials || initials.length > 3) {
    initials = prompt("Introduce tus iniciales (max 3 caracteres):");
    if (initials) initials = initials.toUpperCase().slice(0,3);
  }
  // Mostrar iniciales en pantalla
  playerDisplay.textContent = initials;
  return initials;
}

// --- FUNCIÓN PARA GUARDAR ESTADO DE LA PARTIDA --- //
function saveCurrentGame(elapsedOverride = null) {
  const { board, cells } = getBoardFromDOM();
  const gameData = {
    board,
    solution: gameState.solution,
    player: gameState.currentPlayer,
    difficulty: document.getElementById("difficulty").value,
    time: elapsedOverride ?? gameState.stopwatch.getTime(),
    lastUpdated: Date.now(),
    showCompleted: toggleCompleted.checked,
    showErrors: toggleValidation.checked,
    disabledCells: Array.from(cells).map(cell => cell.disabled)
  };
  saveGame(gameData);
}

// Espera a que el DOM esté completamente cargado antes de ejecutar el código
document.addEventListener("DOMContentLoaded", () => {
  const playerDisplay = document.getElementById("jugadorIniciales");
  const startBtn = document.getElementById("startBtn");
  const solvertBtn = document.getElementById("solvertBtn");
  const validateBtn = document.getElementById("validateBtn");
  const delBtn = document.getElementById("delBtn");
  const toggleCompleted = document.getElementById("toggleCompleted");
  const numbersRow = document.getElementById("numbersRow");
  const toggleValidation = document.getElementById("toggleValidation");
  const messages = document.getElementById("messages");

  // --- PREPARAR TABLERO DE 9 X 9 --- //
  createGrid();
  renderLeaderboard('ranking');

  // --- GUARDA EL TABLERO CADA SEGUNDO SI HAY UNA PARTIDA INICIADA --- //
  setInterval(() => {
    if (gameState.solution) {
      saveCurrentGame();
    }
  }, 1000);

  // --- CARGAR PARTIDA GUARDADA --- //
  const savedGame = loadGame();
  if (savedGame && savedGame.board.some(row => row.some(num => num !== 0))) {
    // Deshabilitar el botón de inicio de nuevas partidas
    startBtn.disabled = true;
    loadGameState(savedGame, createStopwatch());
    // Mostrar iniciales
    playerDisplay.textContent = gameState.currentPlayer;
    // Restaurar dificultad
    document.getElementById("difficulty").value = savedGame.difficulty;
    // Restaurar tablero
    const cells = document.querySelectorAll("#grid input");
    savedGame.board.forEach((row, r) => {
      row.forEach((num, c) => {
        const cell = cells[r * 9 + c];
        cell.value = num !== 0 ? num : "";
        cell.disabled = savedGame.disabledCells[r * 9 + c];
      });
    });
    // Restaurar checkboxes
    toggleCompleted.checked = savedGame.showCompleted;
    toggleValidation.checked = savedGame.showErrors;
    if (toggleCompleted.checked) {
      numbersRow.style.display = "flex";
      numbersRow.innerHTML = "";
      for (let i = 1; i <= 9; i++) {
        const numCell = document.createElement("span");
        numCell.textContent = i;
        numCell.classList.add("numberCellOn");
        numbersRow.appendChild(numCell);
      }
      updateNumberStyles();
    } else {
      numbersRow.style.display = "none";
    }
    // Iniciar el temporizador restaurado
    gameState.stopwatch.update(gameState.stopwatch.formatDisplay());
    gameState.stopwatch.start();
    updateNumberStyles();
  }

  // --- BOTÓN PARA INICIAR PARTIDA --- //
  startBtn.addEventListener("click", () => {
    // Deshabilitar el botón de inicio de nuevas partidas
    startBtn.disabled = true;
    const player = promptPlayer(playerDisplay);
    const difficulty = document.getElementById("difficulty").value;
    // Generar solución completa
    const solution = generateSolvedBoard();
    // Definir número de celdas visibles según dificultad
    let cellsToFill;
    switch(difficulty) {
      case "easy": cellsToFill = 16; break;
      case "medium": cellsToFill = 32; break;
      case "hard": cellsToFill = 48; break;
      default: cellsToFill = 32;
    }
    // Crear puzzle a partir de la solución
    const puzzle = createPuzzleFromSolution(solution, cellsToFill);
    // Iniciar partida en gameState
    const stopwatchInstance = createStopwatch(saveCurrentGame);
    stopwatchInstance.reset();
    stopwatchInstance.start();
    startGame(player, puzzle, solution, stopwatchInstance);
    // Actualizar el DOM
    const cells = document.querySelectorAll("#grid input");
    puzzle.forEach((row, r) => {
      row.forEach((num, c) => {
        const cell = cells[r * 9 + c];
        cell.value = num !== 0 ? num : "";
        cell.disabled = num !== 0;
        cell.classList.remove("error");
      });
    });
    messages.textContent = "";
    updateNumberStyles();
  });

  // --- BOTÓN SOLUCIÓN ALEATORIA DE PARTIDA (OCULTO) --- //
  solvertBtn.addEventListener("click", () => {
    // Si no se ha iniciado partida, aún no creado una solución aleatoria
    if (!gameState.solution) {
      // Muestra un mensaja para que se inicie partida y se cree una solución aleatoria
      messages.textContent = "Primero debes iniciar una partida ⚠️";
      return;
    }
    // Obtiene las celdas
    const cells = document.querySelectorAll("#grid input");
    // Rellena el tablero
    gameState.solution.forEach((row, r) => {
      row.forEach((num, c) => {
        const cell = cells[r * 9 + c];
        cell.value = num;
        cell.disabled = true;
        cell.classList.remove("error");  // que hace?
      });
    });
    // Limpia los errores
    cells.forEach(cell => cell.classList.remove("error"));
    // Mensaje
    messages.textContent = "Solución aleatoria 🧠";
    // Actualiza la clase de los números del tablero según su recuento para cada números
    updateNumberStyles();
  });
  // Oculta el botón
  solvertBtn.style.display = "none"; // Botón oculto al jugador. Uso únicamente para revisión //

  // --- BOTÓN VALIDAR --- //
  // Validar los valores introducidos en el tablero del sudoku
  validateBtn.addEventListener("click", () => {
    // Obtiene el estado actual del tablero y las referencias a las celdas
    const { board, cells } = getBoardFromDOM();
    // Revisa que el tablero no tenga celdas vacias
    const complete = isBoardComplete(board);
    // Si el tablero no está completo se muestra un mensaje
    if (!complete) {
      messages.textContent = "Sudoku incompleto 🤔";
      return;
    }
    // Muestra errores solo si la casilla está activada
    const showErrors = toggleValidation.checked;
    // Si el tablero está completo se ejecuta la lógica de validación
    const isValid = validateBoard(board, cells, showErrors);
    // Si el checkbox no está activado, muestra un mensaje según el resultado
    if (isValid) {
      // Detiene el temporizador
      gameState.stopwatch.stop();
      // Guarda el tiempo obtenido
      const timeMs = gameState.stopwatch.getTime();
      messages.textContent = `Sudoku válido 😊 Tiempo: ${gameState.stopwatch.formatMinutesSeconds()}`;
      if (gameState.currentPlayer) {
        // Añade usuario y tiempo al historico de partidas
        addScore(gameState.currentPlayer, timeMs);
        renderLeaderboard('ranking');
      }
      // Borrar estado de la partida
      clearGame();
      // Cambiar estado a partida finalizada
      endGame();
      startBtn.disabled = false;
    } else {
      messages.textContent = "Sudoku inválido 😡";
    }
  });

  // --- CHECKBOX PARA MOSTRAR NÚMEROS RESTANTES --- //
  // Escucha si se activa la casilla de números restantes
  toggleCompleted.addEventListener("change", () => {
    // Revisar si el checkbox está activado
    if (toggleCompleted.checked) {
      // Mostrar la fila
      numbersRow.style.display = "flex";
      // Limpia el contenido de los números
      numbersRow.innerHTML = "";
      // Muestra la fila con números del 1 al 9
      for (let i = 1; i <= 9; i++) {
        const numCell = document.createElement("span");
        numCell.textContent = i;
        // Añade la clase para poder darle estilos
        numCell.classList.add("numberCellOn");
        numbersRow.appendChild(numCell);
      }
      // Actualiza la clase de los números del tablero según su recuento para cada números 
      updateNumberStyles();
    } else {
      // Oculta la fila con números del 1 al 9
      numbersRow.style.display = "none";
    }
    // Guardar estado checkbox
    saveCurrentGame();
  });

  // --- CHECKBOX PARA VALIDAR EN TIEMPO REAL --- //
  // Escucha si se activa la validación en tiempo real
  toggleValidation.addEventListener("change", () => {
    // Eliminar todas las marcas de error del tablero
    const cells = document.querySelectorAll("#grid input");
    // Revisar si el checkbox está activado
    if (toggleValidation.checked) {
      const { board, cells } = getBoardFromDOM();
      // Ejecuta validación inmediatamente
      validateBoard(board, cells, true);
      // Limpiar mensaje
      messages.textContent = "";
    } else {
      // Recorrer todas las celdas y elimina la clase 'error'
      cells.forEach(cell => cell.classList.remove("error"));
    }
    // Guardar estado checkbox
    saveCurrentGame();
  });

  // --- VALIDACIÓN EN TIEMPO REAL --- //
  // Escucha un evento personalizado que se lanza al escribir en una celda
  document.addEventListener("cellInput", () => {
    // Revisar si el checkbox está activado
    if (toggleValidation.checked) {
      const { board, cells } = getBoardFromDOM();
      // Si el checkbox está activado, valida en tiempo real que el tablero no tenga duplicados
      validateBoard(board, cells, true);
    }
    // Actualiza la clase de los números del tablero según su recuento para cada números 
    updateNumberStyles();
    // Guardar estado de la partida
    saveCurrentGame();
  });

  // --- BOTÓN PARA LIMPIAR EL TABLERO --- //
  delBtn.addEventListener("click", () => {
    // Detenemos el temporizador si la partida anterior no se finalizó
    gameState.stopwatch.stop();
    // Reseteamos el temporizador
    gameState.stopwatch.reset();
    // Obtine los valores del grid
    const cells = document.querySelectorAll("#grid input");
    cells.forEach(cell => {
      // Hace que todas las celdas sean editables
      cell.disabled = false;
      // Limpia los valores de todas las celdas
      cell.value = "";
      // Elimina la clase de 'error' de todas las celdas
      cell.classList.remove("error");
    });
    // Limpiar mensaje
    messages.textContent = "";
    // Borrar estado partida
    clearGame();
    // Actualiza la clase de los números del tablero según su recuento para cada números 
    updateNumberStyles();
    // Cambiar estado a partida finalizada
    endGame();
    startBtn.disabled = false;
  });
});

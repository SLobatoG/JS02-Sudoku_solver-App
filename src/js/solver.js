// solver.js → Genera una solución de sudoku completa y válida

import { getValidNumbers } from './validate.js';

// Mezcla aleatoriamente el array, para que cada solución sea distinta
function shuffle(array) {
  return array.sort(() => Math.random() - 0.5);
}

// Backtracking para rellenar todo el tablero
function solve(board) {
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (board[row][col] === 0) {
        const numbers = shuffle(getValidNumbers(board, row, col));
        for (let num of numbers) {
          board[row][col] = num;
          if (solve(board)) return true;
          board[row][col] = 0;
        }
        return false;
      }
    }
  }
  return true;
}

// Función principal
export function generateSolvedBoard() {
  const board = Array.from({ length: 9 }, () => Array(9).fill(0));
  solve(board);
  return board;
}

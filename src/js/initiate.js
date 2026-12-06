// initiate.js → Decide qué celdas mostrar a partir de una solución (uso al inciar la partida)

export function createPuzzleFromSolution(solution, emptyCells = 32) {
  // Clonar la solución
  const puzzle = solution.map(row => [...row]);
  let removed = 0;
  // Oculta celdas hasta llegar al númer introducido en la función
  while (removed < emptyCells) {
    const row = Math.floor(Math.random() * 9);
    const col = Math.floor(Math.random() * 9);
    if (puzzle[row][col] === 0) continue;
    puzzle[row][col] = 0;
    removed++;
  }
  return puzzle;
}

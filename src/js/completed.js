// completed.js → Cuenta cuántas veces aparece cada número del 1 al 9 en el tablero.

export function countNumbers(cells) {
  const counts = Array(10).fill(0);
  // Recorremos todas las celdas
  cells.forEach(cell => {
    const val = parseInt(cell.value);
    if (val >= 1 && val <= 9) counts[val]++;
  });
  return counts;
}

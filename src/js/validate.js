// validate.js → Contiene la lógica del juego y funciones de validación reutilizables

// Función para obtener todos los números usados en la fila, columna y bloque de una celda
export function getUsedNumbers(board, row, col) {
  // Creamos un conjunto para almacenar los números ya usados (sin duplicados)
  const used = new Set();
  // --- Revisar la fila ---
  // Recorremos todas las columnas de la fila indicada
  for (let c = 0; c < 9; c++) {
    // Si la celda tiene un valor distinto de 0 (no vacía), lo añadimos al conjunto
    if (board[row][c] !== 0) used.add(board[row][c]);
  }
  // --- Revisar la columna ---
  // Recorremos todas las filas de la columna indicada
  for (let r = 0; r < 9; r++) {
    // Si la celda tiene un valor distinto de 0, lo añadimos al conjunto
    if (board[r][col] !== 0) used.add(board[r][col]);
  }
  // --- Revisar el bloque 3x3 ---
  // Calculamos la fila y columna inicial del bloque 3x3 al que pertenece la celda
  const startRow = Math.floor(row / 3) * 3;
  const startCol = Math.floor(col / 3) * 3;
  // Recorremos las 3 filas y 3 columnas del bloque
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const val = board[startRow + r][startCol + c];
      // Si la celda del bloque no está vacía, añadimos el número al conjunto
      if (val !== 0) used.add(val);
    }
  }
  // Devolvemos el conjunto con todos los números ya usados en fila, columna y bloque
  return used;
}

// Función para devolver los números válidos (del 1 al 9) que se pueden colocar en la celda
export function getValidNumbers(board, row, col) {
  // Obtenemos los números que ya están usados en la fila, columna y bloque
  const used = getUsedNumbers(board, row, col);
  // Devolvemos un array con los números del 1 al 9 que no están en el conjunto 'used'
  return [1,2,3,4,5,6,7,8,9].filter(n => !used.has(n));
}

// Función para validar los valores introducidos en el grid del sudoku
export function getBoardFromDOM() {
  // Obtener el contenedor del grid y todos los inputs de las celdas
  const cells = document.querySelectorAll("#grid input");
  // Crear una matriz 9x9 vacía para representar el tablero en memoria
  const board = [];
  // Obtiene el valor de la celda en la posición lineal correspondiente en el DOM
  for (let row = 0; row < 9; row++) {
    board[row] = [];
    for (let col = 0; col < 9; col++) {
      // Calcular la posición lineal del input: row * 9 + col
      const value = cells[row * 9 + col].value;
      // Si el input tiene un valor valido, se convierte a entero; si está vacío, se asigna 0
      board[row][col] = value ? parseInt(value) : 0;
    }
  }
  return { board, cells };
}

// Función para compruebar si el tablero está completo (sin celdas vacías)
export function isBoardComplete(board) {
  return board.every(row => row.every(cell => cell !== 0));
}

// Función para validar el tablero mostrando errores cuando showErrors = true
export function validateBoard(board, cells, showErrors = true) {
  if (showErrors) {
    // Limpiar los errores previos
    cells.forEach(cell => cell.classList.remove("error"));
  }
  // -- Función para marcar errores -- //
  // Obtiene el array de índices y le añade la clase 'error'
  const markErrors = (indexes) => {
    if (!showErrors) return;
    indexes.forEach(i => cells[i].classList.add("error"));
  };
  // -- Detectar duplicados y devolver índices -- //
  // Obtiene el array de números y devuelve un array de duplicados
  const findDuplicates = (arr) => {
    // Objeto de elementos ya vistos
    const seen = {};
    // Array de índices de elementos duplicados
    const duplicates = [];
    arr.forEach((num, i) => {
      // Ignorar celdas vacias
      if (num === 0) return;
      // Si el número ya existe ->  ya lo hemos visto
      if (seen[num] !== undefined) {
        // Número visto -> guardamos el índice y número 
        duplicates.push(i, seen[num]);
      } else {
        // Número no visto -> guardamos el número como visto
        seen[num] = i;
      }
    });
    // Devuelve los índices de elementos duplicados
    return duplicates;
  };
  // -- Validar filas -- //
  let isValid = true;
  // Recorre cada fila de la matriz y comprueba si hay números repetidos
  for (let row = 0; row < 9; row++) {
    const duplicates = findDuplicates(board[row]);
    if (duplicates.length > 0) {
      isValid = false;
      // Convertir índices de fila a índices reales del grid
      const indexes = duplicates.map(i => row * 9 + i);
      // Marcar errores en el grid
      markErrors(indexes);
    }
  }
  // -- Validar columnas -- //
  // Recorre cada columna de la matriz y comprobar si hay números repetidos
  for (let col = 0; col < 9; col++) {
    const column = [];
    for (let row = 0; row < 9; row++) {
      column.push(board[row][col]);
    }
    const duplicates = findDuplicates(column);
    if (duplicates.length > 0) {
      isValid = false;
      // Convertir índices de columnas a índices reales del grid
      const indexes = duplicates.map(i => i * 9 + col);
      markErrors(indexes);
    }
  }
  // -- Validación de bloques 3 x 3 -- //
  // 'br' representa fila superior de cada bloque (bloque de filas (0, 1, 2))
  // 'bc' representa columna izquierda de cada bloque (bloque de columnas (0, 1, 2))
  // Recorre las filas y columnas para llenar la matriz 'block' con los valores del bloque
  for (let br = 0; br < 3; br++) {
    for (let bc = 0; bc < 3; bc++) {
      const block = [];
      const indexes = [];
      // Recorre las 3 filas y 3 columnas dentro del bloque
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          // 'br*3 + r' y 'bc*3 + c' convierten la posición de bloque + posición interna en la fila y columna absoluta del tablero
          const row = br * 3 + r;
          const col = bc * 3 + c;
          block.push(board[row][col]);
          // Guardar índice lineal para mostrar errores después
          indexes.push(row * 9 + col);
        }
      }
      const duplicates = findDuplicates(block);
      // Si hay duplicados el tablero es inválido
      if (duplicates.length > 0) {
        isValid = false;
        // Convertir índices internos del bloque a índices reales
        const realIndexes = duplicates.map(i => indexes[i]);
        markErrors(realIndexes);
      }
    }
  }
  // Resultado de la validación
  return isValid;
}

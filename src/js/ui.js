// ui.js → Donde se crea y trabaja el DOM

import { countNumbers } from './completed.js';

// Función para actualizar estilos de los números restantes
export function updateNumberStyles() {
  if (!numbersRow || numbersRow.children.length === 0) return;
  const cells = document.querySelectorAll("#grid input");
  const counts = countNumbers(cells);
  const numberCells = numbersRow.children;
  for (let i = 0; i < numberCells.length; i++) {
    const el = numberCells[i];
    const num = i + 1;
    if (counts[num] >= 9) {
      // Reemplaza numberCellOff por numberCellOn
      el.classList.remove("numberCellOn");
      el.classList.add("numberCellOff");
    } else {
      // Vuelve a poner numberCell si estaba completado antes
      el.classList.remove("numberCellOff");
      el.classList.add("numberCellOn");
    }
  }
}

// Función para crear el tablero de 9 x 9 a dónde introducir los valores del sudoku
export function createGrid() {
  // Obtiene el elemento del DOM donde se colocará el grid
  const grid = document.getElementById("grid");
  // Limpia cualquier contenido previo dentro del grid
  grid.innerHTML = "";
  // Recorre las filas y columnas de 0 a 8
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      // Crea un elemento <input> para cada celda del Sudoku
      const input = document.createElement("input");
      // Asigna un id único a cada input (útil para accesibilidad y referencias)
      input.id = `celda ${row}-${col}`;
      // Asigna un nombre único a cada input, requerido por HTML forms
      input.name = `nombre ${row}-${col}`;
      // Establece que el input será de tipo texto
      input.type = "text";
      // Limita la longitud máxima de entrada a 1 carácter
      input.maxLength = 1;
      // Almacena la posición de fila y columna como atributos de datos personalizados
      input.dataset.row = row;
      input.dataset.col = col;
      // Agrega un listener para validar la entrada en tiempo real
      input.addEventListener("input", (e) => {
        // Obtiene el valor introducido en la celda
        let value = e.target.value;
        // Limita el valor introducido a carácteres del 1 al 9 o vacío
        if (!/^[1-9]?$/.test(value)) {
          // Impide introducir valores no validos
          e.target.value = "";
        }
        // Dispara un evento personalizado 'cellInput' para validar en tiempo real
        document.dispatchEvent(new Event("cellInput"));
      });
      // Agrega el input al contenedor del grid en el DOM
      grid.appendChild(input);
    }
  }
}

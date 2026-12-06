// utils.js → Contiene las utilidades reutilizables en otros módulos

// Función de temporizador para controlar los tiempos
export function timer() {
  let startTime = 0;
  let elapsed = 0;
  let interval = null;

  const stopwatch = {
    // Recuperar tiempo de la partida si hay algún registro de partida
    setTime(ms) {
      elapsed = ms;
    },
    // Método para iniciar el temporizador con actualización cada segundo
    start() {
      if (interval) return;
      startTime = Date.now() - elapsed;
      interval = setInterval(() => {
        elapsed = Date.now() - startTime;
        stopwatch.update(stopwatch.formatDisplay());
        // Guardar automáticamente cada segundo
        if (typeof stopwatch.onTick === "function") {
          stopwatch.onTick(elapsed);
        }
      }, 1000);
    },
    // Método para detener el temporizador
    stop() {
      clearInterval(interval);
      interval = null;
    },
    // Método para reiniciar el temporizador
    reset() {
      clearInterval(interval);
      interval = null;
      startTime = 0;
      elapsed = 0;
      stopwatch.update("00:00");
    },
    // Método para actualizar el DOM con el tiempo actual
    update(txt) {
      const timerElem = document.getElementById("time");
      if (timerElem) timerElem.textContent = txt;
    },
    // Método para rellenar con 0 cuando el número < 10
    pad(n) {
      return n < 10 ? "0" + n : n;
    },
    // --- Formato 00:00 (display principal) --- //
    formatDisplay() {
      const totalSec = Math.floor(elapsed / 1000);
      const min = Math.floor(totalSec / 60);
      const sec = totalSec % 60;
      return `${this.pad(min)}:${this.pad(sec)}`;
    },
    // --- Formato 00' 0'' (histórico de partidas) --- //
    formatMinutesSeconds() {
      const totalSec = Math.floor(elapsed / 1000);
      const min = Math.floor(totalSec / 60);
      const sec = totalSec % 60;
      return `${this.pad(min)}' ${this.pad(sec)}''`;
    },
    getTime() {
      return elapsed;
    }
  };
  return stopwatch;
}

// Función para crea un temporizador con callback opcional en cada tick
export function createStopwatch(onTickCallback) {
  const sw = timer();
  sw.onTick = onTickCallback;
  return sw;
}

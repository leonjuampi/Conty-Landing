export const ANIO_NAVIDAD = 2026;
export const PRIMER_DIA = 1;
export const ULTIMO_DIA = 25;

export function fechaDeDia(dia: number): Date {
  const d = new Date(ANIO_NAVIDAD, 11, dia);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function diaDisponible(
  dia: number,
  ahora: Date = new Date(),
  forzarTodo = false
): boolean {
  if (forzarTodo) return true;
  return ahora.getTime() >= fechaDeDia(dia).getTime();
}

export function diaDeHoy(ahora: Date = new Date()): number | null {
  const anio = ahora.getFullYear();
  const mes = ahora.getMonth();
  const dia = ahora.getDate();
  if (anio !== ANIO_NAVIDAD || mes !== 11) return null;
  if (dia < PRIMER_DIA || dia > ULTIMO_DIA) return null;
  return dia;
}

const STORAGE_KEY = "adviento-abiertos-v1";

export function cargarAbiertos(): Set<number> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw) as number[];
    return new Set(arr);
  } catch {
    return new Set();
  }
}

export function guardarAbierto(dia: number): Set<number> {
  const set = cargarAbiertos();
  set.add(dia);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(set)));
  } catch {
    // ignore
  }
  return set;
}

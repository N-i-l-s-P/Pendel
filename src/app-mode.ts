/** Simulationsgeschwindigkeit (Phase 1); Studie-Modus folgt in Phase 2. */

export type TimeScale = 2 | 1 | 0.5 | 0.25;

export const TIME_SCALE_OPTIONS: TimeScale[] = [0.25, 0.5, 1, 2];

export const TIME_SCALE_STORAGE_KEY = "pendel-time-scale";

export function parseTimeScale(value: string | null): TimeScale {
  if (value === "2" || value === "0.5" || value === "0.25") return Number(value) as TimeScale;
  return 1;
}

export function timeScaleLabel(scale: TimeScale): string {
  if (scale === 0.25) return "0,25×";
  if (scale === 0.5) return "0,5×";
  if (scale === 2) return "2×";
  return "1×";
}

export function wallToSimDt(dtWallSec: number, scale: TimeScale): number {
  return dtWallSec * scale;
}

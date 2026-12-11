/** Simulationsgeschwindigkeit (Phase 1); Studie-Modus folgt in Phase 2. */
export const TIME_SCALE_OPTIONS = [0.25, 0.5, 1, 2];
export const TIME_SCALE_STORAGE_KEY = "pendel-time-scale";
export function parseTimeScale(value) {
    if (value === "2" || value === "0.5" || value === "0.25")
        return Number(value);
    return 1;
}
export function timeScaleLabel(scale) {
    if (scale === 0.25)
        return "0,25×";
    if (scale === 0.5)
        return "0,5×";
    if (scale === 2)
        return "2×";
    return "1×";
}
export function wallToSimDt(dtWallSec, scale) {
    return dtWallSec * scale;
}

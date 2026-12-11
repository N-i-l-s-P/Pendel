export const BANK_BUNDLE_IDS = ["original", "techno", "ambient", "glitch"];
export function isBankBundleId(id) {
    return (id === "original" || id === "techno" || id === "ambient" || id === "glitch");
}
export const AUDIO_BUNDLE_LABELS = {
    original: "Original",
    techno: "Techno",
    ambient: "Ambient Pads",
    glitch: "Glitch",
    generative: "Generative",
    continuous: "Continuous Drone",
    extended: "Extended Physics",
    granular: "Noise Bursts",
    polyphonic: "Euclidean",
};
export const AUDIO_BUNDLE_DESCRIPTIONS = {
    original: "Gemischte Stimmen (Pluck, FM, Marimba …), Click und Flugkugel-Drums an Events.",
    techno: "Säge-/Square-Melodien mit Kick, Snare und Hi-Hat an Events.",
    ambient: "Lange FM-Pads mit Reverb und weichen Drums — nur bei Events, kein Dauer-Drone.",
    glitch: "Pluck durch BitCrusher, Noise-Click und leicht verzerrte Kugel-Drums.",
    generative: "Markov-Melodien, Timing-Jitter und gelegentliche Extra-Kicks nach Tempo.",
    continuous: "Durchlaufende FM-Drones und Sub, Frequenz folgt Winkel und Energie.",
    extended: "Basis-Events plus Peaks, Energie-Sprünge, Nahe-Kollision und Quadrant-Akkorde.",
    granular: "Kurze Bandpass-Noise-Impulse je Kanal — kein Sample-Granular.",
    polyphonic: "Euklidische Muster filtern Melodie- und Drum-Events (Polymeter).",
};
export const AUDIO_BUNDLE_ORDER = [
    "original",
    "techno",
    "ambient",
    "glitch",
    "generative",
    "continuous",
    "extended",
    "granular",
    "polyphonic",
];
export const AUDIO_BUNDLE_STORAGE_KEY = "pendel-audio-bundle";
export function parseAudioBundleId(value, legacySoundBank) {
    if (value === "classic") {
        if (isBankBundleId(legacySoundBank ?? ""))
            return legacySoundBank;
        return "original";
    }
    if (value && AUDIO_BUNDLE_ORDER.includes(value)) {
        return value;
    }
    if (!value && isBankBundleId(legacySoundBank ?? "")) {
        return legacySoundBank;
    }
    return "original";
}

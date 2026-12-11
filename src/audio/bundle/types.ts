import type { AudioMixer } from "../mixer.js";
import type { ExtendedDynamicsEvents } from "../physics-events.js";
import type { SimulationSnapshot } from "../simulation-snapshot.js";
import type { BallCollisionEvents, MixerChannelId, SoundBankId } from "../types.js";

/** Frühere Classic-Soundbanks sind eigene Bundles; „classic“ bleibt Alias für Migration. */
export type AudioBundleId =
  | "original"
  | "techno"
  | "ambient"
  | "glitch"
  | "generative"
  | "continuous"
  | "extended"
  | "granular"
  | "polyphonic";

export type SoundFlash = { bob1: boolean; bob2: boolean };

export type UiPresetTarget = {
  setMixerLevel(channel: MixerChannelId, level: number): void;
  setReverbWet(level: number): void;
};

export interface AudioBundle {
  readonly id: AudioBundleId;
  readonly label: string;
  readonly description: string;

  applyUiPresets?(target: UiPresetTarget): void;

  onDynamics(
    now: number,
    events: ExtendedDynamicsEvents,
    snap: SimulationSnapshot,
  ): SoundFlash;

  onBallCollisions(
    now: number,
    events: BallCollisionEvents,
    snap: SimulationSnapshot,
  ): void;

  onFrame?(now: number, snap: SimulationSnapshot): void;

  reset(): void;
  dispose(): void;
}

export type BundleFactoryOptions = {
  soundBankId?: SoundBankId;
};

export const BANK_BUNDLE_IDS: SoundBankId[] = ["original", "techno", "ambient", "glitch"];

export function isBankBundleId(id: string): id is SoundBankId {
  return (
    id === "original" || id === "techno" || id === "ambient" || id === "glitch"
  );
}

export const AUDIO_BUNDLE_LABELS: Record<AudioBundleId, string> = {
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

export const AUDIO_BUNDLE_DESCRIPTIONS: Record<AudioBundleId, string> = {
  original:
    "Gemischte Stimmen (Pluck, FM, Marimba …), Click und Flugkugel-Drums an Events.",
  techno: "Säge-/Square-Melodien mit Kick, Snare und Hi-Hat an Events.",
  ambient: "Lange FM-Pads mit Reverb und weichen Drums — nur bei Events, kein Dauer-Drone.",
  glitch: "Pluck durch BitCrusher, Noise-Click und leicht verzerrte Kugel-Drums.",
  generative: "Markov-Melodien, Timing-Jitter und gelegentliche Extra-Kicks nach Tempo.",
  continuous: "Durchlaufende FM-Drones und Sub, Frequenz folgt Winkel und Energie.",
  extended: "Basis-Events plus Peaks, Energie-Sprünge, Nahe-Kollision und Quadrant-Akkorde.",
  granular: "Kurze Bandpass-Noise-Impulse je Kanal — kein Sample-Granular.",
  polyphonic: "Euklidische Muster filtern Melodie- und Drum-Events (Polymeter).",
};

export const AUDIO_BUNDLE_ORDER: AudioBundleId[] = [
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

export function parseAudioBundleId(
  value: string | null,
  legacySoundBank?: string | null,
): AudioBundleId {
  if (value === "classic") {
    if (isBankBundleId(legacySoundBank ?? "")) return legacySoundBank as SoundBankId;
    return "original";
  }
  if (value && (AUDIO_BUNDLE_ORDER as string[]).includes(value)) {
    return value as AudioBundleId;
  }
  if (!value && isBankBundleId(legacySoundBank ?? "")) {
    return legacySoundBank as SoundBankId;
  }
  return "original";
}

export type BundleContext = {
  mixer: AudioMixer;
  options: BundleFactoryOptions;
};

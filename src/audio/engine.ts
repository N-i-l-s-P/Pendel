import { createAudioBundle } from "./bundle/factory.js";
import {
  type AudioBundle,
  type AudioBundleId,
  type UiPresetTarget,
  parseAudioBundleId,
} from "./bundle/types.js";
import { DynamicsEventTracker, type ExtendedDynamicsEvents } from "./physics-events.js";
import type { SimulationSnapshot } from "./simulation-snapshot.js";
import { AudioMixer } from "./mixer.js";
import type { BallCollisionEvents, MixerChannelId } from "./types.js";

export { parseAudioBundleId };
export type { AudioBundleId, ExtendedDynamicsEvents, SimulationSnapshot };
export {
  AUDIO_BUNDLE_DESCRIPTIONS,
  AUDIO_BUNDLE_LABELS,
  AUDIO_BUNDLE_ORDER,
  AUDIO_BUNDLE_STORAGE_KEY,
} from "./bundle/types.js";

export class AudioEngine {
  private readonly mixer = new AudioMixer();
  private bundle: AudioBundle;
  private readonly dynamicsTracker = new DynamicsEventTracker();
  private readonly uiTarget: UiPresetTarget;

  constructor(bundleId: AudioBundleId = "original", uiTarget?: UiPresetTarget) {
    this.uiTarget = uiTarget ?? {
      setMixerLevel: (channel, level) => this.setMixerLevel(channel, level),
      setReverbWet: (level) => this.setReverbWet(level),
    };
    this.bundle = createAudioBundle(bundleId, this.mixer);
    this.applyBundlePresets();
  }

  getBundleId(): AudioBundleId {
    return this.bundle.id;
  }

  setBundle(id: AudioBundleId): void {
    if (id === this.bundle.id) return;

    this.bundle.dispose();
    this.bundle = createAudioBundle(id, this.mixer);
    this.dynamicsTracker.reset();
    this.applyBundlePresets();
    this.resetTriggers();
  }

  setMixerLevel(channel: MixerChannelId, level: number): void {
    this.mixer.setLevel(channel, level);
  }

  setReverbWet(level: number): void {
    this.mixer.setReverbWet(level);
  }

  setDelayWet(channel: MixerChannelId, level: number): void {
    this.mixer.setDelayWet(channel, level);
  }

  resetTriggers(): void {
    this.dynamicsTracker.reset();
    this.bundle.reset();
  }

  detectDynamics(
    now: number,
    prevState: { omega1: number; omega2: number; theta2: number },
    stepState: { omega1: number; omega2: number; theta2: number },
    prevGeom: { x1: number; y1: number; x2: number; y2: number },
    nextGeom: { x1: number; y1: number; x2: number; y2: number },
    kineticEnergy: number,
  ): ExtendedDynamicsEvents {
    return this.dynamicsTracker.detect(
      now,
      prevState,
      stepState,
      prevGeom,
      nextGeom,
      kineticEnergy,
    );
  }

  onDynamics(
    now: number,
    events: ExtendedDynamicsEvents,
    snap: SimulationSnapshot,
  ): { bob1: boolean; bob2: boolean } {
    return this.bundle.onDynamics(now, events, snap);
  }

  onBallCollisions(now: number, events: BallCollisionEvents, snap: SimulationSnapshot): void {
    this.bundle.onBallCollisions(now, events, snap);
  }

  onFrame(now: number, snap: SimulationSnapshot): void {
    this.bundle.onFrame?.(now, snap);
  }

  private applyBundlePresets(): void {
    this.bundle.applyUiPresets?.(this.uiTarget);
  }
}

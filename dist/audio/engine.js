import { createAudioBundle } from "./bundle/factory.js";
import { parseAudioBundleId, } from "./bundle/types.js";
import { DynamicsEventTracker } from "./physics-events.js";
import { AudioMixer } from "./mixer.js";
export { parseAudioBundleId };
export { AUDIO_BUNDLE_DESCRIPTIONS, AUDIO_BUNDLE_LABELS, AUDIO_BUNDLE_ORDER, AUDIO_BUNDLE_STORAGE_KEY, } from "./bundle/types.js";
export class AudioEngine {
    constructor(bundleId = "original", uiTarget) {
        this.mixer = new AudioMixer();
        this.dynamicsTracker = new DynamicsEventTracker();
        this.uiTarget = uiTarget ?? {
            setMixerLevel: (channel, level) => this.setMixerLevel(channel, level),
            setReverbWet: (level) => this.setReverbWet(level),
        };
        this.bundle = createAudioBundle(bundleId, this.mixer);
        this.applyBundlePresets();
    }
    getBundleId() {
        return this.bundle.id;
    }
    setBundle(id) {
        if (id === this.bundle.id)
            return;
        this.bundle.dispose();
        this.bundle = createAudioBundle(id, this.mixer);
        this.dynamicsTracker.reset();
        this.applyBundlePresets();
        this.resetTriggers();
    }
    setMixerLevel(channel, level) {
        this.mixer.setLevel(channel, level);
    }
    setReverbWet(level) {
        this.mixer.setReverbWet(level);
    }
    setDelayWet(channel, level) {
        this.mixer.setDelayWet(channel, level);
    }
    resetTriggers() {
        this.dynamicsTracker.reset();
        this.bundle.reset();
    }
    detectDynamics(now, prevState, stepState, prevGeom, nextGeom, kineticEnergy) {
        return this.dynamicsTracker.detect(now, prevState, stepState, prevGeom, nextGeom, kineticEnergy);
    }
    onDynamics(now, events, snap) {
        return this.bundle.onDynamics(now, events, snap);
    }
    onBallCollisions(now, events, snap) {
        this.bundle.onBallCollisions(now, events, snap);
    }
    onFrame(now, snap) {
        this.bundle.onFrame?.(now, snap);
    }
    applyBundlePresets() {
        this.bundle.applyUiPresets?.(this.uiTarget);
    }
}

import { GLITCH_SCALE } from "../scales.js";
import { makePluckVoice, ScaleMelodyPlayer } from "../scale-melody-player.js";
import { disposeToneNodes } from "../types.js";
/**
 * Glitch-Klang ohne Graph-Killer:
 * Hohe Chebyshev-Orders / extremes BitCrushing können NaNs erzeugen —
 * dann bleibt der gesamte AudioContext (inkl. Shared-Mixer) stumm.
 */
class GlitchPendulumVoice {
    constructor(outputs) {
        this.fxNodes = [];
        const blueCrush = new Tone.BitCrusher(6);
        const blueGain = new Tone.Gain(0.7);
        blueCrush.connect(blueGain);
        blueGain.connect(outputs.melodyBlue);
        this.fxNodes.push(blueCrush, blueGain);
        const pinkCrush = new Tone.BitCrusher(5);
        const pinkGain = new Tone.Gain(0.65);
        pinkCrush.connect(pinkGain);
        pinkGain.connect(outputs.melodyPink);
        this.fxNodes.push(pinkCrush, pinkGain);
        const blueNodes = [];
        const pinkNodes = [];
        this.blue = new ScaleMelodyPlayer(GLITCH_SCALE, [
            makePluckVoice(blueCrush, { attackNoise: 0.8, dampening: 5000, resonance: 0.85 }, 0.55, blueNodes),
            makePluckVoice(blueCrush, { attackNoise: 0.4, dampening: 7000, resonance: 0.8 }, 0.45, blueNodes),
        ], [0.04, 0.14], [0.28, 0.55]);
        for (const n of blueNodes)
            this.blue.registerNode(n);
        this.pink = new ScaleMelodyPlayer(GLITCH_SCALE, [
            makePluckVoice(pinkCrush, { attackNoise: 0.7, dampening: 4500, resonance: 0.82 }, 1, pinkNodes),
        ], [0.05, 0.16], [0.25, 0.5]);
        for (const n of pinkNodes)
            this.pink.registerNode(n);
        this.clickNoise = new Tone.NoiseSynth({
            noise: { type: "brown" },
            envelope: { attack: 0.001, decay: 0.012, sustain: 0, release: 0.008 },
            volume: -8,
        }).connect(outputs.click);
    }
    playMelodyBlue(now) {
        this.blue.play(now);
    }
    playMelodyPink(now) {
        this.pink.play(now);
    }
    playClick(now) {
        this.clickNoise.triggerAttackRelease(0.01, now, 0.35);
    }
    reset() {
        this.blue.reset();
        this.pink.reset();
    }
    dispose() {
        this.blue.dispose();
        this.pink.dispose();
        disposeToneNodes([this.clickNoise, ...this.fxNodes]);
    }
}
class GlitchBallVoice {
    constructor(outputs) {
        this.kickDistort = new Tone.Distortion(0.22);
        this.kickDistort.connect(outputs.kick);
        this.kick = new Tone.MembraneSynth({
            pitchDecay: 0.04,
            octaves: 4,
            oscillator: { type: "sine" },
            envelope: { attack: 0.001, decay: 0.2, sustain: 0, release: 0.1 },
            volume: -4,
        }).connect(this.kickDistort);
        this.snareDistort = new Tone.Distortion(0.18);
        this.snareDistort.connect(outputs.snare);
        this.snare = new Tone.NoiseSynth({
            noise: { type: "white" },
            envelope: { attack: 0.001, decay: 0.1, sustain: 0, release: 0.05 },
            volume: -6,
        }).connect(this.snareDistort);
        this.hiHat = new Tone.MetalSynth({
            frequency: 480,
            envelope: { attack: 0.001, decay: 0.03, release: 0.01 },
            harmonicity: 5.5,
            modulationIndex: 24,
            resonance: 4000,
            octaves: 1.2,
            volume: -10,
        }).connect(outputs.hiHat);
    }
    playKick(now) {
        this.kick.triggerAttackRelease("C1", 0.08, now, 0.7);
    }
    playSnare(now) {
        this.snare.triggerAttackRelease(0.06, now, 0.5);
    }
    playHiHat(now) {
        this.hiHat.triggerAttackRelease(520, 0.03, now, 0.45);
    }
    dispose() {
        disposeToneNodes([this.kick, this.kickDistort, this.snare, this.snareDistort, this.hiHat]);
    }
}
export function createGlitchSoundBank(outputs) {
    return {
        id: "glitch",
        label: "Glitch",
        pendulum: new GlitchPendulumVoice(outputs),
        ball: new GlitchBallVoice(outputs),
        dispose() {
            this.pendulum.dispose();
            this.ball.dispose();
        },
    };
}

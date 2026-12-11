import { GLITCH_SCALE } from "../scales.js";
import { makePluckVoice, ScaleMelodyPlayer } from "../scale-melody-player.js";
import type { BallVoice, MixerOutputs, PendulumVoice, SoundBank } from "../types.js";
import { disposeToneNodes } from "../types.js";

/**
 * Glitch-Klang ohne Graph-Killer:
 * Hohe Chebyshev-Orders / extremes BitCrushing können NaNs erzeugen —
 * dann bleibt der gesamte AudioContext (inkl. Shared-Mixer) stumm.
 */
class GlitchPendulumVoice implements PendulumVoice {
  private readonly blue: ScaleMelodyPlayer;
  private readonly pink: ScaleMelodyPlayer;
  private readonly clickNoise: any;
  private readonly fxNodes: Array<{ dispose(): void }> = [];

  constructor(outputs: MixerOutputs) {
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

    const blueNodes: any[] = [];
    const pinkNodes: any[] = [];

    this.blue = new ScaleMelodyPlayer(
      GLITCH_SCALE,
      [
        makePluckVoice(
          blueCrush,
          { attackNoise: 0.8, dampening: 5000, resonance: 0.85 },
          0.55,
          blueNodes,
        ),
        makePluckVoice(
          blueCrush,
          { attackNoise: 0.4, dampening: 7000, resonance: 0.8 },
          0.45,
          blueNodes,
        ),
      ],
      [0.04, 0.14],
      [0.28, 0.55],
    );
    for (const n of blueNodes) this.blue.registerNode(n);

    this.pink = new ScaleMelodyPlayer(
      GLITCH_SCALE,
      [
        makePluckVoice(
          pinkCrush,
          { attackNoise: 0.7, dampening: 4500, resonance: 0.82 },
          1,
          pinkNodes,
        ),
      ],
      [0.05, 0.16],
      [0.25, 0.5],
    );
    for (const n of pinkNodes) this.pink.registerNode(n);

    this.clickNoise = new Tone.NoiseSynth({
      noise: { type: "brown" },
      envelope: { attack: 0.001, decay: 0.012, sustain: 0, release: 0.008 },
      volume: -8,
    }).connect(outputs.click);
  }

  playMelodyBlue(now: number): void {
    this.blue.play(now);
  }

  playMelodyPink(now: number): void {
    this.pink.play(now);
  }

  playClick(now: number): void {
    this.clickNoise.triggerAttackRelease(0.01, now, 0.35);
  }

  reset(): void {
    this.blue.reset();
    this.pink.reset();
  }

  dispose(): void {
    this.blue.dispose();
    this.pink.dispose();
    disposeToneNodes([this.clickNoise, ...this.fxNodes]);
  }
}

class GlitchBallVoice implements BallVoice {
  private readonly kick: any;
  private readonly kickDistort: any;
  private readonly snare: any;
  private readonly snareDistort: any;
  private readonly hiHat: any;

  constructor(outputs: MixerOutputs) {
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

  playKick(now: number): void {
    this.kick.triggerAttackRelease("C1", 0.08, now, 0.7);
  }

  playSnare(now: number): void {
    this.snare.triggerAttackRelease(0.06, now, 0.5);
  }

  playHiHat(now: number): void {
    this.hiHat.triggerAttackRelease(520, 0.03, now, 0.45);
  }

  dispose(): void {
    disposeToneNodes([this.kick, this.kickDistort, this.snare, this.snareDistort, this.hiHat]);
  }
}

export function createGlitchSoundBank(outputs: MixerOutputs): SoundBank {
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

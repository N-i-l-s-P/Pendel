import type { AudioBundleId } from "./bundle/types.js";
import { AUDIO_BUNDLE_DESCRIPTIONS, AUDIO_BUNDLE_LABELS, AUDIO_BUNDLE_ORDER } from "./bundle/types.js";
import type { MixerChannelId } from "./types.js";

export function updateFaderVisual(input: HTMLInputElement, readout: Element | null, text: string): void {
  const min = Number(input.min);
  const max = Number(input.max);
  const value = Number(input.value);
  const span = max - min || 1;
  const pct = ((value - min) / span) * 100;
  input.style.setProperty("--fader-pct", `${pct}%`);
  if (readout) readout.textContent = text;
}

export function faderReadout(input: HTMLInputElement): Element | null {
  return input.closest(".fader")?.querySelector(".fader-readout") ?? null;
}

export class MixerController {
  constructor(
    private readonly setLevel: (channel: MixerChannelId, level: number) => void,
    root: HTMLElement,
  ) {
    root.querySelectorAll<HTMLInputElement>("[data-mixer]").forEach((input) => {
      const channel = input.dataset.mixer as MixerChannelId;

      const apply = (): void => {
        const percent = Number(input.value);
        updateFaderVisual(input, faderReadout(input), String(percent));
        this.setLevel(channel, percent / 100);
      };

      input.addEventListener("input", apply);
      apply();
    });
  }
}

export class EffectsController {
  constructor(
    private readonly setReverb: (level: number) => void,
    private readonly setDelay: (channel: MixerChannelId, level: number) => void,
    root: HTMLElement,
  ) {
    const reverbInput = root.querySelector<HTMLInputElement>('[data-effect="reverb"]');

    if (reverbInput) {
      const applyReverb = (): void => {
        const percent = Number(reverbInput.value);
        updateFaderVisual(reverbInput, faderReadout(reverbInput), String(percent));
        this.setReverb(percent / 100);
      };
      reverbInput.addEventListener("input", applyReverb);
      applyReverb();
    }

    root.querySelectorAll<HTMLInputElement>("[data-delay]").forEach((input) => {
      const channel = input.dataset.delay as MixerChannelId;

      const apply = (): void => {
        const percent = Number(input.value);
        updateFaderVisual(input, faderReadout(input), String(percent));
        this.setDelay(channel, percent / 100);
      };

      input.addEventListener("input", apply);
      apply();
    });
  }
}

function syncFaderInput(input: HTMLInputElement | null, percent: number): void {
  if (!input) return;
  input.value = String(percent);
  updateFaderVisual(input, faderReadout(input), String(percent));
}

export class BundleController {
  private readonly chipsRoot: HTMLElement;
  private readonly descriptionEl: HTMLElement | null;
  private readonly summaryLabel: HTMLElement | null;
  private readonly details: HTMLDetailsElement | null;
  private readonly onSelect: (id: AudioBundleId) => void;

  constructor(
    onSelect: (id: AudioBundleId) => void,
    chipsRoot: HTMLElement,
    descriptionEl: HTMLElement | null,
    initialId: AudioBundleId,
    summaryLabel: HTMLElement | null = null,
    details: HTMLDetailsElement | null = null,
  ) {
    this.onSelect = onSelect;
    this.chipsRoot = chipsRoot;
    this.descriptionEl = descriptionEl;
    this.summaryLabel = summaryLabel;
    this.details = details;

    BundleController.renderButtons(chipsRoot);
    this.applySelection(initialId, false);

    chipsRoot.addEventListener("click", (ev) => {
      const target = ev.target;
      if (!(target instanceof Element)) return;
      const button = target.closest<HTMLButtonElement>("[data-audio-bundle]");
      if (!button || !chipsRoot.contains(button)) return;

      const id = button.dataset.audioBundle as AudioBundleId | undefined;
      if (!id || !(id in AUDIO_BUNDLE_LABELS)) return;

      ev.preventDefault();
      ev.stopPropagation();
      this.applySelection(id, true);
    });
  }

  static renderButtons(container: HTMLElement): void {
    container.innerHTML = "";
    for (const id of AUDIO_BUNDLE_ORDER) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "bank-chip";
      button.dataset.audioBundle = id;
      button.setAttribute("role", "option");
      button.textContent = AUDIO_BUNDLE_LABELS[id];
      container.appendChild(button);
    }
  }

  private applySelection(id: AudioBundleId, notify: boolean): void {
    this.chipsRoot.querySelectorAll<HTMLButtonElement>("[data-audio-bundle]").forEach((b) => {
      const active = b.dataset.audioBundle === id;
      b.classList.toggle("active", active);
      b.setAttribute("aria-selected", active ? "true" : "false");
    });

    if (this.summaryLabel) {
      this.summaryLabel.textContent = AUDIO_BUNDLE_LABELS[id] ?? id;
    }
    if (this.descriptionEl) {
      this.descriptionEl.textContent = AUDIO_BUNDLE_DESCRIPTIONS[id] ?? "";
    }

    if (notify) {
      this.onSelect(id);
      if (this.details) {
        // Nach dem Click-Zyklus schließen (Safari/Details-Quirk).
                window.setTimeout(() => {
          if (!this.details) return;
          this.details.removeAttribute("open");
          this.details.open = false;
        }, 0);
      }
    }
  }
}

export function syncMixerFaderDom(root: HTMLElement, channel: MixerChannelId, level: number): void {
  syncFaderInput(root.querySelector<HTMLInputElement>(`[data-mixer="${channel}"]`), Math.round(level * 100));
}

export function syncReverbFaderDom(root: HTMLElement, level: number): void {
  syncFaderInput(root.querySelector<HTMLInputElement>('[data-effect="reverb"]'), Math.round(level * 100));
}

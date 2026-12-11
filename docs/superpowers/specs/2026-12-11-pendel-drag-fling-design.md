# Pendel Drag + Fling (Pose)

## Ziel

Kugeln per Pointer greifen, Winkel setzen, beim Loslassen Schwung (ω) aus der Wischgeschwindigkeit — inkl. bei Stop.

## Verhalten

- Stop/Pause: Hit-Test Bob1 / Bob2 (Priority Bob2 wenn beide).
- Play (laufend): nur Doppelklick (zweiter Pointer-Down ≤400 ms) fängt die nächste Kugel im Fangradius ~120 px; dann Drag bis Loslassen.
- Drag: θ aus `atan2(x,y)` zur Geometrie `x=l·sinθ`, `y=l·cosθ`; Längen fest.
- Bob1-Drag ändert nur θ₁ (θ₂ absolut → äußerer Arm behält Orientierung).
- Bob2-Drag ändert nur θ₂ um Bob1.
- Release: ω aus Δθ/Δt (Winkel-Unwrap), geclampt; andere ω unverändert bzw. 0 wenn kaum Bewegung.
- Stop/Pause/Idle: State + Redraw; laufend: während Grab keine Physik-Integration, keine Dynamics-Audio-Events.
- Neustart nach Stop: Pose/ω behalten (kein `INITIAL_STATE`-Reset); Ball/Audio-Trigger/simClock soft-reset ok.

## Nicht im Scope

Flugkugel-Drag, Multi-Touch, Force-UI, Audio-/Bundle-/Tempo-Änderungen.

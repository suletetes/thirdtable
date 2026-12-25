"""Generate a subtle original ambient bed for the Third Table demo.

Pure stdlib synthesis, deterministic, no external audio assets or licenses.
Run: python demo/make-bed.py
"""
import math
import struct
import wave
from pathlib import Path

DEMO = Path(__file__).resolve().parent
OUT = DEMO / "audio" / "bed.wav"
OUT.parent.mkdir(parents=True, exist_ok=True)
SR = 24000
DURATION = 118.0
CHORDS = [
    (110.0, 164.81, 220.0, 246.94, 329.63),
    (130.81, 196.0, 261.63, 329.63, 392.0),
    (98.0, 146.83, 196.0, 246.94, 293.66),
]
WEIGHTS = [0.30, 0.22, 0.20, 0.16, 0.12]

with wave.open(str(OUT), "wb") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    block = bytearray()
    for n in range(int(SR * DURATION)):
        t = n / SR
        section = min(int(t / 36.0), 2)
        chord = CHORDS[section]
        # Smooth 3s crossfade at chord changes.
        local = t - section * 36.0
        mix = 0.0
        if section > 0 and local < 3.0:
            mix = 0.5 - 0.5 * math.cos(math.pi * local / 3.0)
        fade_in = min(1.0, t / 2.5)
        fade_out = min(1.0, (DURATION - t) / 4.0)
        env = 0.020 * fade_in * fade_out * (0.78 + 0.22 * math.sin(2 * math.pi * 0.055 * t))
        v = 0.0
        for i, f in enumerate(chord):
            v += WEIGHTS[i] * math.sin(2 * math.pi * f * t + i * 0.7)
            if mix > 0 and section > 0:
                pf = CHORDS[section - 1][i]
                v += mix * WEIGHTS[i] * math.sin(2 * math.pi * pf * t + i * 0.7)
        sample = int(max(-1.0, min(1.0, v * env)) * 32767)
        block += struct.pack("<h", sample)
    w.writeframes(block)
print(f"bed written: {OUT} ({DURATION:.1f}s)")

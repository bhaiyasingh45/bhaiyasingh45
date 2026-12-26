"""Writes the background music of /next-shift: an original 53-second loop, made from sine waves (ADR 0031).

No recording, sample, model or other person's melody is used, so there is nothing to license or credit.
Every sound is added to a circular buffer, so the end runs into the beginning without a gap.
Run it with the Python environment from README.md:  python music.py [OUT.mp3]
"""
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

RATE, TEMPO, BARS = 22050, 72, 16
BEAT = 60 / TEMPO
SIZE = round(BARS * 4 * BEAT * RATE)
MARGIN = RATE // 4  # the loop goes on this long before and after, because MP3 shifts a file by a few hundredths
OUT = Path(__file__).resolve().parents[2] / "public/next-shift/music.mp3"
rng = np.random.default_rng(7)

# Bass note, then the chord (MIDI numbers): Dmaj9, Bm11, Gmaj9, Asus4 with its ninth.
CHORDS = [(38, [57, 61, 64, 66]), (35, [57, 62, 64, 66]), (43, [57, 59, 62, 66]), (33, [57, 59, 62, 64])]


def hertz(note): return 440 * 2 ** ((note - 69) / 12)


def add(buffer, start, sound, left, right):
    at = (round(start * RATE) + np.arange(len(sound))) % SIZE
    buffer[at, 0] += sound * left
    buffer[at, 1] += sound * right


def pad(note, seconds):
    """A slow, warm tone: a few soft harmonics, two of each, slightly apart."""
    t = np.arange(round((seconds + 2.4) * RATE)) / RATE
    shape = np.clip(t / 1.6, 0, 1) ** 2 * np.clip((seconds + 2.4 - t) / 2.4, 0, 1) ** 2
    tone = lambda cents, turn: sum(np.sin(2 * np.pi * hertz(note) * k * 2 ** (cents / 1200) * t + turn * k) / k ** 2.3 for k in range(1, 6))
    return shape * tone(-4, 0.3), shape * tone(4, 1.7)


def bell(note, strength):
    """A soft electric-piano note."""
    t = np.arange(round(3.2 * RATE)) / RATE
    f = hertz(note)
    body = np.sin(2 * np.pi * f * t + 0.9 * strength * np.exp(-t * 5) * np.sin(2 * np.pi * f * 2 * t))
    return strength * np.clip(t / 0.012, 0, 1) * np.exp(-t * 1.7) * np.clip((3.2 - t) / 0.4, 0, 1) * body


mix = np.zeros((SIZE, 2))
for bar in range(BARS):
    bass, chord = CHORDS[bar % 4]
    start = bar * 4 * BEAT
    for i, note in enumerate(chord):
        left, right = pad(note, 4 * BEAT)
        add(mix, start, left, 0.075, 0.03)
        add(mix, start, right, 0.03, 0.075)
    add(mix, start, pad(bass, 4 * BEAT)[0], 0.13, 0.13)
    # A sparse figure that climbs through the chord; the second half of the loop answers an octave higher.
    steps = [(0, 0), (1.5, 2), (2.5, 3), (3, 1)] if bar % 2 == 0 else [(0.5, 3), (2, 2)]
    for beat, voice in steps:
        side = rng.uniform(0.35, 0.65)
        note = chord[voice] + (12 if bar >= 8 and beat >= 2 else 0)
        add(mix, start + beat * BEAT, bell(note, rng.uniform(0.6, 0.85)), 0.2 * (1 - side), 0.2 * side)

# A soft room, again in a circle. Frequencies that carry speech are lowered a little, and the top is rounded off.
n = np.arange(round(2.6 * RATE)) / RATE
room = np.zeros((SIZE, 2))
room[: len(n)] = rng.standard_normal((len(n), 2)) * np.exp(-n * 2.6)[:, None]
room /= np.sqrt((room**2).sum(axis=0))
f = np.fft.rfftfreq(SIZE, 1 / RATE)[:, None]
tone = 1 / (1 + (f / 3200) ** 4) * (f**4 / (f**4 + 38**4)) * (1 - 0.35 * np.exp(-((np.log2(np.maximum(f, 1) / 1800)) ** 2)))
wet = np.fft.rfft(room, axis=0) / (1 + (f / 1800) ** 2)
mix = np.fft.irfft(np.fft.rfft(mix, axis=0) * tone * (1 + 0.45 * wet), SIZE, axis=0)
mix *= 10 ** (-20 / 20) / np.sqrt((mix**2).mean())
assert np.abs(mix).max() < 0.95, np.abs(mix).max()

target = Path(sys.argv[1]) if len(sys.argv) > 1 else OUT
whole = np.concatenate([mix[-MARGIN:], mix, mix[:MARGIN]])
sf.write(target, whole, RATE, format="MP3", subtype="MPEG_LAYER_III", bitrate_mode="CONSTANT", compression_level=0.6)
print(f"{target.name}: loop of {SIZE / RATE:.4f} s from {MARGIN / RATE} s, {target.stat().st_size // 1024} KB, peak {np.abs(mix).max():.2f}")

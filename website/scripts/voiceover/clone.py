"""Record the whole narration in the voice of a sample (ADR 0029). Use only your own voice, or one whose owner agreed.

Usage: python clone.py SAMPLE [--out FOLDER] [--only NAME,NAME]   Clips already recorded in this voice are kept.
SAMPLE: any audio or video file with 20 to 60 seconds of one person talking. It stays on this computer.
"""
import argparse, json, subprocess, tempfile, time
from pathlib import Path

import numpy as np
import soundfile as sf
from mlx_audio.tts.utils import load_model

from clips import CUES, VOICE, differences, digest, listener, save, script, trim

MODEL = "mlx-community/Qwen3-TTS-12Hz-1.7B-Base-bf16"


def reference(path, hear, folder):
    """The clearest start of the sample: whole phrases, 8 to 18 seconds, with the words said in them."""
    wav = folder / "sample.wav"
    subprocess.run(["afconvert", "-f", "WAVE", "-d", "LEI16@24000", "-c", "1", str(path), str(wav)], check=True)
    wave, rate = sf.read(wav, dtype="float32")
    level, clipped = float(np.sqrt(np.mean(wave**2))), float(np.mean(np.abs(wave) > 0.99))
    said = [w for phrase in hear(wave, rate) for w in phrase.words]
    # A reference that starts or stops mid-phrase teaches the copy to do the same, so cut at pauses.
    pauses = [0] + [i for i in range(1, len(said)) if said[i].start - said[i - 1].end > 0.3] + [len(said)]
    best = None
    for a in pauses:
        for b in pauses:
            if b <= a or not 8 <= said[b - 1].end - said[a].start <= 18: continue
            part = said[a:b]
            longest = max([y.start - x.end for x, y in zip(part, part[1:])] or [0])
            repeats = sum(x.word.strip(" ,.").lower() == y.word.strip(" ,.").lower() for x, y in zip(part, part[1:]))
            score = np.mean([w.probability for w in part]) - 0.1 * longest - 0.05 * repeats
            if best is None or score > best[0]: best = (score, max(0, part[0].start - 0.1), part[-1].end + 0.15, "".join(w.word for w in part).strip())
    if best is None: raise SystemExit("No 8 to 18 seconds of continuous speech found in the sample.")
    _, start, end, text = best
    cut = trim(wave[int(start * rate): int(end * rate)], rate)
    sf.write(folder / "reference.wav", cut / np.abs(cut).max() * 0.8, rate)
    print(f"sample {len(wave) / rate:.0f} s, level {level:.3f}, clipped {clipped:.2%}; using {end - start:.1f} s: {text}", flush=True)
    return str(folder / "reference.wav"), text


def main():
    ask = argparse.ArgumentParser()
    ask.add_argument("sample", type=Path); ask.add_argument("--out", type=Path); ask.add_argument("--only", default="")
    args = ask.parse_args()
    folder, cue_file = args.out or VOICE, (args.out / "cues.json") if args.out else CUES
    hear, model = listener(), load_model(MODEL)
    cues = json.loads(cue_file.read_text()) if cue_file.exists() else {}
    began = time.time()
    with tempfile.TemporaryDirectory() as temporary:
        audio, text = reference(args.sample, hear, Path(temporary))
        for name, lines in script():
            if args.only and name not in args.only.split(","): continue
            old = cues.get(name, {})
            if not args.only and old.get("speaker") == "owner" and old["hash"] == digest(lines): continue
            waves, notes = [], []
            for line in lines:
                tries = []
                for _ in range(4):
                    parts = [np.array(r.audio, dtype=np.float32) for r in model.generate(text=line, ref_audio=audio, ref_text=text, lang_code="english", temperature=0.7)]
                    wave = trim(np.concatenate(parts), model.sample_rate)
                    wrong = differences(line, " ".join(p.text for p in hear(wave, model.sample_rate)))
                    pace = len(line.split()) / (len(wave) / model.sample_rate)
                    odd = not 1.6 < pace < 4.4 # rushed, dragged, or with noise after the words
                    tries.append((len(wrong) + 3 * odd, len(tries), wave, wrong, round(pace, 1)))
                    if not wrong and not odd: break
                score, _, wave, wrong, pace = min(tries)[:5]
                waves.append(wave)
                if score: notes.append((wrong, f"{pace} words/s"))
            cues[name] = save(folder, name, lines, waves, model.sample_rate, "owner")
            cue_file.write_text(json.dumps(cues, indent=1) + "\n")
            print(f"{time.time() - began:4.0f}s {name} {cues[name]['length']} s", *(["CHECK", notes] if notes else []), flush=True)


main()

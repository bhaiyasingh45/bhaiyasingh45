"""Listen to every recording with a speech-to-text model and print each clip whose words differ from the script."""
import soundfile as sf

from clips import VOICE, differences, listener, script

hear, clips, clean = listener(), script(), 0
for name, lines in clips:
    wave, rate = sf.read(VOICE / f"{name}.mp3", dtype="float32")
    wrong = differences(" ".join(lines), " ".join(part.text for part in hear(wave, rate)))
    clean += not wrong
    if wrong: print(name, wrong)
print(f"{len(clips)} clips, {clean} word for word")

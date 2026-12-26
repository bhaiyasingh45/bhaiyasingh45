# The Next Shift voiceover

The narration for `/next-shift` is recorded once and served as MP3 files. Nothing here runs on the site or in the build.

- Words: `app/lib/next-shift-narration.ts`. One clip per workplace introduction, one per task, one for the hub.
- Recordings: `public/next-shift/voice/<place>-<key>.mp3` (24 kHz mono).
- Timings: `app/lib/next-shift-voice.json`, written by the generator. It drives the captions and the divider.

## Record in the owner's voice

`clone.py` reads every line in the voice of a sample: 20 to 60 seconds of one person talking, with no music or other voices.
Use only your own voice, or one whose owner agreed. The sample stays on this computer; never commit it. The whole set
takes about half an hour on an M4 Pro. Each line is transcribed and read again if a word is wrong. Work outside the
repository; the model is 4.7 GB.

```sh
uv venv --python 3.13 c
uv pip install --python c/bin/python mlx-audio==0.6.13 soundfile==0.14.0 faster-whisper==1.2.1
uv pip freeze --python c/bin/python > freeze.txt && uvx pip-audit -r freeze.txt --no-deps --disable-pip
c/bin/python <website>/scripts/voiceover/clone.py SAMPLE --out try --only manufacturing-weld   # try one clip first
c/bin/python <website>/scripts/voiceover/clone.py SAMPLE                                       # then all of them
c/bin/python <website>/scripts/voiceover/verify.py                                             # list any wrong words
```

After changing words, run it again with `--only` and the names of the changed clips. The hub page's note about the voice
follows the `speaker` in the timing file.

## Background music

`c/bin/python <website>/scripts/voiceover/music.py` writes `public/next-shift/music.mp3`: a 53-second loop made from sine
waves, with no samples and nothing to license. If you change the tempo or the number of bars, change `LOOP` in
`app/next-shift/music.ts` too.

## A stock voice

`generate.py` makes the same set in a stock voice (Kokoro-82M through `kokoro-onnx==0.6.1`; model files from its
`model-files-v1.1` release).

import sys, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro("/root/.cache/hyperframes/tts/models/kokoro-v1.0.onnx", "/root/.cache/hyperframes/tts/voices/voices-v1.0.bin")
voice, speed = sys.argv[2], float(sys.argv[3])
for line in open(sys.argv[1]):
    sid, txt = line.strip().split("|", 1)
    s, sr = k.create(txt, voice=voice, speed=speed, lang="en-us")
    sf.write(f"audio/{sid}.wav", s, sr); print(sid, round(len(s)/sr, 2), flush=True)

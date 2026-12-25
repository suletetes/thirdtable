"""Generate the Third Table demo voiceover with neural TTS and measure each segment.

Run from the repository root: python demo/narrate.py
Uses edge-tts (en-US-GuyNeural) when available and falls back to Windows
System.Speech (Microsoft Zira Desktop), recording the voice actually used.
No API key or secret is read by this script.
"""
import json
import shutil
import subprocess
import sys
import wave
from pathlib import Path

DEMO = Path(__file__).resolve().parent
AUDIO = DEMO / "audio"
AUDIO.mkdir(parents=True, exist_ok=True)
FFMPEG = shutil.which("ffmpeg") or r"C:\Users\Suleiman Abdulkadir\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-9.1-full_build\bin\ffmpeg.exe"
FFPROBE = shutil.which("ffprobe") or r"C:\Users\Suleiman Abdulkadir\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-9.1-full_build\bin\ffprobe.exe"

SEGMENTS = [
    ("title", "Third Table. What would this report reveal?"),
    ("hook", "Eighteen Grade 7 counts are possible before publication. One exact total leaves one. Here is how that is computed, without moving the private draft."),
    ("home", "A school officer tests a proposed report against three independent public registers for the same fictional census."),
    ("consent", "Declining sends nothing. Allowing two origins loads their catalogues with no credentials, no referrer and no prefetch."),
    ("publisher", "Each publisher runs its own named agent network. Its catalogue declares exact scope, grade groups and bounds."),
    ("import", "Validated public facts cross one way into an isolated worksheet, which returns nothing to the page."),
    ("exact", "The solver enumerates feasible populations. Eighteen counts remain before publication. This exact draft leaves one, so it is held."),
    ("threshold", "Alternative wordings are recomputed from public facts. A threshold statement leaves seven values and meets the illustrative five-value rule."),
    ("witnesses", "Two example populations fit every report yet differ on Grade 7. The rule is illustrative, not a privacy guarantee."),
    ("archive", "Checking the optional archive adds one bound. Eighteen becomes three and the earlier decision is withdrawn."),
    ("agent", "A grounded assistant runs a published network on Gemini, reading public catalogues through registered actions. It never sees the private draft."),
    ("note", "A fixed method note downloads locally. No private value leaves the worksheet, and reset clears every trace."),
    ("outro", "Third Table. Console five omega, vercel dot app. Apache two point zero."),
]


def duration_of(path: Path) -> float:
    out = subprocess.check_output(
        [FFPROBE, "-v", "error", "-show_entries", "format=duration",
         "-of", "default=noprint_wrappers=1:nokey=1", str(path)],
        text=True,
    ).strip()
    return float(out)


def to_wav(src: Path, dst: Path) -> None:
    subprocess.run(
        [FFMPEG, "-y", "-v", "error", "-i", str(src),
         "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(dst)],
        check=True,
    )


def synthesize_edge(text: str, dst: Path) -> bool:
    try:
        import asyncio
        import edge_tts

        async def run():
            voice = edge_tts.Communicate(text, "en-US-GuyNeural", rate="+5%")
            await voice.save(str(dst))

        for _ in range(2):
            try:
                asyncio.run(run())
                if dst.exists() and dst.stat().st_size > 1000:
                    return True
            except Exception as exc:
                last_error = exc
        raise last_error
    except Exception as exc:
        print(f"edge-tts unavailable ({exc}); using local System.Speech", file=sys.stderr)
        return False


def synthesize_system(text: str, dst: Path) -> None:
    ps = f"""
Add-Type -AssemblyName System.Speech
$t = New-Object System.Speech.Synthesis.SpeechSynthesizer
$t.SelectVoice('Microsoft Zira Desktop')
$t.Rate = 1
$t.SetOutputToWaveFile('{dst}')
$t.Speak([Console]::In.ReadToEnd())
$t.SetOutputToNull()
"""
    subprocess.run(
        ["powershell", "-NoProfile", "-Command", ps],
        input=text, text=True, check=True,
    )


def main():
    # Choose one voice for the entire video. A mixed voice is worse than a
    # local fallback, so any neural failure switches all segments to Zira.
    use_edge = synthesize_edge(SEGMENTS[0][1], AUDIO / "title.mp3")
    if use_edge:
        for seg_id, text in SEGMENTS[1:]:
            if not synthesize_edge(text, AUDIO / f"{seg_id}.mp3"):
                use_edge = False
                break
    voice_used = "edge-tts:en-US-GuyNeural" if use_edge else "System.Speech:Microsoft Zira Desktop"
    results = []
    for seg_id, text in SEGMENTS:
        mp3 = AUDIO / f"{seg_id}.mp3"
        wav = AUDIO / f"{seg_id}.wav"
        if use_edge:
            to_wav(mp3, wav)
        else:
            synthesize_system(text, wav)
        dur = round(duration_of(wav), 3)
        results.append({"id": seg_id, "text": text, "wav": str(wav), "duration": dur})
        print(f"{seg_id:<12} {dur:6.2f}s  {text[:72]}")
    total = sum(r["duration"] for r in results) + 0.2 * len(results)
    print(f"VOICE {voice_used}  TOTAL {total:.2f}s")
    (AUDIO / "timing.json").write_text(
        json.dumps({"voice": voice_used, "segments": results, "total": round(total, 3)}, indent=2),
        encoding="utf-8",
    )


if __name__ == "__main__":
    main()

# Third Table demo QA

Date: 2026-12-24.
Final file: `demo/thirdtable-DEMO.mp4`.
Command: `powershell -ExecutionPolicy Bypass -File demo/run.ps1` (from repository root).

## Technical checks

| Check | Result | Evidence |
|---|---|---|
| Real app footage only | PASS | `demo/scenes/*.png` captured directly from `https://console-five-omega.vercel.app/`; continuous Playwright recording at `demo/video-path.txt`; title and outro are generated product-style cards |
| Resolution and codecs | PASS | `ffprobe`: 1920x1080, 30/1 fps, `h264` video, `aac` audio, 48000 Hz |
| Duration under 3 minutes | PASS | 49.021354 s (also under the 2 minute Devpost limit) |
| Audio present | PASS | `aac` stream present; `volumedetect` mean -24.1 dB, max -5.4 dB |
| Captions match narration timing | PASS | Each of the 10 segments contains one caption drawn for the segment duration and one WAV segment delayed 150 ms and trimmed to the same duration |
| No overlapping voice or captions | PASS | Segments are concatenated sequentially; sum of 10 segment durations is 49.00 s and final file is 49.02 s |
| No secrets on screen | PASS | All 10 extracted frames inspected; no API key, token, invite code, cookie, account id or private file. Values shown are fictional exercise values computed by the live app |
| No fabricated claims | PASS | Captions and narration describe only visible states: consent gate, one-way import, 18 possible counts, 1 exact-draft count, 7 threshold counts, two compatible example populations, 3 after archive, fixed method note |
| Repeatable with one command | PASS | `demo/run.ps1` runs record, TTS, render and frame extraction in order |
| Voiceover script saved | PASS | `demo/VOICEOVER.md` and `demo/audio/timing.json` |

## Frame inspection

| Segment | Final timestamp | Evidence | Visible state and caption match |
|---|---|---|---|
| title | 2.00 s | `demo/qa-frames/title.png` | Product title card, challenge label, caveat line |
| home | 6.00 s | `demo/qa-frames/scene-home.png` | Landing page with unrequested consent card and empty worksheet; caption matches |
| consent | 10.00 s | `demo/qa-frames/scene-consent.png` | `Allow this lookup` and `Decline` visible, `NOT REQUESTED` state; caption matches |
| import | 14.00 s | `demo/qa-frames/scene-import.png` | Imported public facts in the worksheet, private draft isolated; caption matches |
| exact | 19.00 s | `demo/qa-frames/scene-exact.png` | `18` possible counts, `Exact draft 2 (1 value)`, `Threshold statement 0-6 (7 values)`; caption matches |
| threshold | 24.50 s | `demo/qa-frames/scene-threshold.png` | Alternatives table: `Threshold statement 0-6 (7 values) Yes`, `Meets this example rule for the reviewed sources`; caption matches |
| witnesses | 29.00 s | `demo/qa-frames/scene-witnesses.png` | Two compatible example populations table and scope caveat; caption matches |
| archive | 34.00 s | `demo/qa-frames/scene-archive.png` | `3` possible counts, `Already exposed under this rule`; caption matches |
| note | 40.00 s | `demo/qa-frames/scene-note.png` | `Download method note` and fixed method description; caption matches |
| outro | 46.00 s | `demo/qa-frames/outro.png` | URL, Apache-2.0, synthetic exercise, caveat line |

## Adaptations and honest disclosures

- The generic scene list assumes login, upload, pipeline stages and cue approval. Third Table has no login, upload, pipeline status or cue approval, so those scenes are replaced with the real arc: home, per-origin consent, one-way import, exact comparison, threshold comparison, compatible witnesses, archive discovery, method note, outro. No scene was silently dropped.
- Local TTS is Windows `System.Speech` (`Microsoft Zira Desktop`) at rate 1. Each WAV was measured with `ffprobe` before scheduling.
- Each scene visual is a 1920x1080 screenshot captured from the deployed app at its `marks.json` timing mark. Playwright's continuous WebM recording is retained locally at the path in `demo/video-path.txt`. Scene screenshots were used because cross-origin iframe scroll updates in the continuous WebM stream drifted from wall-clock timing marks under load; rendering from mark-aligned screenshots keeps every caption locked to the visible state.
- No conformance claim appears in the video. No fake metrics appear. The title and outro carry the project's own caveat line.

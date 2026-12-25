# Third Table demo QA

Date: 2026-12-25.
Final file: `demo/thirdtable-DEMO.mp4`.
Command: `powershell -ExecutionPolicy Bypass -File demo/run.ps1` (from repository root).

## Technical checks

| Check | Result | Evidence |
|---|---|---|
| Real app footage only | PASS | `demo/scenes/*.png` captured directly from `https://console-five-omega.vercel.app/` and `https://third-table-foundation.vercel.app/`; continuous Playwright WebM recording retained locally at `demo/video-path.txt`; title and outro are generated product-style cards |
| Resolution and codecs | PASS | `ffprobe`: 1920x1080, 30/1 fps, `h264` video, `aac` audio, 48000 Hz |
| Duration target | PASS | 106.104687 s (1 m 46 s), under the 1 m 50 s target and the 2 minute Devpost limit |
| File size | PASS | 4,035,030 bytes |
| Audio present and clean | PASS | `volumedetect` mean -24.1 dB, max -4.5 dB; neural voice over an original -32 dBFS ambient bed |
| Captions match narration timing | PASS | 13 sequential segments, each with one chaptered headline, one subline and one WAV segment delayed 180 ms and trimmed to the same segment duration |
| No overlapping voice or captions | PASS | Segments are concatenated in explicit order; sum of 13 segment durations is 106.08 s and final file is 106.10 s |
| No secrets on screen | PASS | All 13 extracted frames inspected. The provider key is seeded into session storage by `addInitScript` and is never typed, displayed or logged. No API key, token, invite code, cookie, account id or private file appears |
| No fabricated claims | PASS | Every caption and narration line describes a state visible in its frame: consent gate, named publisher network, one-way import, 18 to 1, 7 threshold values, two compatible example populations, 18 to 3, real Gemini agent answer, fixed method note |
| Grounded agent turn | PASS | `demo/qa-frames/agent.png` shows `real LLM (models/gemini-3.8-flash)`, `3 website actions connected`, the declared review scope and the three publisher catalogue URLs |
| Repeatable with one command | PASS | `demo/run.ps1` runs record, TTS, bed synthesis, render and frame extraction in order |
| Voiceover script saved | PASS | `demo/VOICEOVER.md` and `demo/audio/timing.json` |

## Frame inspection

| Segment | Final timestamp | Evidence | Visible state and caption match |
|---|---|---|---|
| title | 2.32 s | `demo/qa-frames/title.png` | Product title card, challenge label, caveat line |
| hook | 10.09 s | `demo/qa-frames/hook.png` | Cold-open payoff: `18` possible counts, `Exact draft 2 (1 value)`; `00 / THE REVEAL · 18 -> 1` matches |
| home | 19.05 s | `demo/qa-frames/home.png` | `NOT REQUESTED`, empty offline example worksheet, `Allow this lookup` and `Decline`; `01 / THE QUESTION` matches |
| consent | 26.73 s | `demo/qa-frames/consent.png` | Two origins `CONSENTED · LOADED`, `Nothing imported`; `02 / CONSENT` matches |
| publisher | 34.94 s | `demo/qa-frames/publisher.png` | `Public release register`, declared scope table, catalogue link; `03 / PUBLISHER · Named agent network` matches |
| import | 42.27 s | `demo/qa-frames/import.png` | Validated F1 and C1 in `Public evidence`, private draft isolated; `04 / EVIDENCE` matches |
| exact | 50.76 s | `demo/qa-frames/exact.png` | `18` possible counts, `Exact draft 2 (1 value)`, aligned rows; `05 / COMPARISON · 18 possible counts` matches |
| threshold | 60.54 s | `demo/qa-frames/threshold.png` | Alternatives table: `Threshold statement 0-6 (7 values) Yes`; `7 values, question answered` matches |
| witnesses | 69.46 s | `demo/qa-frames/witnesses.png` | Two compatible example populations and scope caveat; `Two compatible populations` matches |
| archive | 77.52 s | `demo/qa-frames/archive.png` | `3` possible counts, `Already exposed under this rule`, archive consented; `06 / ARCHIVE · 18 -> 3` matches |
| agent | 85.94 s | `demo/qa-frames/agent.png` | Real Gemini answer with 3 website actions, declared scope and catalogue URLs; `07 / AGENT · Grounded agent turn` matches |
| note | 94.53 s | `demo/qa-frames/note.png` | `Download method note`, fixed method description, reset note; `08 / RECORD · Fixed method note` matches |
| outro | 102.27 s | `demo/qa-frames/outro.png` | URL, Apache-2.0, synthetic exercise, caveat line |

## Adaptations and honest disclosures

- The generic scene list assumes login, upload, pipeline stages and cue approval. Third Table has none of those, so those scenes are replaced with the real arc: cold-open reveal, home, consent, publisher origin, one-way import, exact comparison, threshold comparison, witnesses, archive discovery, grounded agent turn, method note, outro. No scene was silently dropped.
- The continuous Playwright WebM recording showed a screencast lag of several seconds behind live actions under cross-origin load. A 24-bit hidden epoch ticker was added and decoded in `demo/index-frames.mjs` to test frame-accurate cutting; frame-indexed cuts still lagged behind action state. The final render therefore uses mark-aligned 1920x1080 screenshots captured directly from the deployed app at each timing mark, with the continuous WebM retained as the raw run artifact. This keeps every caption locked to the exact visible state.
- The provider key for the agent scene is read from `CONFORMANCE_GEMINI_API_KEY` or `.env` by the recorder and seeded into tab session storage before load. It is never printed, typed on screen or included in any artifact.
- Voice is `edge-tts` neural `en-US-GuyNeural` at rate +5%, with a deterministic fallback to local `System.Speech` if the neural service is unreachable. The voice actually used is recorded in `demo/audio/timing.json`.
- The ambient bed is synthesized procedurally from sine harmonics in `demo/make-bed.py`. No stock music, third-party audio or external media is used.
- No conformance claim or fabricated metric appears in the video. The title and outro carry the project's own caveat line.

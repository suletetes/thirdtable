# Voiceover script

Voice: `edge-tts` neural `en-US-GuyNeural`, rate +5%, with deterministic fallback to Windows `System.Speech` `Microsoft Zira Desktop` if the neural service is unreachable. The voice actually used is recorded in `demo/audio/timing.json`.

Measured durations come from `demo/audio/timing.json`. Captions are short chaptered headlines and sublines that match each narration segment without duplicating it verbatim.

| Segment | Chapter | Caption headline | Narration | Duration |
|---|---|---|---|---|
| title | card | Third Table / What would this report reveal? | Third Table. What would this report reveal? | 4.18 s |
| hook | 00 / THE REVEAL | 18 -> 1 | Eighteen Grade 7 counts are possible before publication. One exact total leaves one. Here is how that is computed, without moving the private draft. | 10.46 s |
| home | 01 / THE QUESTION | One question. Three public registers. | A school officer tests a proposed report against three independent public registers for the same fictional census. | 6.55 s |
| consent | 02 / CONSENT | Consent per origin | Declining sends nothing. Allowing two origins loads their catalogues with no credentials, no referrer and no prefetch. | 7.92 s |
| publisher | 03 / PUBLISHER | Named agent network | Each publisher runs its own named agent network. Its catalogue declares exact scope, grade groups and bounds. | 7.58 s |
| import | 04 / EVIDENCE | One-way import | Validated public facts cross one way into an isolated worksheet, which returns nothing to the page. | 6.17 s |
| exact | 05 / COMPARISON | 18 possible counts | The solver enumerates feasible populations. Eighteen counts remain before publication. This exact draft leaves one, so it is held. | 9.89 s |
| threshold | 05 / COMPARISON | 7 values, question answered | Alternative wordings are recomputed from public facts. A threshold statement leaves seven values and meets the illustrative five-value rule. | 8.78 s |
| witnesses | 05 / COMPARISON | Two compatible populations | Two example populations fit every report yet differ on Grade 7. The rule is illustrative, not a privacy guarantee. | 8.16 s |
| archive | 06 / ARCHIVE | 18 -> 3 | Checking the optional archive adds one bound. Eighteen becomes three and the earlier decision is withdrawn. | 7.06 s |
| agent | 07 / AGENT | Grounded agent turn | A grounded assistant runs a published network on Gemini, reading public catalogues through registered actions. It never sees the private draft. | 8.88 s |
| note | 08 / RECORD | Fixed method note | A fixed method note downloads locally. No private value leaves the worksheet, and reset clears every trace. | 7.39 s |
| outro | card | Third Table / console-five-omega.vercel.app | Third Table. Console five omega, vercel dot app. Apache two point zero. | 7.18 s |

Each segment mixes narration with a quiet original ambient bed (`demo/make-bed.py`) at -32 dBFS. Voice starts 180 ms into each segment and is trimmed to the segment duration, so voices never overlap.

# Submission draft, video storyboard and usability protocol

Prepared 2026-12-20. Nothing here is submitted. The human video, participant
sessions and the final Devpost submission remain open (T18, T19).

## Entry text (draft)

**Title:** Third Table

**Tagline:** What would this report reveal?

**One sentence:** Independent websites explain what they have already published,
while a private browser worksheet checks whether the next report would expose a
withheld count.

### Description

School and NGO data officers must publish useful statistics without exposing the
small cells inside them. Third Table stages that decision before publication. A
browser agent reads consented public release catalogues from separate publisher
origins, a strict contract checks that each record describes the same population,
and an exact bounded solver computes how many values of the withheld cell remain
possible under each candidate wording.

The private draft total never leaves an isolated worksheet on its own origin.
The worksheet accepts validated public records one way and returns nothing: not a
count, not an error, not a frame height. Every alternative is recomputed from
public facts only, so an exact total cannot silently constrain the band or
threshold comparison. When an archive bulletin is added, the earlier decision is
immediately superseded and recomputed: 18 possible Grade 7 counts become 3, and
the product says the exposure already exists instead of pretending withholding
can repair it.

The canonical exercise is fictional and the five-value rule is an illustrative
policy, not a privacy guarantee. The product never certifies anonymity.

### How it was built

- Dependency-free HTML/CSS/JS console, worksheet and static publishers.
- Official Open Agentic Web runtime (pinned commit), `release_review` network
  with a front agent and a scope specialist, three registered site actions.
- Strict duplicate-key-rejecting JSON parser and a scope matcher with field-level
  reasons.
- Bitmask integer solver verified against an independent exhaustive oracle on
  1,000 generated cases, plus the specification's hand fixtures.
- Consent before any origin contact, no prefetch, credentials omitted, no
  referrer, redirects refused, bounded responses.
- Immutable evidence revisions, provenance conflicts with adjudication, sticky
  archive, stale-result rejection.

### Honest limitations

Synthetic data only. One author controls the console and the publisher mirrors.
The CDN origins are mirrors of one repository, not independent institutions. No
cloud model key was available, so the official checker's real-model request was
skipped; a real local Ollama call and delegation are recorded instead. The
screen-reader run, usability sessions and video are not done.

## 110-second video storyboard

| Time | Frame | Action |
|---|---|---|
| 0–8 | Console hero | "A school wants to publish one number. What else would it reveal?" Show the question and the synthetic label. |
| 8–20 | Source rail | Point at three origins. Press **Allow this lookup** for the foundation only. Show the exact origin and request on the consent card. |
| 20–32 | Records | F1 is compatible. Allow the community origin: C1 is compatible, C2 is excluded because visits are not pupils. |
| 32–44 | Worksheet | Switch to the private worksheet. Type 34. Press **Compare publications**. Baseline 18, exact 1. |
| 44–58 | Alternatives | Threshold restores 7 values and answers the question. Read the witnesses (17,0,19) and (11,6,13). |
| 58–72 | Archive | Check the archive. Immediately show "Rechecking evidence", then 3 values and "Already exposed under this rule". No positive suggestion. |
| 72–84 | Privacy | Show that the console cannot read the worksheet, the worksheet cannot message out, and changing the draft makes no network request. |
| 84–96 | Assistant | Ask the public assistant which catalogues cover the census; show the real tool call. |
| 96–110 | Close | "Third Table: what would this report reveal?" Name the limitations in one sentence and stop. |

Rules: no music claiming success, no fabricated partner logos, no simulated
statistics, no claim of anonymity. Record at 1280×720 or larger.

## Five-second test protocol (T18)

Participants: five people unfamiliar with the project, at least one who works
with reports. No coaching.

1. Open the console at 1280 px. Say: "Look at this page for five seconds. Then
   I will hide it and ask two questions."
2. Hide after five seconds. Ask, without prompting:
   - What is this page for?
   - Which publication is risky, and where would you check the archive?
3. Record verbatim answers. A pass needs both the risk and the archive mention.
4. Then ask a follow-up task: "Add the archive and tell me what changed."
5. Note hesitation, misread labels and any action they expected but did not find.
6. Apply the one concrete improvement they identify, then repeat with a new
   participant. Do not claim a percentile from five people.

Record: date, participant role, two verbatim answers, task time, hesitation
locations, change made.

## Pre-submission checklist

- [ ] Public console URL loads in a clean profile; worksheet frame loads.
- [ ] Official checker PASS recorded against the final deployment.
- [ ] Real cloud model request (one key with a low limit) or an explicit note.
- [ ] Accessibility: screen-reader run and 320 px check.
- [ ] Video recorded and uploaded (public or unlisted, per rules).
- [ ] Devpost fields, team, and the open-source licence statement.
- [ ] Confirm the deadline and rules on the Devpost page before freezing.

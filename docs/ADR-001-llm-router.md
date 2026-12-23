# ADR-001 · LLM router and provider choice (Gemini, Bedrock, local)

Status: accepted for the demonstration · 2026-12-23

## Context

Third Table's assistant runs in the visitor's browser on the official Open Agentic Web
runtime. The runtime speaks the OpenAI Chat Completions API to a router, and the visitor
(BYOK) or the publisher funds the model calls. We need a default that works from a static
HTTPS site without a server, plus a local option for development.

## Options considered

| Option | Browser-callable | Needs a server/proxy | Evidence |
|---|---|---|---|
| Google Gemini (AI Studio) | Yes | No | Official checker PASS with a real request answered by `gemini-3.8-flash` |
| OpenRouter | Yes | No | Free default model returned repeated 429s; other free models answered 200 |
| Local Ollama | Yes (loopback only) | No, but requires the visitor's machine | Real trace with delegation saved in `docs/evidence/` |
| Amazon Bedrock | Through an OpenAI-compatible gateway or proxy | Yes for a browser-safe key | Not tested in this project |

## Decision

- **Default router: Gemini** (`https://generativelanguage.googleapis.com`), with the same
  address as the BYOK router. The official conformance check passes with a real model
  request on the public deployment.
- **Local development: Ollama** at `http://127.0.0.1:11434/v1`. It never becomes the public
  default, because most visitors do not run a model server.
- **Bedrock: not adopted now.** It is a valid future router only behind a gateway that
  holds the AWS credentials server-side and exposes an OpenAI-compatible endpoint. A
  static page must never carry AWS keys. Revisit with a Bedrock-backed proxy and a
  conformance run.

## Consequences

- Visitors paste their own Gemini key in AI model settings; the key stays in the browser.
- The key is a browser secret: any script on the site could read it, so no third-party
  script is loaded, and CSP restricts connections to the named router origins.
- OpenRouter remains listed in the provider CSP so a visitor can still choose it, but it
  is not the default while its free model is rate-limited.
- Bedrock support would add a server-side component and a separate security review.

## Verification

- `docs/verification.md` and `docs/evidence/conformance-vercel.json`.
- Official checker on `https://console-five-omega.vercel.app/`: PASS, with
  `P2 page.model` answered 200 by `models/gemini-3.8-flash`.
- Local Ollama trace: `docs/evidence/agent-trace-ollama-delegation.json`.

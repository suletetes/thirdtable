// Mounts the Third Table assistant in the console page.
// The private draft, feasible sets and decision live in the cross-origin worksheet;
// this assistant reads only public publisher configuration and consent state.

export class AssistantMount {
  static GREETING = 'I can explain which public publisher catalogues cover this census, what scope each one declares, and which sources you have consented to. The private draft total and comparison stay in the worksheet; I cannot see them.';

  static async start() {
    const status = document.querySelector('#assistant-status');
    const siteBase = new URL('./', import.meta.url).href;
    try {
      const { boot } = await import('./runtime/index.js');
      const booted = await boot('#agent-app', {
        originUrl: siteBase,
        sandboxWorkerUrl: new URL('runtime/sandbox-worker.js', siteBase).href,
      });
      AssistantMount.engine = booted.engine;
      AssistantMount.defaultReview = booted.engine.onActionConfirm;
      booted.engine.onActionConfirm = AssistantMount.review;
      // The runtime's message log scrolls; give it keyboard access without
      // editing the vendored runtime copy.
      const messages = document.querySelector('#ns-msgs');
      if (messages) {
        messages.tabIndex = 0;
        messages.setAttribute('aria-label', 'Assistant conversation');
      }
      const needsKey = AssistantMount.needsKey(booted.engine);
      status.textContent = needsKey
        ? 'Assistant needs an AI provider key. Open AI model settings below. For a local Ollama model, enter any key text, the model tag and the provider URL http://127.0.0.1:11434/v1.'
        : 'Assistant connected to this page.';
      if (!needsKey) AssistantMount.greet();
      return booted.engine;
    } catch (error) {
      status.textContent = 'The assistant could not load. You can still use the page directly.';
      console.error('Assistant startup failed', error);
      return null;
    }
  }

  static needsKey(engine) {
    return !engine.mockLLM
      && !engine.publisherFundedLLM
      && (!engine.byokKey || engine.byokKey === 'demo');
  }

  static greet() {
    const first = document.querySelector('#ns-msgs .ns-msg.bot');
    if (first) first.textContent = AssistantMount.GREETING;
  }

  // All site actions are reads, so the runtime's own review is enough.
  static async review(items) {
    return AssistantMount.defaultReview(items);
  }
}

if (typeof window !== 'undefined') {
  await AssistantMount.start();
}

// Mounts the official browser runtime on the publisher's public page.
export class AssistantMount {
  static async start() {
    const status = document.querySelector('#assistant-status');
    try {
      const { boot } = await import('./runtime/index.js');
      await boot('#agent-app', {
        originUrl: new URL('./', import.meta.url).href,
        sandboxWorkerUrl: new URL('runtime/sandbox-worker.js', import.meta.url).href,
      });
      status.textContent = 'Public release assistant ready. Your messages go to the model provider you choose.';
    } catch (error) {
      status.textContent = 'The assistant could not load. The public register below works directly.';
      console.error('Assistant startup failed', error);
    }
  }
}
if (typeof window !== 'undefined') await AssistantMount.start();

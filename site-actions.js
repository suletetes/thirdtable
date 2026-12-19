// Registers this website's operations with the agent runtime.
// agent-manifest.json loads this module through "actions.module". Only the names in
// "actions.agentTools" become model tools, called website_<name>.
//
// Every rule lives in the page object in console.mjs. This file only wraps it, and it
// reads only public configuration and consent state: the private worksheet is a
// separate origin and no action here can reach its draft, feasible sets or decision.

import { App } from './console.mjs';

class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.listCataloguesAction());
    actions.register(SiteActions.getPublicScopeAction());
    actions.register(SiteActions.getConsentStateAction());
  }

  static listCataloguesAction() {
    return {
      name: 'list_catalogues',
      description: 'List the configured public publisher catalogues (id, name, origin, catalogue URL) and the declared review scope. Call it first when the visitor asks which releases or publishers cover this census. Reads public configuration only.',
      effect: 'read',
      inputSchema: { type: 'object', properties: {}, additionalProperties: false },
      execute: SiteActions.listCatalogues,
    };
  }

  static listCatalogues() {
    return App.page.listCatalogues();
  }

  static getPublicScopeAction() {
    return {
      name: 'get_public_scope',
      description: 'Read the declared public scope codebook for one configured catalogue id: universe, programme, geography, census, unit, measure, dedup, partition, protected cell and limitations. Call it with an id from website_list_catalogues. It cannot read private worksheet values.',
      effect: 'read',
      inputSchema: {
        type: 'object',
        additionalProperties: false,
        required: ['catalogueId'],
        properties: {
          catalogueId: { type: 'string', enum: ['foundation', 'community', 'archive'], description: 'A configured catalogue id from website_list_catalogues.' },
        },
      },
      execute: SiteActions.getPublicScope,
    };
  }

  static getPublicScope(args) {
    return App.page.getPublicScope(args.catalogueId);
  }

  static getConsentStateAction() {
    return {
      name: 'get_consent_state',
      description: 'Read whether each publisher origin has been consented to in this tab, its request status, and how many public records were loaded. It shows consent state only, never a private draft or decision.',
      effect: 'read',
      inputSchema: { type: 'object', properties: {}, additionalProperties: false },
      execute: SiteActions.getConsentState,
    };
  }

  static getConsentState() {
    return { sources: App.page.getConsentState(), note: 'Consent is per origin and ends on reload. No request is made before consent.' };
  }
}

// The runtime calls the module's registerActions export.
export const registerActions = SiteActions.registerActions;

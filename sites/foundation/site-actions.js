// Registers the foundation publisher's shared reads with the official runtime.
import { listReleases, getRelease, RELEASE_IDS } from './publisher-data.js';

class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.listAction());
    actions.register(SiteActions.getAction());
  }
  static listAction() {
    return {
      name: 'list_releases',
      description: 'List every public release ID, revision, published date, kind and source URL for this publisher. Call it first before answering about releases. Changes nothing.',
      effect: 'read',
      inputSchema: { type: 'object', properties: {}, additionalProperties: false },
      execute: () => listReleases(),
    };
  }
  static getAction() {
    return {
      name: 'get_release',
      description: 'Read one published release by its exact ID and optional revision, including scope, groups, kind and bounds. Use an ID from website_list_releases.',
      effect: 'read',
      inputSchema: {
        type: 'object', additionalProperties: false, required: ['id'],
        properties: {
          id: { type: 'string', enum: RELEASE_IDS, description: 'A release ID from website_list_releases.' },
          revision: { type: 'integer', minimum: 1, description: 'The published revision number.' },
        },
      },
      execute: (args) => getRelease(args.id, args.revision),
    };
  }
}
export const registerActions = SiteActions.registerActions;

// Shared public reads for other agent sites. Public catalogue facts only.
import { listReleases, getRelease, RELEASE_IDS } from '../publisher-data.js';

class BridgeActions {
  static registerActions(actions) {
    actions.register(BridgeActions.listAction());
    actions.register(BridgeActions.getAction());
  }
  static listAction() {
    return {
      name: 'list_releases',
      description: 'List every public release for the foundation publisher: ID, revision, published date, kind and source URL. Changes nothing.',
      effect: 'read',
      availability: 'bridge',
      callerOrigins: ['*'],
      inputSchema: { type: 'object', properties: {}, additionalProperties: false },
      execute: () => listReleases(),
    };
  }
  static getAction() {
    return {
      name: 'get_release',
      description: 'Read one published release by exact ID and optional revision, including scope, groups, kind and bounds.',
      effect: 'read',
      availability: 'bridge',
      callerOrigins: ['*'],
      inputSchema: {
        type: 'object', additionalProperties: false, required: ['id'],
        properties: {
          id: { type: 'string', enum: RELEASE_IDS },
          revision: { type: 'integer', minimum: 1 },
        },
      },
      execute: (args) => getRelease(args.id, args.revision),
    };
  }
}
export const registerActions = BridgeActions.registerActions;

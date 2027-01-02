import { GoogleAuth, type BaseExternalAccountClient } from "google-auth-library";

// Firestore 7.11's preferRest transport uses google-gax 4, whose fallback
// stub spreads the auth response as a plain object. Auth library 11 returns
// WHATWG Headers, which have no enumerable authorization property. Adapt
// only the client handed to that transport; Firebase Auth retains the
// original external account client and its token cache/scopes.
export function createFirestoreRestAuth(client: BaseExternalAccountClient, projectId: string): GoogleAuth {
  const restClient = new Proxy(client, {
    get(target, property) {
      if (property === "getRequestHeaders") {
        return async (...args: Parameters<typeof client.getRequestHeaders>) =>
          Object.fromEntries((await target.getRequestHeaders(...args)).entries());
      }
      const value = Reflect.get(target, property, target);
      // AuthClient methods use private fields; keep their original receiver.
      return typeof value === "function" ? value.bind(target) : value;
    },
  });
  return new class extends GoogleAuth {
    override async getClient() {
      return restClient;
    }
  }({ authClient: client, projectId });
}

import { Whop } from "@whop/sdk";
import { getWhopEnv } from "./env";

export function createWhopServerClient() {
  const { apiKey, appId } = getWhopEnv();

  return new Whop({
    apiKey: apiKey.startsWith("Bearer ") ? apiKey : `Bearer ${apiKey}`,
    appID: appId,
  });
}

export function getWhopEnv() {
  const appId = process.env.WHOP_APP_ID || process.env.NEXT_PUBLIC_WHOP_APP_ID;
  const apiKey = process.env.WHOP_API_KEY;

  if (!appId || !apiKey) {
    throw new Error(
      "Missing Whop environment variables: NEXT_PUBLIC_WHOP_APP_ID and WHOP_API_KEY must be set.",
    );
  }

  return { appId, apiKey };
}

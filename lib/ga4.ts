import { BetaAnalyticsDataClient } from "@google-analytics/data";

let analyticsClientSingleton: BetaAnalyticsDataClient | null = null;

function getCredentialsJson() {
  const credentialsJson = process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON;

  if (!credentialsJson) {
    throw new Error("Missing GOOGLE_APPLICATION_CREDENTIALS_JSON.");
  }

  return credentialsJson;
}

export function getAnalyticsClient() {
  if (analyticsClientSingleton) {
    return analyticsClientSingleton;
  }

  analyticsClientSingleton = new BetaAnalyticsDataClient({
    credentials: JSON.parse(getCredentialsJson()),
  });

  return analyticsClientSingleton;
}

export function getGa4PropertyId() {
  const propertyId = process.env.GA4_PROPERTY_ID;

  if (!propertyId) {
    throw new Error("Missing GA4_PROPERTY_ID.");
  }

  return propertyId;
}

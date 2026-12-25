export const env = {
  appUrl: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  authSecret:
    process.env.AUTH_SECRET || "learnflow-dev-session-secret-change-in-production-32chars",
  paymentWebhookSecret:
    process.env.PAYMENT_WEBHOOK_SECRET || "learnflow-payment-hmac-secret-change-in-production",
  n8nWebhookSecret:
    process.env.N8N_WEBHOOK_SECRET || "learnflow-n8n-shared-secret-change-in-production",
  paymentProvider: (process.env.PAYMENT_PROVIDER || "doku") as "doku" | "mock",
  dokuClientId: process.env.DOKU_CLIENT_ID || "",
  dokuSecretKey: process.env.DOKU_SECRET_KEY || "",
  dokuIsProduction: process.env.DOKU_IS_PRODUCTION === "true",
  googleClientId: process.env.GOOGLE_CLIENT_ID || "",
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
  n8nWebhookUrl: process.env.N8N_WEBHOOK_URL || "",
  n8nBroadcastWebhookUrl: process.env.N8N_BROADCAST_WEBHOOK_URL || "",
  exchangeRateApiUrl:
    process.env.EXCHANGE_RATE_API_URL || "https://api.frankfurter.app",
  openLibraryApiUrl:
    process.env.OPEN_LIBRARY_API_URL || "https://openlibrary.org",
};

export const SESSION_COOKIE_NAME = "learnflow_session";
export const OAUTH_STATE_COOKIE_NAME = "learnflow_oauth_state";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

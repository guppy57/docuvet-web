// This file configures the initialization of Sentry for edge features (middleware, edge routes, and so on).
// The config you add here will be used whenever one of the edge features is loaded.
// Note that this config is unrelated to the Vercel Edge Runtime and is also required when running locally.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

if (process.env.NEXT_PUBLIC_ENV === "production") {
  const Sentry = require("@sentry/node");

  Sentry.init({
    dsn: "https://9e96dac025be6ef177df386459675ac9@o131170.ingest.us.sentry.io/4506850221686784",

    // Adjust this value in production, or use tracesSampler for greater control
    tracesSampleRate: 1,

    // Setting this option to true will print useful information to the console while you're setting up Sentry.
    debug: false,
  });
}

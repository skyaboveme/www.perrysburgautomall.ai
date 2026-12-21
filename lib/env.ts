export interface WorkerEnvBindings {
  DB?: D1Database;
  MEDIA_BUCKET?: R2Bucket;
  GEMINI_API_KEY?: string;
  ADMIN_TOKEN?: string;
  INDEXNOW_KEY?: string;
  SITE_URL?: string;
  INVENTORY_FEED_URL?: string;
}

export async function getWorkerEnv(): Promise<WorkerEnvBindings> {
  try {
    const cf = await import("cloudflare:workers");
    const env = (cf.env ?? {}) as WorkerEnvBindings;
    return {
      DB: env.DB,
      MEDIA_BUCKET: env.MEDIA_BUCKET,
      GEMINI_API_KEY: env.GEMINI_API_KEY || process.env.GEMINI_API_KEY,
      ADMIN_TOKEN: env.ADMIN_TOKEN || process.env.ADMIN_TOKEN,
      INDEXNOW_KEY: env.INDEXNOW_KEY || process.env.INDEXNOW_KEY,
      SITE_URL: env.SITE_URL || process.env.SITE_URL,
      INVENTORY_FEED_URL:
        env.INVENTORY_FEED_URL || process.env.INVENTORY_FEED_URL,
    };
  } catch {
    return {
      GEMINI_API_KEY: process.env.GEMINI_API_KEY,
      ADMIN_TOKEN: process.env.ADMIN_TOKEN,
      INDEXNOW_KEY: process.env.INDEXNOW_KEY,
      SITE_URL: process.env.SITE_URL,
      INVENTORY_FEED_URL: process.env.INVENTORY_FEED_URL,
    };
  }
}

export function getSiteBaseUrl(requestUrl?: string): string {
  if (process.env.SITE_URL) {
    return process.env.SITE_URL.replace(/\/$/, "");
  }
  if (requestUrl) {
    try {
      const parsed = new URL(requestUrl);
      if (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1") {
        return parsed.origin;
      }
    } catch {
      // fall through
    }
  }
  return "https://perrysburgautomall.ai";
}

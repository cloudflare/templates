/// <reference types="astro/client" />

// The DOM declarations used by Astro don't include this Workers extension.
interface SubtleCrypto {
  timingSafeEqual(a: BufferSource, b: BufferSource): boolean;
}

type Runtime = import("@astrojs/cloudflare").Runtime<Env & { API_TOKEN?: string }>;

declare namespace App {
  interface Locals extends Runtime {
    CUSTOMER_WORKFLOW: Workflow;
    DB: D1Database;
  }
}

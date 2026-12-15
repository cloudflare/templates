import type { D1Migration } from "cloudflare:test";

declare global {
	namespace Cloudflare {
		interface Env {
			MIGRATIONS: Array<D1Migration>;
		}
	}
}

export {};

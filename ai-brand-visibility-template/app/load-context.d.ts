import "react-router";
import type { ExecutionContext } from "hono";
import type { Env } from "../workers/data";

declare module "react-router" {
	interface AppLoadContext {
		cloudflare: {
			env: Env;
			ctx: ExecutionContext;
		};
	}
}

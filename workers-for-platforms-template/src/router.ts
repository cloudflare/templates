// Copyright (c) 2022 Cloudflare, Inc.
// Licensed under the APACHE LICENSE, VERSION 2.0 license found in the LICENSE file or at http://www.apache.org/licenses/LICENSE-2.0

import type { Context, MiddlewareHandler } from "hono";

import { D1QB } from "workers-qb";

import type { Env } from "./env";

export type AppEnv = {
	Bindings: Env;
	Variables: { db: D1QB };
};

export const withDb: MiddlewareHandler<AppEnv> = async (c, next) => {
	c.set("db", new D1QB(c.env.DB));
	await next();
};

export function handleDispatchError(c: Context, e: unknown): Response {
	if (e instanceof Error && e.message.startsWith("Worker not found")) {
		return c.text("Script does not exist", 404);
	}
	return c.text("Could not connect to script", 500);
}

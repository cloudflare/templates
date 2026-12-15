import type { ExecutionContext } from "hono";

declare module "react-router" {
	interface AppLoadContext {
		cloudflare: { env: Env; ctx: ExecutionContext };
	}
}

export interface Book {
	id: number;
	title: string;
	author: string;
	description: string | null;
	image_url: string | null;
	genre: string | null;
}

export interface BreadcrumbItem {
	label: string;
	value: string | null;
}

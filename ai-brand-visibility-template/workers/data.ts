import { MODELS } from "../src/config";

export type Env = {
	AI: Ai;
	AEO_KV: KVNamespace;
	BRAND_VISIBILITY_QUEUE: Queue;
};

export type Site = {
	domain: string;
	brandName?: string;
	competitors?: Array<string>;
	description?: string;
	addedAt: string;
};

export type IndexEntry = {
	id: string;
	timestamp: string;
	rate: number;
	modelCount: number;
};

export type TestRun = {
	id: string;
	domain: string;
	startedAt: string;
	status: "running" | "complete";
	total: number;
	completed: number;
	citations: Array<Citation>;
	summary?: { total: number; mentioned: number; rate: number };
};

export type Citation = {
	model: string;
	provider: string;
	prompt: string;
	mentioned: boolean;
	excerpt: string | null;
	response: string;
};

export type Prompt = {
	text: string;
	active: boolean;
};

export async function getSites(env: Env) {
	return (await env.AEO_KV.get<Array<Site>>("sites", "json")) ?? [];
}

export async function getSite(env: Env, request: Request) {
	const sites = await getSites(env);
	const domain = new URL(request.url).searchParams.get("site");
	return domain ? sites.find((site) => site.domain === domain) : sites[0];
}

export async function getPrompts(
	env: Env,
	domain: string,
): Promise<Array<Prompt>> {
	const prompts = await env.AEO_KV.get<Array<Prompt | string>>(
		`site:${domain}:prompts`,
		"json",
	);
	// Older sites stored prompts as plain strings.
	return (prompts ?? []).map((p) =>
		typeof p === "string" ? { text: p, active: true } : p,
	);
}

export async function getIndex(env: Env, domain: string) {
	return (
		(await env.AEO_KV.get<Array<IndexEntry>>(
			`site:${domain}:results`,
			"json",
		)) ?? []
	);
}

export async function getEnabledModels(env: Env, domain: string) {
	const raw = await env.AEO_KV.get<Array<string>>(
		`site:${domain}:models`,
		"json",
	);
	return Array.isArray(raw) && raw.length ? raw : MODELS.map((m) => m.id);
}

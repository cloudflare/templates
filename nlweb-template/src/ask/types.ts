import { z } from "zod";

export const generateMode = z.enum(["list", "summarize", "generate", "none"]);

// Query strings and forms send prev as text; JSON may supply the array directly.
export const askParams = z.object({
	query: z.string().optional().catch(undefined),
	generate_mode: generateMode.optional().catch(undefined),
	streaming: z.enum(["true", "false"]).optional().catch(undefined),
	prev: z
		.union([z.string(), z.array(z.string())])
		.optional()
		.catch(undefined),
});

export type Params = z.infer<typeof askParams> & {
	site?: string | Array<string>;
	last_ans?: Array<{ title: string; url: string }>;
	item_to_remember?: string;
	model?: string;
	oauth_id?: string;
	thread_id?: string;
	display_mode?: "full" | (string & {});
};

export type MessageResponse = {
	message_type:
		| "api_version"
		| "query_analysis"
		| "decontextualized_query"
		| "remember"
		| "asking_sites"
		| "result_batch"
		| "summary"
		| "nlws"
		| "ensemble_result"
		| "chart_result"
		| "results_map"
		| "intermediate_message"
		| "complete"
		| "license"
		| "data_retention"
		| "error";
	query_id?: string;
	api_version?: string;
	decontextualized_query?: string;
	original_query?: string | Array<string>;
	message?: string;
	license?: string;
	content?: string;
	results?: ResultBatch["results"];
	answer?: string;
	items?: Array<unknown>;
	html?: string;
	locations?: Array<{ title: string; address: string }>;
};

export type LicenseMessage = {
	message_type: "license";
	content: string;
	query_id?: string;
};

export type DataRetention = {
	message_type: "data_retention";
	content: "Data provided may be retained for up to 1 day.";
};

export type ResultBatch = {
	message_type: "result_batch";
	results: Array<{
		url?: string;
		name?: string;
		site?: string;
		siteUrl?: string;
		score?: number;
		description?: string;
		schema_object?: {
			"@context": string;
			"@type": string;
			"@id": string;
			name: string;
			brand: { "@type": string; name: string };
			description: string;
			image?: unknown;
		};
		ranking_type?: string;
	}>;
	query_id?: string;
};
export type ResultMap = {
	message_type: "results_map";
	results: ResultBatch["results"];
	query_id?: string;
};

/**
 * x402-proxy Template - Bot Registry (Agent Reference Only)
 *
 * Used by AI agents during setup to resolve bot names to detection IDs.
 * NOT used at runtime - IDs are resolved during setup and stored in wrangler.jsonc.
 *
 * INCLUDED OPERATORS: Google, Microsoft, OpenAI, Anthropic, Perplexity, Meta
 *
 * For additional bots, find detection IDs in Cloudflare dashboard:
 * AI Crawl Control > Crawlers > Actions menu > Copy detection ID
 */

export interface BotEntry {
	name: string;
	operator: string;
	category: string;
	detectionIds: Array<number>;
}

export const BOTS: Record<string, BotEntry> = {
	// =========================================================================
	// GOOGLE
	// =========================================================================
	Googlebot: {
		name: "Googlebot",
		operator: "Google",
		category: "Search Engine Crawler",
		detectionIds: [120_623_194, 33_554_459],
	},
	"Google-CloudVertexBot": {
		name: "Google-CloudVertexBot",
		operator: "Google",
		category: "AI Crawler",
		detectionIds: [133_730_073, 33_564_321],
	},

	// =========================================================================
	// MICROSOFT
	// =========================================================================
	BingBot: {
		name: "BingBot",
		operator: "Microsoft",
		category: "Search Engine Crawler",
		detectionIds: [117_479_730, 33_554_461],
	},

	// =========================================================================
	// OPENAI
	// =========================================================================
	GPTBot: {
		name: "GPTBot",
		operator: "OpenAI",
		category: "AI Crawler",
		detectionIds: [123_815_556, 33_563_875],
	},
	"ChatGPT agent": {
		name: "ChatGPT agent",
		operator: "OpenAI",
		category: "AI Assistant",
		detectionIds: [129_220_581],
	},
	"ChatGPT-User": {
		name: "ChatGPT-User",
		operator: "OpenAI",
		category: "AI Assistant",
		detectionIds: [132_995_013, 33_563_857],
	},
	"OAI-SearchBot": {
		name: "OAI-SearchBot",
		operator: "OpenAI",
		category: "AI Search",
		detectionIds: [126_255_384, 33_563_986],
	},

	// =========================================================================
	// ANTHROPIC
	// =========================================================================
	ClaudeBot: {
		name: "ClaudeBot",
		operator: "Anthropic",
		category: "AI Crawler",
		detectionIds: [33_563_859],
	},
	"Claude-SearchBot": {
		name: "Claude-SearchBot",
		operator: "Anthropic",
		category: "AI Search",
		detectionIds: [33_564_301],
	},
	"Claude-User": {
		name: "Claude-User",
		operator: "Anthropic",
		category: "AI Assistant",
		detectionIds: [33_564_303],
	},

	// =========================================================================
	// PERPLEXITY
	// =========================================================================
	PerplexityBot: {
		name: "PerplexityBot",
		operator: "Perplexity",
		category: "AI Search",
		detectionIds: [33_563_889],
	},
	"Perplexity-User": {
		name: "Perplexity-User",
		operator: "Perplexity",
		category: "AI Assistant",
		detectionIds: [33_564_371],
	},

	// =========================================================================
	// META
	// =========================================================================
	FacebookBot: {
		name: "FacebookBot",
		operator: "Meta",
		category: "AI Crawler",
		detectionIds: [33_563_972],
	},
	"Meta-ExternalAgent": {
		name: "Meta-ExternalAgent",
		operator: "Meta",
		category: "AI Crawler",
		detectionIds: [124_581_738, 33_563_982],
	},
	"Meta-ExternalFetcher": {
		name: "Meta-ExternalFetcher",
		operator: "Meta",
		category: "AI Assistant",
		detectionIds: [132_272_919, 33_563_980],
	},
};

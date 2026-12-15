/**
 * Queue consumer — processes individual model×prompt test jobs via AI Gateway.
 * Each job writes its result to a separate KV key to avoid race conditions.
 */
import { RETENTION_DAYS, SYSTEM_PROMPT } from "../src/config";
import type { QueueJob } from "./api";

import type { Citation, Env } from "./data";
import { extractAIText } from "../src/ai";

export async function queueConsumer(
	batch: MessageBatch<QueueJob>,
	env: Env,
): Promise<void> {
	for (const msg of batch.messages) {
		const job = msg.body;
		try {
			const citation = await executeJob(env, job);
			const citeKey = `test:${job.testId}:cite:${crypto.randomUUID().slice(0, 8)}`;
			await env.AEO_KV.put(citeKey, JSON.stringify(citation), {
				expirationTtl: RETENTION_DAYS * 86_400,
			});
			msg.ack();
		} catch (error) {
			console.error(`Job failed: ${error}`);
			msg.retry();
		}
	}
}

async function executeJob(env: Env, job: QueueJob): Promise<Citation> {
	try {
		const text = await callModel(env, job);
		const mentioned = text.toLowerCase().includes(job.domain);
		let excerpt: string | null = null;

		if (mentioned) {
			const i = text.toLowerCase().indexOf(job.domain);
			excerpt = text.slice(
				Math.max(0, i - 100),
				Math.min(text.length, i + job.domain.length + 100),
			);
		}

		return {
			model: job.modelName,
			provider: job.provider,
			prompt: job.prompt,
			mentioned,
			excerpt,
			response: text.slice(0, 500),
		};
	} catch (error) {
		const errMsg = error instanceof Error ? error.message : String(error);
		const isBillingError =
			/billing|credit|payment|insufficient|quota|budget/i.test(errMsg);
		const response = isBillingError
			? "Unified Billing credits required. Load credits at dash.cloudflare.com → AI Gateway → Billing."
			: `Error: ${errMsg}`;

		return {
			model: job.modelName,
			provider: job.provider,
			prompt: job.prompt,
			mentioned: false,
			excerpt: null,
			response,
		};
	}
}

/**
 * Universal model caller — all models go through env.AI.run() with AI Gateway.
 * Handles OpenAI/Anthropic (messages format) and Gemini (contents format).
 * Falls back to mock responses when AI binding is unavailable.
 */
async function callModel(env: Env, job: QueueJob): Promise<string> {
	// If AI binding is not available, return mock response
	if (!env.AI) {
		console.log("AI binding not available, using mock response");
		return `Mock AI response from ${job.modelName}`;
	}

	const r = await env.AI.run(job.modelId, modelInput(job), {
		gateway: { id: "default" },
	});

	return extractAIText(r);
}

function modelInput(job: QueueJob) {
	if (job.isGemini) {
		// Gemini format
		return {
			contents: [
				{
					role: "user",
					parts: [{ text: `${SYSTEM_PROMPT}\n\n${job.prompt}` }],
				},
			],
			generationConfig: { maxOutputTokens: job.maxTokens },
		};
	}
	if (job.isAnthropic) {
		// Anthropic format
		return {
			system: SYSTEM_PROMPT,
			messages: [{ role: "user", content: job.prompt }],
			max_tokens: job.maxTokens,
		};
	}
	// OpenAI/Workers AI format - supports system role
	return {
		messages: [
			{ role: "system", content: SYSTEM_PROMPT },
			{ role: "user", content: job.prompt },
		],
		max_tokens: job.maxTokens,
	};
}

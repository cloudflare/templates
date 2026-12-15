/**
 * Workers AI enrichment.
 *
 * Turns a raw page (HTML or Markdown/plain text) into a structured `Resource`:
 * a clean title, an agent-friendly summary, key points, topic tags, and a
 * tidy Markdown body. This structured record is what every agent surface is
 * rendered from.
 */
import type { RawResource, Resource } from "../lib/types";

const MAX_INPUT_BYTES = 60_000;

/**
 * Trim source content to a model-feedable window. Strips script/style/svg and
 * HTML comments, collapses whitespace, and truncates as a last resort.
 */
export function trimContent(input: string): string {
	let s = input;
	s = s.replaceAll(/<script[\s\S]*?<\/script>/gi, "");
	s = s.replaceAll(/<style[\s\S]*?<\/style>/gi, "");
	s = s.replaceAll(/<svg[\s\S]*?<\/svg>/gi, "");
	s = s.replaceAll(/<!--[\s\S]*?-->/g, "");
	s = s.replaceAll(/<[^>]+>/g, " "); // drop remaining tags but keep text
	s = s.replaceAll(/\s+/g, " ").trim();
	if (s.length > MAX_INPUT_BYTES) {
		s = s.slice(0, MAX_INPUT_BYTES);
	}
	return s;
}

const SYSTEM_PROMPT = `You prepare web content to be read by AI agents and assistants. The user pastes the raw text of one page. Return STRICT JSON only — no prose, no Markdown fences.

Schema:
{
  "title": string,            // concise page title
  "summary": string,          // 2-4 sentences, plain language, what the page is about and who it's for
  "keyPoints": string[],      // 3-6 short bullet phrases capturing the most important facts
  "topics": string[],         // up to 8 lowercase topic/keyword tags
  "category": string | null,  // one best-fit category label (e.g. "documentation", "pricing", "policy")
  "content": string           // a clean Markdown rewrite of the page body, faithful to the source, no invented facts
}

Rules:
- Use only information present in the input. Never invent facts, prices, or features.
- Keep "content" faithful and well-structured (headings, bullets) but trimmed of navigation/boilerplate.
- Output ONLY the JSON object.`;

interface TextModel {
	run(
		model: string,
		input: {
			messages: Array<{ role: string; content: string }>;
			max_tokens: number;
		},
	): ReturnType<Ai["run"]>;
}
function fields(input: unknown) {
	const source = !!input && typeof input === "object" ? input : {};
	return {
		title: "title" in source ? source.title : undefined,
		summary: "summary" in source ? source.summary : undefined,
		keyPoints: "keyPoints" in source ? source.keyPoints : undefined,
		topics: "topics" in source ? source.topics : undefined,
		category: "category" in source ? source.category : undefined,
		content: "content" in source ? source.content : undefined,
	};
}

function asString(v: unknown): string {
	if (typeof v === "string") {
		return v;
	}
	if (v === null || v === undefined) {
		return "";
	}
	try {
		return JSON.stringify(v);
	} catch {
		return String(v);
	}
}

function parseJsonLoose(s: string) {
	try {
		return fields(JSON.parse(s));
	} catch {
		const start = s.indexOf("{");
		const end = s.lastIndexOf("}");
		if (start === -1 || end === -1 || end <= start) {
			return fields(null);
		}
		try {
			return fields(JSON.parse(s.slice(start, end + 1)));
		} catch {
			return fields(null);
		}
	}
}

function stringArray(v: unknown, max: number): Array<string> {
	if (!Array.isArray(v)) {
		return [];
	}
	return v.filter((x): x is string => typeof x === "string").slice(0, max);
}

/**
 * Enrich a single raw resource into a structured `Resource`.
 *
 * On any model/parse failure, falls back to a deterministic enrichment built
 * from the raw text so the template never serves an empty surface.
 */
export async function enrichResource(
	ai: TextModel,
	model: string,
	raw: RawResource,
): Promise<Resource> {
	const trimmed = trimContent(raw.body);

	try {
		const res: unknown = await ai.run(model, {
			messages: [
				{ role: "system", content: SYSTEM_PROMPT },
				{ role: "user", content: trimmed },
			],
			max_tokens: 1200,
		});
		if (!res || typeof res !== "object" || !("response" in res)) {
			return fallbackEnrichment(raw, model);
		}

		const parsed =
			res?.response && typeof res.response === "object"
				? fields(res.response)
				: parseJsonLoose(asString(res?.response).trim());

		const title =
			(typeof parsed.title === "string" && parsed.title.trim()) ||
			raw.title ||
			deriveTitle(trimmed, raw.slug);

		return {
			slug: raw.slug,
			url: raw.url,
			title,
			summary:
				(typeof parsed.summary === "string" && parsed.summary.trim()) ||
				firstSentences(trimmed, 2),
			keyPoints: stringArray(parsed.keyPoints, 6),
			topics: stringArray(parsed.topics, 8).map((t) => t.toLowerCase()),
			category: typeof parsed.category === "string" ? parsed.category : null,
			content:
				(typeof parsed.content === "string" && parsed.content.trim()) ||
				trimmed,
			updatedAt: new Date().toISOString(),
			model,
		};
	} catch {
		return fallbackEnrichment(raw, model);
	}
}

/** Enrich many resources, tolerating individual failures. */
export async function enrichAll(
	ai: TextModel,
	model: string,
	raws: Array<RawResource>,
): Promise<Array<Resource>> {
	const out: Array<Resource> = [];
	for (const raw of raws) {
		out.push(await enrichResource(ai, model, raw));
	}
	return out;
}

/** Deterministic enrichment used when the model is unavailable. */
export function fallbackEnrichment(raw: RawResource, model: string): Resource {
	const trimmed = trimContent(raw.body);
	return {
		slug: raw.slug,
		url: raw.url,
		title: raw.title || deriveTitle(trimmed, raw.slug),
		summary: firstSentences(trimmed, 2),
		keyPoints: [],
		topics: [],
		category: null,
		content: trimmed,
		updatedAt: new Date().toISOString(),
		model: `${model} (fallback)`,
	};
}

function deriveTitle(text: string, slug: string): string {
	const firstLine = text.split(/[.\n]/)[0]?.trim();
	if (firstLine && firstLine.length <= 80) {
		return firstLine;
	}
	return slug
		.split(/[-_]/)
		.map((w) => w.charAt(0).toUpperCase() + w.slice(1))
		.join(" ");
}

function firstSentences(text: string, n: number): string {
	const sentences = text.split(/(?<=[.!?])\s+/).slice(0, n);
	return sentences.join(" ").trim();
}

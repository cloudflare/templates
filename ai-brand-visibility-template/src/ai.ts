// Provider envelopes vary across the models served by AI Gateway.
function isObject(value: unknown): value is object {
	return value !== null && typeof value === "object";
}

export function asList(value: unknown): Array<unknown> {
	return Array.isArray(value) ? value : [];
}

// OpenAI-compatible messages
function messageText(message: unknown) {
	if (!isObject(message)) {
		return undefined;
	}
	if (
		"content" in message &&
		typeof message.content === "string" &&
		message.content
	) {
		return message.content;
	}
	return "reasoning_content" in message &&
		typeof message.reasoning_content === "string"
		? message.reasoning_content
		: undefined;
}

function geminiText(response: object) {
	if (!("candidates" in response)) {
		return undefined;
	}
	const [candidate] = asList(response.candidates);
	if (!isObject(candidate) || !("content" in candidate)) {
		return undefined;
	}
	const { content } = candidate;
	if (!isObject(content) || !("parts" in content)) {
		return undefined;
	}
	const [part] = asList(content.parts);
	return isObject(part) && "text" in part && typeof part.text === "string"
		? part.text
		: undefined;
}

// Older citations may contain a serialized provider response.
export function citationText(r: unknown) {
	if (!isObject(r)) {
		return undefined;
	}
	if ("choices" in r) {
		const [choice] = asList(r.choices);
		if (isObject(choice) && "message" in choice) {
			const text = messageText(choice.message);
			if (text) {
				return text;
			}
		}
	}
	return (
		geminiText(r) ||
		("response" in r && typeof r.response === "string" ? r.response : undefined)
	);
}

export function extractAIText(r: unknown): string {
	if (!isObject(r)) {
		return String(r);
	}
	// Workers AI
	if ("response" in r && typeof r.response === "string") {
		return r.response;
	}
	if ("choices" in r) {
		for (const choice of asList(r.choices)) {
			if (!isObject(choice)) {
				continue;
			}
			const msg =
				("message" in choice ? choice.message : undefined) ??
				("delta" in choice ? choice.delta : undefined);
			const text = messageText(msg);
			if (text) {
				return text;
			}
		}
	}
	const part = geminiText(r);
	if (part) {
		return part;
	}
	// Anthropic messages
	if ("content" in r) {
		for (const block of asList(r.content)) {
			if (
				isObject(block) &&
				"type" in block &&
				block.type === "text" &&
				"text" in block &&
				typeof block.text === "string" &&
				block.text
			) {
				return block.text;
			}
		}
	}
	// Last resort: regex content extraction
	const s = JSON.stringify(r);
	const m = s.match(/"(?:content|text)"\s*:\s*"((?:[^"\\]|\\.)*)"/);
	if (m) {
		return m[1]
			.replaceAll(String.raw`\n`, "\n")
			.replaceAll(String.raw`\"`, '"');
	}
	return s;
}

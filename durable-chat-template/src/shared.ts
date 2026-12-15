export type ChatMessage = {
	id: string;
	content: string;
	user: string;
	role: "user" | "assistant";
};

export type Message =
	| {
			type: "add";
			id: string;
			content: string;
			user: string;
			role: "user" | "assistant";
	  }
	| {
			type: "update";
			id: string;
			content: string;
			user: string;
			role: "user" | "assistant";
	  }
	| {
			type: "all";
			messages: Array<ChatMessage>;
	  };

function isChatMessage(input: unknown): input is ChatMessage {
	return (
		input !== null &&
		typeof input === "object" &&
		"id" in input &&
		typeof input.id === "string" &&
		"content" in input &&
		typeof input.content === "string" &&
		"user" in input &&
		typeof input.user === "string" &&
		"role" in input &&
		(input.role === "user" || input.role === "assistant")
	);
}

export function parseMessage(data: unknown): Message | undefined {
	if (typeof data !== "string") {
		return;
	}
	let input: unknown;
	try {
		input = JSON.parse(data);
	} catch {
		return;
	}
	if (!input || typeof input !== "object" || !("type" in input)) {
		return;
	}
	if (
		input.type === "all" &&
		"messages" in input &&
		Array.isArray(input.messages) &&
		input.messages.every(isChatMessage)
	) {
		return { type: input.type, messages: input.messages };
	}
	if (
		(input.type === "add" || input.type === "update") &&
		isChatMessage(input)
	) {
		return { ...input, type: input.type };
	}
}

export const names = [
	"Alice",
	"Bob",
	"Charlie",
	"David",
	"Eve",
	"Frank",
	"Grace",
	"Heidi",
	"Ivan",
	"Judy",
	"Kevin",
	"Linda",
	"Mallory",
	"Nancy",
	"Oscar",
	"Peggy",
	"Quentin",
	"Randy",
	"Steve",
	"Trent",
	"Ursula",
	"Victor",
	"Walter",
	"Xavier",
	"Yvonne",
	"Zoe",
];

import { McpAgent } from "agents/mcp";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { generateMode } from "./ask/types";
import { handleDefault } from "./ask";

export class NLWebMcp extends McpAgent<Env> {
	server = new McpServer({ name: "Search Agent", version: "1.0.0" });

	async init() {
		this.server.tool(
			"ask",
			"Search and retrieve information based on a query.",
			{
				query: z.string(),
				// sites: z.array(z.string()).optional(),
				generate_mode: generateMode.optional().default("list"),
			},
			async ({ query, generate_mode }) => {
				const ragId = this.props?.ragId;
				if (!ragId || typeof ragId !== "string") {
					return {
						content: [{ type: "text", text: "Missing rag id" }],
						isError: true,
					};
				}

				const res = await handleDefault(
					this.env.AI.autorag(ragId),
					{ query, generate_mode },
					this.env,
				);
				const parsed = await res.json();

				if (res.status === 400) {
					return {
						content: [{ type: "text", text: JSON.stringify(parsed) }],
						isError: true,
					};
				}
				return {
					content: [{ type: "text", text: JSON.stringify(parsed) }],
				};
			},
		);
	}
}

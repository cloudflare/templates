import { z } from "zod";
import markdown from "markdown-to-text";
import { decontextualize, decontextualizeStreaming } from "./decontextualize";
import { errorMessage, StreamingWrapper } from "./stream-wrapper";
import { askParams } from "./types";
import type { ResultBatch, MessageResponse, Params } from "./types";
import { summarize, summarizeStreaming } from "./summarize";

// mode : list, summarize, generate, none
export const handleAsk = async (
	request: Request,
	env: Env,
	ragId: string,
	ctx: ExecutionContext,
) => {
	const url = new URL(request.url);
	let params = askParams.parse(Object.fromEntries(url.searchParams));

	if (request.method === "POST") {
		try {
			const contentType = request.headers.get("content-type") || "";
			if (contentType.includes("application/json")) {
				params = askParams.parse(await request.json());
			} else if (contentType.includes("application/x-www-form-urlencoded")) {
				const formData = await request.formData();
				params = askParams.parse(Object.fromEntries(formData));
			}
		} catch (error) {
			console.warn(`Failed to parse POST body: ${errorMessage(error)}`);
		}
	}

	const rag = env.AI.autorag(ragId);

	if (
		params.streaming !== "false" ||
		request.headers.get("accept") === "text/event-stream"
	) {
		return handleStreaming(rag, params, env, ctx);
	}

	return await handleDefault(rag, params, env);
};

const joinChunks = (
	item: Awaited<ReturnType<AutoRAG["search"]>>["data"][0],
) => {
	return item.content.reduce((acc, curr) => {
		return acc + curr.text;
	}, " ");
};

export const handleDefault = async (rag: AutoRAG, params: Params, env: Env) => {
	if (params.query) {
		const decontextualizedQuery = await decontextualize({
			query: params.query,
			prev: params.prev,
			ai: env.AI,
		});

		const res = await rag.search({
			query: decontextualizedQuery,
		});

		const results = res.data.map((item) => ({
			name: item.filename,
			url: item.filename,
			site: item.filename,
			siteUrl: item.filename,
			score: item.score,
			description: markdown(joinChunks(item))
				.replaceAll(/[\r\n]{2,}/g, "")
				.slice(0, 420),
		}));

		return Response.json({
			api_version: "0.0.1",
			license: {
				message:
					"This data is provided under MIT License. See https://opensource.org/license/mit for details.",
			},
			data_retention: {
				message: "Data provided may be retained for up to 1 day.",
			},
			results,
			...((params.generate_mode === "summarize" && {
				summary: {
					message: await summarize({
						query: params.query,
						answers: results,
						ai: env.AI,
					}),
				},
			}) ||
				{}),
		});
	}

	return Response.json(
		{
			message_type: "error",
			message: "No query provided",
		} satisfies MessageResponse,
		{
			status: 400,
		},
	);
};

// Some search results include nested file metadata, others only scalar attributes.
const fileMetadata = z
	.object({
		title: z.string().optional().catch(undefined),
		description: z.string().optional().catch(undefined),
		image: z.unknown().optional(),
	})
	.catch({});

const handleStreaming = async (
	rag: AutoRAG,
	params: Params,
	env: Env,
	ctx: ExecutionContext,
) => {
	const { readable, writable } = new TransformStream<Uint8Array, Uint8Array>();
	const wrapper = new StreamingWrapper(writable);

	const streamLogic = async () => {
		try {
			// Your commented-out startup messages can go here
			// await wrapper.writeStream({ message_type: 'api_version', ... });

			await wrapper.writeStream({
				message_type: "api_version",
				api_version: "0.0.1",
			});
			// await wrapper.writeStream({
			// 	message_type: "license",
			// 	content:
			// 		"This data is provided under MIT License. See https://opensource.org/license/mit for details.",
			// });

			await wrapper.writeStream({
				message_type: "data_retention",
				content: "Data provided may be retained for up to 1 day.",
			});

			if (params.query) {
				const decontextualizedQuery = await decontextualizeStreaming({
					query: params.query,
					prev: params.prev,
					ai: env.AI,
					stream: wrapper,
				});

				try {
					const res = await rag.search({
						query: decontextualizedQuery,
					});

					const result: ResultBatch = {
						message_type: "result_batch",
						results: res.data.map((item) => {
							const file = fileMetadata.parse(item.attributes?.file);
							const description = markdown(joinChunks(item))
								.replaceAll("\n", " ")
								.slice(0, 420);
							return {
								name: item.filename,
								url: item.filename,
								site: item.filename,
								siteUrl: item.filename,
								score: item.score,
								description,
								schema_object: {
									"@context": "http://schema.org/",
									"@type": "ProductGroup",
									"@id": "#social-preview",
									name: file.title || "Social Preview",
									brand: {
										"@type": "Brand",
										name: "Cloudflare",
									},
									description: file.description || description,
									image: file.image,
								},
							};
						}),
					};

					if (params.generate_mode === "summarize") {
						await summarizeStreaming({
							query: params.query,
							ai: env.AI,
							stream: wrapper,
							answers: result.results,
						});
					}

					await wrapper.writeStream(result);
				} catch (error) {
					await wrapper.writeError(error);
				}

				// You can add other messages here, like a summary if needed.
			} else {
				// Handle the case where no query is provided
				await wrapper.writeStream({
					message_type: "error",
					message: "No query provided",
				} satisfies MessageResponse);
			}

			// Signal that the stream is complete
			await wrapper.writeStream({
				message_type: "complete",
			});
		} catch (error) {
			console.error("Error during streaming:", error);
			await wrapper.writeError(error);
		} finally {
			// CRITICAL: Always close the writer to end the stream.
			await wrapper.close();
		}
	};

	// Tell the Cloudflare runtime to wait for the streaming logic to complete.
	ctx.waitUntil(streamLogic());

	return new Response(readable, {
		status: 200,
		headers: {
			"Content-Type": "text/event-stream",
			"Cache-Control": "no-cache",
			Connection: "keep-alive",
		},
	});
};

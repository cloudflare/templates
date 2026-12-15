import { env } from "cloudflare:workers";
import { beforeEach, describe, expect, it } from "vite-plus/test";
import { D1QB } from "workers-qb";
import {
	CreateProject,
	GetProjectByCustomHostname,
	GetProjectBySubdomain,
	Initialize,
} from "../src/db";

const project = {
	id: "project-1",
	name: "Example",
	subdomain: "example",
	custom_hostname: "example.com",
	script_content: "",
	created_on: "2025-01-01",
	modified_on: "2025-01-01",
};

describe("Project lookups", () => {
	const db = new D1QB(env.DB);
	const query = { tableName: "projects", fields: "*" };

	beforeEach(async () => {
		await Initialize(db);
	});

	it("returns null when fetchOne has no rows", async () => {
		await expect(db.fetchOne(query)).resolves.toMatchObject({ results: [] });
		await expect(
			GetProjectBySubdomain(db, project.subdomain),
		).resolves.toBeNull();
		await expect(
			GetProjectByCustomHostname(db, project.custom_hostname),
		).resolves.toBeNull();
	});

	it("unwraps the single row for both lookup keys", async () => {
		await CreateProject(db, project);
		await expect(db.fetchOne(query)).resolves.toMatchObject({
			results: [project],
		});
		await expect(GetProjectBySubdomain(db, project.subdomain)).resolves.toEqual(
			project,
		);
		await expect(
			GetProjectByCustomHostname(db, project.custom_hostname),
		).resolves.toEqual(project);
	});
});

// Copyright (c) 2022 Cloudflare, Inc.
// Licensed under the APACHE LICENSE, VERSION 2.0 license found in the LICENSE file or at http://www.apache.org/licenses/LICENSE-2.0

import type { D1QB } from "workers-qb";
import type { Project } from "./types";

export async function Initialize(db: D1QB) {
	const tables: Array<{ name: string; schema: string }> = [
		{
			name: "projects",
			schema:
				"id TEXT PRIMARY KEY, name TEXT NOT NULL, subdomain TEXT UNIQUE NOT NULL, custom_hostname TEXT, script_content TEXT NOT NULL, created_on TEXT NOT NULL, modified_on TEXT NOT NULL",
		},
	];

	for (const table of tables) {
		await db.dropTable({
			tableName: table.name,
			ifExists: true,
		});
	}
	for (const table of tables) {
		await db.createTable({
			tableName: table.name,
			schema: table.schema,
			ifNotExists: true,
		});
	}
}

// workers-qb 0.1.1 uses D1 all() even for fetchOne (with LIMIT 1).
// Its return type is untyped, so narrow the rows before using them.
function hasRows(result: unknown): result is Pick<D1Result, "results"> {
	return (
		typeof result === "object" &&
		result !== null &&
		"results" in result &&
		Array.isArray(result.results)
	);
}

export function queryResult(result: unknown) {
	if (!hasRows(result)) {
		throw new TypeError("Unexpected D1 query result");
	}
	return result;
}

function isProject(row: unknown): row is Project {
	return (
		typeof row === "object" &&
		row !== null &&
		"id" in row &&
		typeof row.id === "string" &&
		"name" in row &&
		typeof row.name === "string" &&
		"subdomain" in row &&
		typeof row.subdomain === "string" &&
		(!("custom_hostname" in row) ||
			row.custom_hostname === null ||
			typeof row.custom_hostname === "string") &&
		"script_content" in row &&
		typeof row.script_content === "string" &&
		"created_on" in row &&
		typeof row.created_on === "string" &&
		"modified_on" in row &&
		typeof row.modified_on === "string"
	);
}

function projectRows(result: unknown): Array<Project> {
	const rows = queryResult(result).results;
	if (!rows.every(isProject)) {
		throw new TypeError("Unexpected project row");
	}
	return rows;
}

export async function CreateProject(db: D1QB, project: Project) {
	// Convert undefined to null for database
	const dbProject = {
		...project,
		custom_hostname: project.custom_hostname || null,
	};

	const result: unknown = await db.insert({
		tableName: "projects",
		data: dbProject,
	});
	return queryResult(result);
}

export async function GetProjectBySubdomain(
	db: D1QB,
	subdomain: string,
): Promise<Project | null> {
	const result: unknown = await db.fetchOne({
		tableName: "projects",
		fields: "*",
		where: {
			conditions: "projects.subdomain IS ?",
			params: [subdomain],
		},
	});
	return projectRows(result)[0] ?? null;
}

export async function GetProjectByCustomHostname(
	db: D1QB,
	hostname: string,
): Promise<Project | null> {
	const result: unknown = await db.fetchOne({
		tableName: "projects",
		fields: "*",
		where: {
			conditions: "projects.custom_hostname IS ?",
			params: [hostname],
		},
	});
	return projectRows(result)[0] ?? null;
}

export async function GetAllProjects(db: D1QB): Promise<Array<Project>> {
	const result: unknown = await db.fetchAll({
		tableName: "projects",
		fields: "*",
	});
	return projectRows(result);
}

export async function UpdateProject(
	db: D1QB,
	projectId: string,
	updates: Partial<Project>,
) {
	const result: unknown = await db.update({
		tableName: "projects",
		data: updates,
		where: {
			conditions: "projects.id IS ?",
			params: [projectId],
		},
	});
	return queryResult(result);
}

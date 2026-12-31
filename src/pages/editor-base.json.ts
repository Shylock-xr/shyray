import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { getCollection, type CollectionEntry } from "astro:content";
import { parseFrontmatter } from "astro/markdown";
import { collectionDateSort } from "@/utils/date";
import profile from "../../content/site.json";

export const prerender = true;

function documentRow(id: string, title: string, description = "", labels: string[] = [],
	body = "", publishDate = "") {
	const fields = { id, title, description, labels, body: body.replace(/\r\n?/g, "\n"), publishDate };
	const hash = createHash("sha256").update(JSON.stringify(fields)).digest("hex");
	return { ...fields, original: true, draft: false, modified: "", revision: "base-" + hash };
}

type Entry = CollectionEntry<"post" | "note" | "project">;

async function published(entry: Entry) {
	if ("publishDate" in entry.data && entry.data.publishDate.getTime() > Date.now()) return false;
	if (entry.collection === "post") return !entry.data.draft;

	// The note and project schemas strip undeclared frontmatter, including draft.
	if (!entry.filePath) return false;
	const { frontmatter } = parseFrontmatter(await readFile(entry.filePath, "utf8"));
	return frontmatter.draft === undefined || frontmatter.draft === false;
}

export async function GET() {
	const [posts, notes, projects] = await Promise.all([
		getCollection("post"), getCollection("note"), getCollection("project"),
	]);
	const rows: Record<string, ReturnType<typeof documentRow>> = {};
	for (const entry of [
		...posts.sort(collectionDateSort),
		...notes.sort(collectionDateSort),
		...projects.sort((a, b) => a.data.order - b.data.order),
	]) {
		if (!(await published(entry))) continue;
		const id = entry.collection + "s/" + entry.id;
		const { data } = entry;
		const labels = "tags" in data ? data.tags : "stack" in data ? data.stack : [];
		const date = "publishDate" in data ? data.publishDate.toISOString() : "";
		rows[id] = documentRow(id, data.title, data.description, labels, entry.body, date);
	}
	rows["profile/about"] = documentRow("profile/about", profile.author, profile.about);
	return Response.json(rows);
}

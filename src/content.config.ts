import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

function removeDupsAndLowerCase(array: string[]) {
	return [...new Set(array.map((str) => str.toLowerCase()))];
}

const titleSchema = z.string().min(1).max(150);

const baseSchema = z.object({
	title: titleSchema,
});

const post = defineCollection({
	loader: glob({ base: "./content/posts", pattern: "**/*.{md,mdx}" }),
	schema: ({ image }) =>
		baseSchema.extend({
			description: z.string(),
			coverImage: z
				.object({
					alt: z.string(),
					src: image(),
				})
				.optional(),
			draft: z.boolean().default(false),
			ogImage: z.string().optional(),
			tags: z.array(z.string()).default([]).transform(removeDupsAndLowerCase),
			publishDate: z.coerce.date(),
			updatedDate: z
				.string()
				.optional()
				.transform((str) => (str ? new Date(str) : undefined)),
			pinned: z.boolean().default(false),
			experiment: z.enum(["rsi", "cache", "latency", "draft"]).optional(),
			seriesOrder: z.number().int().positive().optional(),
		}),
});


const note = defineCollection({
    loader: glob({ base: "./content/notes", pattern: "**/*.{md,mdx}" }),
    schema: baseSchema.extend({
        description: z.string().optional(),
        publishDate: z.coerce.date(),
    }),
});

const project = defineCollection({
    loader: glob({ base: "./content/projects", pattern: "**/*.{md,mdx}" }),
    schema: baseSchema.extend({
        description: z.string(),
        stack: z.array(z.string()).default([]),
        repo: z.string().regex(/^https:\/\/[^ ]+$/).optional(),
        demo: z.string().regex(/^https:\/\/[^ ]+$/).optional(),
        order: z.number().default(100),
    }),
});

const tag = defineCollection({
	loader: glob({ base: "./content/tags", pattern: "**/*.{md,mdx}" }),
	schema: z.object({
		title: titleSchema.optional(),
		description: z.string().optional(),
	}),
});

export const collections = { post, note, tag, project };

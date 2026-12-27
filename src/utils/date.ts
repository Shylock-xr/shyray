import type { CollectionEntry } from "astro:content";
import { siteConfig } from "@/site.config";

export function getFormattedDate(
	date: Date | undefined,
	options?: Intl.DateTimeFormatOptions,
): string {
	if (date === undefined) {
		return "Invalid Date";
	}

	return new Intl.DateTimeFormat(siteConfig.lang, {
		...(siteConfig.date.options as Intl.DateTimeFormatOptions),
		...options,
	}).format(date);
}

export function collectionDateSort(
	a: CollectionEntry<"post" | "note">,
	b: CollectionEntry<"post" | "note">,
) {
	const rank = (entry: CollectionEntry<"post" | "note">) =>
		("seriesOrder" in entry.data && entry.data.seriesOrder) || Number.MAX_SAFE_INTEGER;
	return b.data.publishDate.getTime() - a.data.publishDate.getTime() || rank(a) - rank(b);
}

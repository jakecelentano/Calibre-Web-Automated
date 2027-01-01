// A book's description is the publisher's blurb, followed by editorial reviews and quote
// blocks (calibre's comments carry them after a heading: <h3>Review</h3>, <h3>Notable
// Quotes</h3>, …). The blurb is what a shop shows; the rest can give the story away, so it
// stays behind a toggle (see BookDescription.svelte).

/** Where the reviews start: the first heading in the description. */
const HEADING = /<h[1-4][\s>]/i;

export interface DescriptionParts {
	/** The publisher's blurb: everything before the first heading. */
	blurb: string;
	/** Reviews, quotes and the rest after it; '' when the description has none. */
	more: string;
}

export function splitDescription(html: string | null | undefined): DescriptionParts {
	const text = html ?? '';
	const at = text.search(HEADING);
	if (at < 0) return { blurb: text, more: '' };
	const blurb = text.slice(0, at).trim();
	// A description that opens with a heading has no blurb to stand on its own.
	if (!blurb) return { blurb: text, more: '' };
	return { blurb, more: text.slice(at).trim() };
}

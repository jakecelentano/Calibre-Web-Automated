<script lang="ts">
	// The publisher's blurb first; the editorial reviews and quote blocks that follow it in
	// calibre's comments stay behind "More" because they can give the story away. A book
	// marked finished shows all of it straight away.
	import { splitDescription } from '$lib/book/description';

	let {
		html,
		finished = false,
		class: textClass = 'text-[1.08rem] leading-[1.75] text-fg/85'
	}: { html: string | null; finished?: boolean; class?: string } = $props();

	const parts = $derived(splitDescription(html));
	/** null follows the book: finished shows everything until asked otherwise. */
	let opened = $state<boolean | null>(null);
	const open = $derived(opened ?? finished);
</script>

{#if parts.blurb}
	<!-- Sanitized server-side by clean_html.clean_string. -->
	<div class="prose-book {textClass}">{@html parts.blurb}</div>
{/if}

{#if parts.more}
	{#if open}
		{#if !finished}
			<p class="mt-6 text-xs text-subtle">Reviews and quotes from the publisher's metadata — they may give the story away.</p>
		{/if}
		<!-- Sanitized server-side by clean_html.clean_string. -->
		<div class="prose-book {textClass}">{@html parts.more}</div>
	{/if}
	<button type="button" class="mt-2 min-h-11 text-accent hover:underline" aria-expanded={open} onclick={() => (opened = !open)}>
		{open ? 'Show less' : 'More — full description & reviews'}
	</button>
{/if}

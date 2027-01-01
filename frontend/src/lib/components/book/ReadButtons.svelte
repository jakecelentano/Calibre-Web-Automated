<script lang="ts">
	import { base } from '$app/paths';
	import { actions, AUDIO, readHref, type BookDetail, type ReadStatus } from '$api';
	import Icon from '$lib/components/Icon.svelte';
	import SendToEreader from '$lib/components/book/SendToEreader.svelte';
	import { formatBytes } from '$lib/format';
	import { session } from '$lib/state/session.svelte';

	let {
		book,
		readable,
		canRead,
		canDownload,
		readStatus,
		row = false
	}: { book: BookDetail; readable: BookDetail['formats']; canRead: boolean; canDownload: boolean; readStatus: ReadStatus; row?: boolean } =
		$props();

	// "Send to eReader" emails a file, so it is only worth a button when mail is set up and
	// the account has an e-reader address (GET /ereaders says both). Without them the Send
	// to device shelf — in Shelves, on this page — is the way a book reaches a device.
	let ereaderReady = $state(false);
	const canSend = $derived(session.loggedIn && session.can('download') && book.formats.length > 0 && ereaderReady);
	let sendOpen = $state(false);
	let sendBox = $state<HTMLElement>();

	$effect(() => {
		if (!session.loggedIn || !session.can('download') || !book.formats.length) return;
		const id = book.id;
		let live = true;
		actions
			.ereaders(id)
			.then((r) => {
				if (live) ereaderReady = r.mail_configured && r.emails.length > 0 && (r.formats?.length ?? 0) > 0;
			})
			.catch(() => {
				if (live) ereaderReady = false;
			});
		return () => {
			live = false;
		};
	});

	// Close the send panel on Escape or a click outside it.
	$effect(() => {
		if (!sendOpen) return;
		const onKey = (e: KeyboardEvent) => e.key === 'Escape' && (sendOpen = false);
		const onClick = (e: MouseEvent) => sendBox && !sendBox.contains(e.target as Node) && (sendOpen = false);
		window.addEventListener('keydown', onKey);
		window.addEventListener('click', onClick, true);
		return () => {
			window.removeEventListener('keydown', onKey);
			window.removeEventListener('click', onClick, true);
		};
	});
</script>

<div class={row ? 'flex flex-wrap items-center gap-2.5' : 'flex flex-col gap-2'}>
	{#if canRead}
		<a class="btn-primary {row ? 'min-h-11 px-6' : 'min-h-12 w-full text-base'}" href={readHref(book.id, readable[0], base)}>
			<Icon name="book_open" size={17} />{#if AUDIO.has(readable[0].format.toUpperCase())}{readStatus === 'in_progress' ? 'Keep listening' : 'Listen'}{:else}{readStatus === 'in_progress' ? 'Keep reading' : 'Read##the button that opens the book'}{/if}{readable.length > 1 ? ` ${readable[0].format}` : ''}
		</a>
	{/if}
	{#if canDownload}
		{#each book.formats as f (f.format)}
			<a class="btn-brass {row ? 'min-h-11 px-4' : 'min-h-12 w-full justify-between'}" href={f.download_url} download>
				<span class="flex items-center gap-2"><Icon name="download" size={16} />Download {f.format}</span>
				<span class="text-xs text-subtle">{formatBytes(f.size_bytes)}</span>
			</a>
		{/each}
	{/if}
	{#if canSend}
		<div class={row ? 'relative' : 'flex flex-col'} bind:this={sendBox}>
			<button type="button" class="btn-brass {row ? 'min-h-11 px-4' : 'w-full justify-start'}" aria-expanded={sendOpen} onclick={() => (sendOpen = !sendOpen)}>
				<Icon name="monitor" size={16} />Send to eReader
			</button>
			{#if sendOpen}
				<div
					class="rounded-xl border border-line bg-surface p-4 shadow-card {row ? 'absolute top-full left-0 z-30 mt-2 w-80' : 'mt-2 min-w-0'}"
					role="dialog"
					aria-label="Send to eReader"
				>
					<SendToEreader {book} autoload />
				</div>
			{/if}
		</div>
	{/if}
</div>

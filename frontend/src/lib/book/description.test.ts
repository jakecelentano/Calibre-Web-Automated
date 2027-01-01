import { describe, expect, it } from 'vitest';
import { splitDescription } from './description';

describe('splitDescription', () => {
	it('keeps the publisher blurb and moves the reviews after the first heading', () => {
		const html = '<p>A blurb.</p><h3>Review</h3><p>A long editorial review.</p>';
		expect(splitDescription(html)).toEqual({
			blurb: '<p>A blurb.</p>',
			more: '<h3>Review</h3><p>A long editorial review.</p>'
		});
	});

	it('splits on the first heading of any level', () => {
		expect(splitDescription('<p>Blurb</p><h4>Notable Quotes</h4><p>Quote</p>')).toEqual({
			blurb: '<p>Blurb</p>',
			more: '<h4>Notable Quotes</h4><p>Quote</p>'
		});
	});

	it('a description with no heading is all blurb', () => {
		expect(splitDescription('<p>A blurb.</p><p>Still the blurb.</p>')).toEqual({
			blurb: '<p>A blurb.</p><p>Still the blurb.</p>',
			more: ''
		});
	});

	it('keeps the whole text when it opens with a heading', () => {
		const html = '<h3>Review</h3><p>No blurb before it.</p>';
		expect(splitDescription(html)).toEqual({ blurb: html, more: '' });
	});

	it('handles nothing at all', () => {
		expect(splitDescription(null)).toEqual({ blurb: '', more: '' });
		expect(splitDescription(undefined)).toEqual({ blurb: '', more: '' });
		expect(splitDescription('')).toEqual({ blurb: '', more: '' });
	});
});

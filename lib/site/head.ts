/** `<head>` tags a page can only know in the browser (a blog post read from
 *  the API). Each tag is updated in place or added; the function returned
 *  puts the head back as it was, for when the page is left. */

export type HeadTag =
	| { meta: string; content: string }
	| { link: string; href: string }
	| { jsonLd: string };

interface Spec {
	selector: string;
	tag: string;
	/** The attributes that identify the element. */
	key: Record<string, string>;
	get: (el: Element) => string | null;
	set: (el: Element, value: string) => void;
	value: string;
}

function spec(t: HeadTag): Spec {
	if ("meta" in t) {
		// og:* tags are `property`, the rest `name`.
		const attr = t.meta.startsWith("og:") ? "property" : "name";
		return {
			selector: `meta[${attr}="${t.meta}"]`,
			tag: "meta",
			key: { [attr]: t.meta },
			get: (el) => el.getAttribute("content"),
			set: (el, v) => el.setAttribute("content", v),
			value: t.content,
		};
	}
	if ("link" in t) {
		return {
			selector: `link[rel="${t.link}"]`,
			tag: "link",
			key: { rel: t.link },
			get: (el) => el.getAttribute("href"),
			set: (el, v) => el.setAttribute("href", v),
			value: t.href,
		};
	}
	return {
		selector: 'script[type="application/ld+json"][data-runtime]',
		tag: "script",
		key: { type: "application/ld+json", "data-runtime": "" },
		get: (el) => el.textContent,
		set: (el, v) => (el.textContent = v),
		value: t.jsonLd,
	};
}

export function applyHeadTags(tags: HeadTag[]): () => void {
	const undo: (() => void)[] = [];
	for (const s of tags.map(spec)) {
		let el = document.head.querySelector(s.selector);
		if (el) {
			const found = el;
			const before = s.get(found);
			undo.push(() => (before === null ? found.remove() : s.set(found, before)));
		} else {
			el = document.createElement(s.tag);
			for (const [k, v] of Object.entries(s.key)) el.setAttribute(k, v);
			document.head.append(el);
			const added = el;
			undo.push(() => added.remove());
		}
		s.set(el, s.value);
	}
	return () => undo.reverse().forEach((f) => f());
}

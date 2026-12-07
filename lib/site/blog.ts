import { Marked } from "marked";

/** The blog's posts, written in the Mealgro console and read from the API in
 *  the browser (`GET /v1/site/blog`, `GET /v1/site/blog/<slug>`), so a post
 *  is on the site as soon as it is published, with no rebuild. */

export interface BlogPostSummary {
	id: string;
	slug: string;
	title: string;
	summary: string;
	cover_url: string | null;
	tags: string[];
	status: "draft" | "published";
	published_at: string | null;
	updated_at: string;
	author_name: string;
	reading_minutes: number;
}

export interface BlogPost extends BlogPostSummary {
	/** Markdown. */
	body: string;
}

/** Same base as lib/portal/http.ts: in development the dev server proxies
 *  `/api` to the local API (see vite.config.ts). */
const apiBase = () => (import.meta.env.DEV ? "/api/v1" : "https://api.mealgro.com/v1");

/** What a read came back with: the data, "missing" for a 404, or "error"
 *  when the API couldn't be reached or answered otherwise. */
export type Read<T> = { ok: true; data: T } | { ok: false; reason: "missing" | "error" };

async function read<T>(path: string): Promise<Read<T>> {
	try {
		const res = await fetch(`${apiBase()}${path}`, { headers: { Accept: "application/json" } });
		if (res.status === 404) return { ok: false, reason: "missing" };
		if (!res.ok) return { ok: false, reason: "error" };
		const body = (await res.json()) as { status: string; data?: T; error?: { name?: string } };
		if (body.status === "success" && body.data !== undefined) return { ok: true, data: body.data };
		// The API answers a missing post with HTTP 200 and this error name.
		return { ok: false, reason: body.error?.name === "BlogErrorNotFound" ? "missing" : "error" };
	} catch {
		return { ok: false, reason: "error" };
	}
}

/** Published posts, newest first. */
export const fetchPosts = () => read<BlogPostSummary[]>("/site/blog");

export const fetchPost = (slug: string) => read<BlogPost>(`/site/blog/${encodeURIComponent(slug)}`);

const escapeHtml = (s: string) =>
	s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Posts are Markdown from our API. Raw HTML in it is shown as text, never
 *  run; links and pictures only from safe addresses. The console's preview
 *  renders the same way. */
const md = new Marked({
	gfm: true,
	renderer: {
		html: ({ text }) => escapeHtml(text),
		link({ href, title, tokens }) {
			const text = this.parser.parseInline(tokens);
			if (!/^(https?:|mailto:|\/|#)/i.test(href)) return text;
			const t = title ? ` title="${escapeHtml(title)}"` : "";
			const external = /^https?:/i.test(href) && !/^https:\/\/(www\.)?mealgro\.com/i.test(href);
			return `<a href="${escapeHtml(href)}"${t}${external ? ' target="_blank" rel="noopener"' : ""}>${text}</a>`;
		},
		image({ href, title, text }) {
			if (!/^https:\/\//i.test(href)) return escapeHtml(text);
			const t = title ? ` title="${escapeHtml(title)}"` : "";
			return `<img src="${escapeHtml(href)}" alt="${escapeHtml(text)}"${t} loading="lazy" decoding="async" />`;
		},
	},
});

export const renderPost = (src: string) => md.parse(src, { async: false }) as string;

export const postDate = (iso: string | null) =>
	iso ? new Date(iso).toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric" }) : "";

export const SITE = "https://mealgro.com";

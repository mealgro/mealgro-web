import { Marked } from "marked";

/** The blog's posts, written in the Mealgro console. The site is static: posts
 *  are read from the API when the site is built (`GET /v1/site/blog`), and a
 *  scheduled build (.github/workflows/site-content.yml) rebuilds it when they
 *  change. */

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

/** Where the build reads posts from. `MEALGRO_API` overrides (a staging API);
 *  a development build reads the local API. */
export function apiBase(): string {
	const override = typeof process !== "undefined" ? process.env.MEALGRO_API : undefined;
	if (override) return override.replace(/\/$/, "");
	return import.meta.env.DEV ? "http://api.mealgro.local:5801/v1" : "https://api.mealgro.com/v1";
}

async function read<T>(path: string): Promise<T | null> {
	try {
		const res = await fetch(`${apiBase()}${path}`, { headers: { Accept: "application/json" } });
		if (!res.ok) return null;
		const body = (await res.json()) as { status: string; data?: T };
		return body.status === "success" && body.data !== undefined ? body.data : null;
	} catch (err) {
		console.warn(`[blog] ${path} not read: ${err instanceof Error ? err.message : String(err)}`);
		return null;
	}
}

/** Published posts, newest first; none when the API can't be reached, so a
 *  build never fails on it. */
export const fetchPosts = async () => (await read<BlogPostSummary[]>("/site/blog")) ?? [];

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

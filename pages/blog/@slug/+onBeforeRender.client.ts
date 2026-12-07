// Reads the post from the API in the browser, on the first load and on every
// navigation to a post. The slug comes from the URL, not `routeParams`: the
// page is the `/blog/_` placeholder served for every slug.
import type { PageContextClient } from "vike/types";
import { fetchPost, fetchPosts, renderPost, type BlogPostSummary } from "../../../lib/site/blog";

export type Data =
	| { state: "ok"; post: BlogPostSummary; html: string; others: BlogPostSummary[] }
	| { state: "missing" | "error"; slug: string };

export async function onBeforeRender(pageContext: PageContextClient) {
	const last = pageContext.urlPathname.split("/").filter(Boolean).at(-1) ?? "";
	let slug = last;
	try {
		slug = decodeURIComponent(last);
	} catch {
		// A malformed escape: look it up as typed.
	}
	const [post, list] = await Promise.all([fetchPost(slug), fetchPosts()]);
	let data: Data;
	if (post.ok) {
		// The text goes to the page as HTML only, not twice.
		const { body, ...summary } = post.data;
		const others = list.ok ? list.data.filter((p) => p.slug !== summary.slug).slice(0, 3) : [];
		data = { state: "ok", post: summary, html: renderPost(body), others };
	} else {
		data = { state: post.reason, slug };
	}
	return { pageContext: { data } };
}

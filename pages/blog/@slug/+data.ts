import type { PageContextServer } from "vike/types";
import { render } from "vike/abort";
import { fetchPost, fetchPosts, renderPost } from "../../../lib/site/blog";

export async function data(pageContext: PageContextServer) {
	const slug = pageContext.routeParams.slug ?? "";
	const post = await fetchPost(slug);
	if (!post) throw render(404, "No such post");
	const others = (await fetchPosts()).filter((p) => p.slug !== slug).slice(0, 3);
	// The text goes to the page as HTML only, not twice.
	const { body, ...summary } = post;
	return { post: summary, html: renderPost(body), others };
}

export type Data = Awaited<ReturnType<typeof data>>;

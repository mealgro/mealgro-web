// Read when the site is built (it is prerendered), not in the browser.
import { fetchPosts } from "../../lib/site/blog";

export async function data() {
	return { posts: await fetchPosts() };
}

export type Data = Awaited<ReturnType<typeof data>>;

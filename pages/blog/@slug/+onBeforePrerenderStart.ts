// A page for every published post, read when the site is built. A post
// published later appears at the next build (see site-content.yml).
import { fetchPosts } from "../../../lib/site/blog";

export async function onBeforePrerenderStart() {
	const posts = await fetchPosts();
	return posts.map((p) => `/blog/${p.slug}`);
}

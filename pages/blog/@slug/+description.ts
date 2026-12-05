import type { PageContext } from "vike/types";
import type { Data } from "./+data";

export default function description(pageContext: PageContext<Data>) {
	const post = pageContext.data?.post;
	return post ? post.summary || `${post.title}, on the Mealgro blog.` : "The Mealgro blog";
}

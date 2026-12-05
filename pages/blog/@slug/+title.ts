import type { PageContext } from "vike/types";
import type { Data } from "./+data";

export default function title(pageContext: PageContext<Data>) {
	const post = pageContext.data?.post;
	return post ? `${post.title} — Mealgro blog` : "Mealgro blog";
}

import type { PageContext } from "vike/types";
import type { Data } from "./+data";

export default function image(pageContext: PageContext<Data>) {
	return pageContext.data?.post.cover_url ?? null;
}

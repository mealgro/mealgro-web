import type { Config } from "vike/types";

// Rendered in the browser only: the post is read from the API by
// +onBeforeRender.client.ts, and one placeholder page (`/blog/_`) is served
// for every `/blog/<slug>` by the rewrites in firebase.json. The title and
// the post's other head tags are set by +Page.vue once the post is read.
export default {
	ssr: false,
	title: "The Mealgro blog",
	description: "Stories from Mealgro: the kitchens and vendors on it, what Lagos is eating, and what's new in the app.",
} satisfies Config;

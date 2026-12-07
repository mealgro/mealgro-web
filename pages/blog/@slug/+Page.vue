<!-- One blog post: red opening band with the title, the cover, the text, and
     up to three more posts. -->
<!-- One blog post: red opening band with the title, the cover, the text, and
     up to three more posts. The post is read in the browser by
     +onBeforeRender.client.ts; a slug with no post shows "not found". -->
<script setup lang="ts">
import { computed, watchEffect } from "vue";
import { usePageContext } from "vike-vue/usePageContext";
import { useConfig } from "vike-vue/useConfig";
import { reload } from "vike/client/router";
import SitePage from "../../../components/site/SitePage.vue";
import BlogCard from "../../../components/site/BlogCard.vue";
import { postDate, SITE } from "../../../lib/site/blog";
import { applyHeadTags, type HeadTag } from "../../../lib/site/head";
import type { Data } from "./+onBeforeRender.client";

const pageContext = usePageContext();
const data = computed(() => pageContext.data as Data);
const post = computed(() => (data.value.state === "ok" ? data.value : null));

const config = useConfig();
config(() => ({
	title: post.value
		? `${post.value.post.title} — Mealgro blog`
		: data.value.state === "missing"
			? "Post not found — Mealgro blog"
			: "Mealgro blog",
}));

// What the build used to write into the page's <head>, set now that the post
// is known. Put back when the page is left or another post is opened.
watchEffect((onCleanup) => {
	const d = data.value;
	let tags: HeadTag[];
	if (d.state === "ok") {
		const p = d.post;
		const url = `${SITE}/blog/${p.slug}`;
		const description = p.summary || `${p.title}, on the Mealgro blog.`;
		const jsonLd = JSON.stringify({
			"@context": "https://schema.org",
			"@type": "BlogPosting",
			headline: p.title,
			description,
			image: p.cover_url ?? undefined,
			datePublished: p.published_at,
			dateModified: p.updated_at,
			author: { "@type": "Person", name: p.author_name },
			publisher: { "@type": "Organization", name: "Mealgro", url: SITE },
			mainEntityOfPage: url,
		}).replace(/</g, "\\u003c");
		tags = [
			{ meta: "description", content: description },
			{ link: "canonical", href: url },
			{ meta: "og:type", content: "article" },
			{ meta: "og:url", content: url },
			{ meta: "og:title", content: `${p.title} — Mealgro blog` },
			{ meta: "og:description", content: description },
			{ jsonLd },
		];
		if (p.cover_url) {
			tags.push({ meta: "og:image", content: p.cover_url }, { meta: "twitter:card", content: "summary_large_image" });
		}
	} else {
		// Not found or not read: keep it out of search results.
		tags = [{ meta: "robots", content: "noindex" }];
	}
	onCleanup(applyHeadTags(tags));
});
</script>

<template>
	<SitePage>
		<template v-if="post">
			<section class="s-stage head">
				<div class="s-wrap head-in">
					<a href="/blog" class="back">← The Mealgro blog</a>
					<div v-if="post.post.tags.length" class="tags">
						<span v-for="t in post.post.tags" :key="t" class="s-kick">{{ t }}</span>
					</div>
					<h1 class="title">{{ post.post.title }}</h1>
					<p v-if="post.post.summary" class="s-lead s-muted lead">{{ post.post.summary }}</p>
					<p class="byline">
						{{ post.post.author_name }} · {{ postDate(post.post.published_at) }} ·
						{{ post.post.reading_minutes }} min read
					</p>
				</div>
			</section>

			<section class="s-section body">
				<div class="s-wrap">
					<figure v-if="post.post.cover_url" class="cover">
						<img :src="post.post.cover_url" alt="" />
					</figure>
					<article class="s-card sheet">
						<!-- eslint-disable-next-line vue/no-v-html -- lib/site/blog renders it: raw HTML escaped, links checked -->
						<div class="s-prose post" v-html="post.html" />
					</article>
				</div>
			</section>

			<section v-if="post.others.length" class="s-section more">
				<div class="s-wrap">
					<h2 class="s-h2 more-title">More from the blog</h2>
					<div class="grid">
						<BlogCard v-for="(p, i) in post.others" :key="p.id" :post="p" :tone="(i % 4) + 1" />
					</div>
				</div>
			</section>
		</template>

		<section v-else class="s-stage head">
			<div class="s-wrap head-in">
				<a href="/blog" class="back">← The Mealgro blog</a>
				<template v-if="data.state === 'missing'">
					<h1 class="title">This post isn't here.</h1>
					<p class="s-lead s-muted lead">
						It may have been taken down, or the link has a typo. The rest of the blog is a click away.
					</p>
					<a href="/blog" class="s-btn s-btn--primary">See all posts</a>
				</template>
				<template v-else>
					<h1 class="title">We couldn't load this post.</h1>
					<p class="s-lead s-muted lead">Check your connection and try again.</p>
					<button type="button" class="s-btn s-btn--primary" @click="reload()">Try again</button>
				</template>
			</div>
		</section>
	</SitePage>
</template>

<style scoped>
.head {
	padding-top: clamp(124px, 14vw, 168px);
	padding-bottom: clamp(56px, 8vw, 104px);
}
.head-in {
	display: grid;
	gap: 20px;
	justify-items: start;
	max-width: 980px;
}
.back {
	color: inherit;
	font-weight: 700;
	text-decoration: none;
	opacity: 0.85;
}
.back:hover {
	opacity: 1;
	text-decoration: underline;
}
.tags {
	display: flex;
	flex-wrap: wrap;
	gap: 10px;
}
.title {
	font-family: var(--font-display);
	font-size: clamp(40px, 6.4vw, 88px);
	line-height: 0.95;
	letter-spacing: -0.03em;
	text-wrap: balance;
}
.lead {
	max-width: 56ch;
}
.byline {
	font-size: 15px;
	opacity: 0.85;
}
.body {
	padding-top: 0;
}
.cover {
	margin: calc(clamp(32px, 5vw, 64px) * -1) auto clamp(24px, 4vw, 40px);
	max-width: 1080px;
	border-radius: 2rem;
	overflow: hidden;
	box-shadow: 0 18px 60px rgba(22, 18, 27, 0.16);
	position: relative;
}
.cover img {
	display: block;
	width: 100%;
	max-height: 560px;
	object-fit: cover;
}
.sheet {
	max-width: 860px;
	margin-inline: auto;
	padding: clamp(28px, 5vw, 64px);
}
.body:not(:has(.cover)) .sheet {
	margin-top: calc(clamp(32px, 5vw, 64px) * -1);
	position: relative;
}
.post :deep(img) {
	display: block;
	max-width: 100%;
	height: auto;
	border-radius: 1.25rem;
	margin: 1.6em auto;
}
.post :deep(blockquote) {
	margin: 1.6em 0;
	padding: 0.2em 0 0.2em 1.2em;
	border-left: 4px solid var(--brand);
	font-size: 1.15em;
	font-weight: 650;
	color: var(--ink);
}
.post :deep(hr) {
	border: 0;
	height: 2px;
	background: var(--line);
	margin: 2.4em 0;
}
.post :deep(code) {
	font-family: ui-monospace, monospace;
	font-size: 0.9em;
	background: var(--bg);
	padding: 0.1em 0.35em;
	border-radius: 6px;
}
.more {
	padding-top: 0;
}
.more-title {
	margin-bottom: clamp(24px, 4vw, 40px);
}
.grid {
	display: grid;
	grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
	gap: clamp(20px, 3vw, 32px);
}
</style>

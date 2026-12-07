<!-- mealgro.com/blog: the posts written in the console, newest first, read
     from the API in the browser so a new post shows without a rebuild. The
     newest leads, large; the rest sit in a grid. Tags filter in the page. -->
<script setup lang="ts">
import { computed, onMounted, ref, shallowRef } from "vue";
import SitePage from "../../components/site/SitePage.vue";
import DocHero from "../../components/site/DocHero.vue";
import BlogCard from "../../components/site/BlogCard.vue";
import { fetchPosts, postDate, type BlogPostSummary } from "../../lib/site/blog";

const posts = shallowRef<BlogPostSummary[]>([]);
const status = ref<"loading" | "ready" | "error">("loading");
const tag = ref<string | null>(null);
const tags = computed(() => [...new Set(posts.value.flatMap((p) => p.tags))].sort((a, b) => a.localeCompare(b)));
const shown = computed(() => (tag.value ? posts.value.filter((p) => p.tags.includes(tag.value!)) : posts.value));
const lead = computed(() => shown.value[0]);
const rest = computed(() => shown.value.slice(1));

async function load() {
	status.value = "loading";
	const res = await fetchPosts();
	if (res.ok) posts.value = res.data;
	status.value = res.ok ? "ready" : "error";
}

onMounted(load);
</script>

<template>
	<SitePage>
		<DocHero
			label="The Mealgro blog"
			title="Stories from the kitchen."
			lead="The vendors cooking on Mealgro, what people are ordering, and what's new in the app."
		/>
		<section class="s-section blog">
			<div class="s-wrap">
				<div v-if="tags.length > 1" class="tags" role="group" aria-label="Filter by tag">
					<button type="button" class="chip" :aria-pressed="tag === null" @click="tag = null">All</button>
					<button
						v-for="t in tags"
						:key="t"
						type="button"
						class="chip"
						:aria-pressed="tag === t"
						@click="tag = tag === t ? null : t"
					>
						{{ t }}
					</button>
				</div>

				<div v-if="status === 'loading'" class="grid" aria-busy="true" aria-label="Loading posts">
					<div v-for="n in 3" :key="n" class="s-card ghost" />
				</div>

				<div v-else-if="status === 'error'" class="empty s-card" role="alert">
					<p>We couldn't load the posts. Check your connection and try again.</p>
					<button type="button" class="s-btn s-btn--primary" @click="load">Try again</button>
				</div>

				<p v-else-if="!posts.length" class="empty s-card">
					The first posts are on their way. In the meantime, the best stories are in the app.
				</p>

				<a v-if="lead" :href="`/blog/${lead.slug}`" class="featured s-card">
					<div class="featured-media" :class="lead.cover_url ? '' : 'tone-1'">
						<img v-if="lead.cover_url" :src="lead.cover_url" :alt="''" />
						<span v-else class="mark" aria-hidden="true">{{ lead.title.slice(0, 1) }}</span>
					</div>
					<div class="featured-copy">
						<p class="meta">
							<span class="s-kick">Latest</span>
							<span>{{ postDate(lead.published_at) }} · {{ lead.reading_minutes }} min read</span>
						</p>
						<h2 class="title">{{ lead.title }}</h2>
						<p v-if="lead.summary" class="s-muted summary">{{ lead.summary }}</p>
						<span class="read">Read the story →</span>
					</div>
				</a>

				<div v-if="rest.length" class="grid">
					<BlogCard v-for="(post, i) in rest" :key="post.id" :post="post" :tone="((i + 1) % 4) + 1" />
				</div>
			</div>
		</section>
	</SitePage>
</template>

<style scoped>
.blog {
	padding-top: clamp(40px, 6vw, 72px);
}
.tags {
	display: flex;
	flex-wrap: wrap;
	gap: 8px;
	margin-bottom: clamp(24px, 4vw, 40px);
}
.chip {
	font: inherit;
	font-size: 15px;
	padding: 8px 16px;
	border-radius: 999px;
	border: 1.5px solid var(--ink);
	background: transparent;
	color: var(--ink);
	cursor: pointer;
	transition: background 0.2s var(--ease), color 0.2s var(--ease);
}
.chip[aria-pressed="true"],
.chip:hover {
	background: var(--ink);
	color: var(--surface);
}
.empty {
	display: grid;
	justify-items: center;
	gap: 16px;
	padding: clamp(32px, 5vw, 56px);
	font-size: 18px;
	text-align: center;
}
.ghost {
	min-height: 380px;
	animation: ghost 1.4s ease-in-out infinite alternate;
}
@keyframes ghost {
	from {
		opacity: 0.55;
	}
	to {
		opacity: 1;
	}
}
@media (prefers-reduced-motion: reduce) {
	.ghost {
		animation: none;
	}
}
.featured {
	display: grid;
	grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
	overflow: hidden;
	color: inherit;
	text-decoration: none;
	transition: transform 0.35s var(--ease), box-shadow 0.35s var(--ease);
}
.featured:hover {
	transform: translateY(-4px);
	box-shadow: 0 18px 60px rgba(22, 18, 27, 0.12);
}
.featured-media {
	position: relative;
	min-height: 320px;
	display: grid;
	place-items: center;
}
.featured-media img {
	position: absolute;
	inset: 0;
	width: 100%;
	height: 100%;
	object-fit: cover;
}
.mark {
	font-family: var(--font-display);
	font-size: clamp(120px, 16vw, 220px);
	line-height: 1;
	transform: rotate(-6deg);
}
.featured-copy {
	display: grid;
	align-content: center;
	gap: 16px;
	padding: clamp(28px, 4vw, 56px);
}
.meta {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 12px;
	font-size: 15px;
	color: var(--muted);
}
.title {
	font-family: var(--font-display);
	font-size: clamp(32px, 4vw, 56px);
	line-height: 0.98;
	letter-spacing: -0.02em;
	text-wrap: balance;
}
.summary {
	font-size: 18px;
}
.read {
	color: var(--brand);
	font-weight: 700;
}
.grid {
	display: grid;
	grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
	gap: clamp(20px, 3vw, 32px);
	margin-top: clamp(24px, 4vw, 40px);
}
@media (max-width: 799px) {
	.featured {
		grid-template-columns: 1fr;
	}
	.featured-media {
		min-height: 220px;
	}
}
</style>

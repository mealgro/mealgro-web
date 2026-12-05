<script setup lang="ts">
// A post in the blog's grid: its cover (or a coloured block with its first
// letter), date, title and summary.
import { postDate, type BlogPostSummary } from "../../lib/site/blog";

defineProps<{ post: BlogPostSummary; tone?: number }>();
</script>

<template>
	<a :href="`/blog/${post.slug}`" class="card s-card">
		<div class="media" :class="post.cover_url ? '' : `tone-${tone ?? 2}`">
			<img v-if="post.cover_url" :src="post.cover_url" alt="" loading="lazy" />
			<span v-else class="mark" aria-hidden="true">{{ post.title.slice(0, 1) }}</span>
		</div>
		<div class="copy">
			<p class="meta">{{ postDate(post.published_at) }} · {{ post.reading_minutes }} min read</p>
			<h3 class="s-h3">{{ post.title }}</h3>
			<p v-if="post.summary" class="s-muted summary">{{ post.summary }}</p>
		</div>
	</a>
</template>

<style scoped>
.card {
	display: flex;
	flex-direction: column;
	overflow: hidden;
	color: inherit;
	text-decoration: none;
	transition: transform 0.35s var(--ease), box-shadow 0.35s var(--ease);
}
.card:hover {
	transform: translateY(-4px) rotate(-0.4deg);
	box-shadow: 0 18px 60px rgba(22, 18, 27, 0.12);
}
.media {
	position: relative;
	aspect-ratio: 16 / 10;
	display: grid;
	place-items: center;
}
.media img {
	position: absolute;
	inset: 0;
	width: 100%;
	height: 100%;
	object-fit: cover;
}
.mark {
	font-family: var(--font-display);
	font-size: 96px;
	line-height: 1;
	transform: rotate(-6deg);
}
.copy {
	display: grid;
	gap: 10px;
	padding: 24px 26px 28px;
}
.meta {
	font-size: 14px;
	color: var(--muted);
}
.summary {
	font-size: 16px;
	display: -webkit-box;
	-webkit-line-clamp: 3;
	-webkit-box-orient: vertical;
	overflow: hidden;
}
</style>

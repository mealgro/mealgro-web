<!-- A post's address and structured data. Title, description and picture
     come from +title.ts, +description.ts and +image.ts. -->
<script setup lang="ts">
import { computed } from "vue";
import { useData } from "vike-vue/useData";
import { SITE } from "../../../lib/site/blog";
import type { Data } from "./+data";

const { post } = useData<Data>();
const url = computed(() => `${SITE}/blog/${post.slug}`);
const description = computed(() => post.summary || `${post.title}, on the Mealgro blog.`);
const jsonLd = computed(() =>
	JSON.stringify({
		"@context": "https://schema.org",
		"@type": "BlogPosting",
		headline: post.title,
		description: description.value,
		image: post.cover_url ?? undefined,
		datePublished: post.published_at,
		dateModified: post.updated_at,
		author: { "@type": "Person", name: post.author_name },
		publisher: { "@type": "Organization", name: "Mealgro", url: SITE },
		mainEntityOfPage: url.value,
	}).replace(/</g, "\\u003c"),
);
</script>

<template>
	<link rel="canonical" :href="url" />
	<meta property="og:type" content="article" />
	<meta property="og:url" :content="url" />
	<component :is="'script'" type="application/ld+json" v-text="jsonLd" />
</template>

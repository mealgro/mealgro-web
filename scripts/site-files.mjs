// After `vike build`: put the SEO files saved in the Mealgro console
// (sitemap.xml, robots.txt, llms.txt) into dist/client, over the ones in
// public/, and add the blog's posts to the sitemap.
//
// The API is read from MEALGRO_API (default https://api.mealgro.com/v1).
// When it can't be reached the build keeps public/'s files: it never fails
// because of this step.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const API = (process.env.MEALGRO_API || "https://api.mealgro.com/v1").replace(/\/$/, "");
const SITE = "https://mealgro.com";
const OUT = join(process.cwd(), "dist", "client");
const ALLOWED = new Set(["sitemap.xml", "robots.txt", "llms.txt"]);

async function read(path) {
	try {
		const res = await fetch(`${API}${path}`, { headers: { Accept: "application/json" } });
		if (!res.ok) throw new Error(`HTTP ${res.status}`);
		const body = await res.json();
		if (body.status !== "success") throw new Error(body.error?.name ?? "failed");
		return body.data;
	} catch (err) {
		console.warn(`[site-files] ${path}: ${err.message}; keeping what the build has`);
		return null;
	}
}

const escapeXml = (s) =>
	s.replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c]);

const files = (await read("/site/files")) ?? [];
for (const file of files) {
	if (!ALLOWED.has(file.name)) continue;
	writeFileSync(join(OUT, file.name), file.content);
	console.log(`[site-files] ${file.name} from the console (${file.content.length} bytes)`);
}

// The blog in the sitemap: /blog and each post not already listed.
const sitemapPath = join(OUT, "sitemap.xml");
const posts = (await read("/site/blog")) ?? [];
if (posts.length && existsSync(sitemapPath)) {
	let xml = readFileSync(sitemapPath, "utf8");
	if (xml.includes("</urlset>")) {
		const entries = [];
		const listed = (loc) => xml.includes(`<loc>${loc}</loc>`) || xml.includes(`<loc>${loc.replace("https:", "http:")}</loc>`);
		if (!listed(`${SITE}/blog`)) entries.push(`<url>\n  <loc>${SITE}/blog</loc>\n  <changefreq>weekly</changefreq>\n</url>`);
		for (const post of posts) {
			const loc = `${SITE}/blog/${escapeXml(post.slug)}`;
			if (listed(loc)) continue;
			const lastmod = (post.updated_at || post.published_at || "").slice(0, 10);
			entries.push(`<url>\n  <loc>${loc}</loc>${lastmod ? `\n  <lastmod>${lastmod}</lastmod>` : ""}\n</url>`);
		}
		if (entries.length) {
			xml = xml.replace("</urlset>", `${entries.join("\n")}\n</urlset>`);
			writeFileSync(sitemapPath, xml);
			console.log(`[site-files] sitemap.xml: ${entries.length} blog address(es) added`);
		}
	}
}

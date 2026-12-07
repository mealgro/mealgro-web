// After `vike build`: put the SEO files saved in the Mealgro console
// (sitemap.xml, robots.txt, llms.txt) into dist/client, over the ones in
// public/, and make sure the sitemap lists /blog. Blog posts are read in the
// browser, not here: publishing one needs no build.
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

const files = (await read("/site/files")) ?? [];
for (const file of files) {
	if (!ALLOWED.has(file.name)) continue;
	writeFileSync(join(OUT, file.name), file.content);
	console.log(`[site-files] ${file.name} from the console (${file.content.length} bytes)`);
}

// The blog in the sitemap, if the console's sitemap doesn't list it.
const sitemapPath = join(OUT, "sitemap.xml");
if (existsSync(sitemapPath)) {
	let xml = readFileSync(sitemapPath, "utf8");
	const listed = [`${SITE}/blog`, `${SITE}/blog/`].some(
		(loc) => xml.includes(`<loc>${loc}</loc>`) || xml.includes(`<loc>${loc.replace("https:", "http:")}</loc>`),
	);
	if (!listed && xml.includes("</urlset>")) {
		xml = xml.replace("</urlset>", `<url>\n  <loc>${SITE}/blog</loc>\n  <changefreq>weekly</changefreq>\n</url>\n</urlset>`);
		writeFileSync(sitemapPath, xml);
		console.log("[site-files] sitemap.xml: /blog added");
	}
}

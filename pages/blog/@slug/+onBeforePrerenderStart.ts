/** One placeholder page, served for every `/blog/<slug>` by the rewrites in
 *  firebase.json. The post is read in the browser (+onBeforeRender.client.ts),
 *  so a newly published post needs no rebuild. */
export function onBeforePrerenderStart() {
	return ["/blog/_"];
}

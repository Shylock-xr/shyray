import { desk } from "../functions-lib/desk.js";
import { published, publishedList } from "../functions-lib/content.js";
import { listings } from "../functions-lib/listings.js";
import { detail, feed } from "../functions-lib/render.js";

const site = "https://fy-shyray233.pages.dev";
const safety = {
  "X-Frame-Options":"DENY",
  "X-Content-Type-Options":"nosniff",
  "Content-Security-Policy":"frame-ancestors 'none'; object-src 'none'; base-uri 'self'",
  "Referrer-Policy":"no-referrer"
};
function updated(response, body, head) {
  const headers = new Headers(response.headers);
  for (const name of ["etag","last-modified","content-length","content-encoding","accept-ranges"]) headers.delete(name);
  for (const [k,v] of Object.entries(safety)) headers.set(k,v);
  headers.set("Cache-Control","no-store");
  return new Response(head ? null : body, {headers});
}

async function publicPage(ctx, url) {
  const { DB, ASSETS } = ctx.env;
  const xml = ["/rss.xml", "/notes/rss.xml", "/sitemap-0.xml"].includes(url.pathname);
  const path = xml ? url.pathname : url.pathname.replace(/\/?$/, "/");
  const slug = /^\/((?:posts|notes|projects)\/[a-z0-9-]+)\/$/.exec(path)?.[1];
  const id = path === "/about/" ? "profile/about" : slug;
  if (!id && !xml && !["/", "/posts/", "/notes/", "/projects/", "/tags/"].includes(path) &&
      !/^\/tags\/[^/]+\/(?:\d+\/)?$/.test(path)) return;
  const doc = id ? await published(DB, id) : null;
  const docs = !id ? await publishedList(DB) : [];
  if (!doc && !docs.length) return;
  const shell = !!doc?.isNew;
  const asset = name => ASSETS.fetch(new Request(new URL(name, url)));
  let res = await asset(shell ? "/" + id.split("/")[0] + "/" : path);
  if (res.status === 404 && path.startsWith("/tags/") && path !== "/tags/") {
    let tag;
    try { tag = decodeURIComponent(path.split("/")[2]); } catch { return; }
    if(!docs.some(row => row.id.startsWith("posts/") && row.labels.some(t=>t.trim().toLowerCase()===tag.toLowerCase()))) return;
    res = await asset("/tags/");
  }
  if (!res.ok) return;
  const head = ctx.request.method === "HEAD";
  if (xml) return updated(res,feed(await res.text(),path,docs,site),head);
  const rewriter = new HTMLRewriter();
  if (doc) detail(rewriter,doc,site+path,shell);
  else listings(rewriter,path,docs);
  const page = rewriter.transform(res);
  return updated(page,page.body,head);
}

export async function onRequest(ctx) {
  const url = new URL(ctx.request.url);
  const api = url.pathname.startsWith("/api/desk/");
  const trusted = url.origin === site || ["localhost","127.0.0.1"].includes(url.hostname);
  if (api) return trusted ? desk(ctx) : new Response(null,{status:404});
  if (trusted && ctx.env.DB && ["HEAD","GET"].includes(ctx.request.method)) {
    try {
      const res = await publicPage(ctx, url);
      if (res) return res;
    } catch {
      // No access to a private column or owner API from this fallback path.
      console.error("Could not load public blog changes");
    }
  }
  return ctx.next();
}

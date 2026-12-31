import MarkdownIt from "markdown-it";
import { tagHref } from "./listings.js";

const escape = value => String(value ?? "").replace(/[&<>"']/g, c => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[c]);
const md = new MarkdownIt({ html: false, linkify: false });
const textOnly = s => String(s).replace(/\s+/g, " ").trim();
const rich = { html: true };
const defaultImage = md.renderer.rules.image;
md.renderer.rules.image = (tokens, i, ...args) => {
  const url = tokens[i].attrGet("src") || "";
  if (!/^\/(?!\/)[^\\\s]+$/.test(url) && !/^https:\/\//i.test(url)) return escape(tokens[i].content);
  tokens[i].attrSet("loading","lazy");
  tokens[i].attrSet("referrerpolicy","no-referrer");
  return defaultImage(tokens, i, ...args);
};
function articleBody(body) {
  const env = {};
  const tokens = md.parse(body, env);
  const entries = [];
  let n = 0;
  for (const [i, token] of tokens.entries()) {
    if (token.type !== "heading_open") continue;
    const id = "section-" + (++n);
    token.attrSet("id", id);
    if (token.tag === "h2" || token.tag === "h3") {
      entries.push('<li><a href="#' + id + '">' + escape(tokens[i+1]?.content) + '</a></li>');
    }
  }
  const toc = entries.length ? '<details class="toc"><summary class="title">Table of Contents</summary><nav><ol>' + entries.join("") + '</ol></nav></details>' : "";
  return { body: md.renderer.render(tokens, md.options, env), toc };
}
function tags(doc) {
  return doc.labels.map(label => {
    const href = tagHref(label);
    return href ? '<a class="cactus-link" data-pagefind-filter="tag:' + escape(label) + '" href="' + escape(href) + '">#' + escape(label) + '</a>' : escape(label);
  }).join(" · ");
}
function dates(doc) {
  const date = doc.publishDate || doc.modified;
  return '<time datetime="' + escape(date) + '">' + escape(date.slice(0,10)) + '</time> / ' + Number(doc.readMinutes || 1) + ' min read';
}
function newPage(doc, body, toc) {
  const group = doc.id.split("/")[0];
  const name = {posts:"Articles",notes:"Notes",projects:"Projects"}[group];
  const labels = group === "projects" ? '<div class="stack">' + escape(doc.labels.join(" / ")) + '</div>' : '<div class="mt-2">' + tags(doc) + '</div>';
  return '<article data-pagefind-body class="grow break-words"><a class="backlink" href="/' + group + '/">← ' + name + '</a>' +
    '<div id="blog-hero" class="mb-12"><h1 class="title">' + escape(doc.title) + '</h1><p class="font-semibold">' + dates(doc) + '</p>' + labels + '</div>' +
    (doc.description ? '<p class="my-5">' + escape(doc.description) + '</p>' : "") +
    toc + '<div class="prose w-full max-w-none">' + body + '</div></article>';
}

export function detail(rewriter, doc, canonical, useShell) {
  const on = (selector,element) => rewriter.on(selector, {element});
  const put = (selector,s,opts) => on(selector, el => el.setInnerContent(s,opts));
  const attr = (selector,name,value) => on(selector, el => el.setAttribute(name,value));
  const profile = doc.id === "profile/about";
  const title = profile ? "About" : doc.title;
  const pageTitle = title + " • fy-shyray233";
  put("title",pageTitle);
  attr('meta[name="title"]',"content",pageTitle);
  for (const service of ["og","twitter"]) {
    attr('meta[property="'+service+':title"]',"content",title);
    attr('meta[property="'+service+':description"]',"content",textOnly(doc.description));
    attr('meta[property="'+service+':url"]',"content",canonical);
  }
  attr('meta[name="description"]',"content",textOnly(doc.description));
  attr('link[rel="canonical"]',"href",canonical);
  if (profile) {
    put(".identity h1",doc.title);
    put(".intro > p",doc.description);
    return rewriter;
  }
  const {body, toc} = articleBody(doc.body);
  if (useShell) {
    put("#main",newPage(doc,body,toc),rich);
    return rewriter;
  }
  put("article h1.title",doc.title);
  if (doc.id.startsWith("posts/")) {
    put("[data-editor-body]",body,rich);
    on("details.toc", el => el.replace(toc,rich));
    put("#blog-hero p.font-semibold",dates(doc),rich);
    on("#blog-hero .mt-2",el => el.remove());
    on("#blog-hero h1",el => el.after('<div class="mt-2">' + tags(doc) + '</div>',rich));
  } else {
    put("article .prose",body,rich);
    put("article .stack",doc.labels.join(" / "));
    put("article > p.my-5",doc.description);
  }
  return rewriter;
}

export function feed(source, path, docs, origin) {
  const link = doc => escape(origin + "/" + doc.id + "/");
  if(path === "/sitemap-0.xml") {
    const extra = docs.filter(doc => doc.isNew).map(doc =>
      "<url><loc>" + link(doc) + "</loc></url>").join("");
    return source.replace("</urlset>",()=>extra+"</urlset>");
  }
  const group = path === "/rss.xml" ? "posts/" : "notes/";
  const items = docs.filter(doc => doc.id.startsWith(group));
  const byURL = new Map(items.map(doc => [link(doc),doc]));
  const item = doc => '<item><title>' + escape(doc.title) + '</title><link>' + link(doc) +
    '</link><guid isPermaLink="true">' + link(doc) + '</guid><description>' + escape(doc.description) +
    '</description><pubDate>' + new Date(doc.publishDate).toUTCString() + '</pubDate></item>';
  const extra = items.filter(doc=>doc.isNew).map(item).join("");
  return source.replace(/<item>[\s\S]*?<\/item>/g, original => {
    const row = byURL.get(/<link>([^<]+)<\/link>/.exec(original)?.[1]);
    return row ? item(row) : original;
  }).replace(/<item>|<\/channel>/, match => extra + match);
}

// Only the published D1 overlay is passed here. Keep the built pages intact
// wherever possible (notably paper diagrams, original links and experiments).
const html = { html: true };
const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const escape = text => String(text ?? "").replace(/[&<>"']/g, c => entities[c]);
const dates = new Intl.DateTimeFormat("en-GB", {
  year: "numeric", month: "short", day: "numeric", timeZone: "UTC",
});
const names = new Map([
  ["npu", "NPU"], ["vlm", "VLM"], ["lora", "LoRA"], ["rsi", "RSI"],
  ["on-device", "On-device"], ["kv-cache", "KV cache"], ["speculative-decoding", "Speculative decoding"],
]);

function time(date, classes = "") {
  if (!date || !Number.isFinite(Date.parse(date))) return "";
  return `<time class="${classes}" datetime="${escape(date)}" title="${escape(date)}">${dates.format(new Date(date))}</time>`;
}
const normalize = text => text.trim().toLowerCase();
const labels = doc => [...new Set(doc.labels.map(normalize).filter(Boolean))];

export function tagHref(label) {
  const tag = normalize(label);
  if (!tag || tag === "." || tag === ".." || /[\\/\u0000-\u001f\u007f\ud800-\udfff]/u.test(tag)) return "";
  return "/tags/" + encodeURIComponent(tag).replaceAll("'", "%27") + "/";
}

function chips(doc) {
  return labels(doc).slice(0, 2).map(t =>
    `<span>${escape(names.get(t) ?? t[0].toUpperCase() + t.slice(1))}</span>`
  ).join("");
}

function search(doc, study = "") {
  return escape([doc.title, doc.description, study, ...doc.labels].join(" ").toLowerCase());
}

function filters(doc, existing = "") {
  const tags = new Set(labels(doc));
  for (const key of existing.split(" ")) {
    if (key.startsWith("track-") || key === "interactive") tags.add(key);
  }
  if (tags.has("rsi") || tags.has("agents")) tags.add("track-rsi");
  if (tags.has("on-device") || tags.has("npu")) tags.add("track-edge");
  if (tags.has("inference-speed") || tags.has("inference-acceleration")) tags.add("track-speed");
  return escape([...tags].join(" "));
}

function icon(path, size) {
  return `<svg class="ink-icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${path}"/></svg>`;
}

function card(doc, index) {
  const slug = escape(doc.id.slice("posts/".length));
  const title = escape(doc.title);
  const reading = doc.readMinutes ? `<span class="meta-dot"></span><span>${escape(doc.readMinutes)} min read</span>` : "";
  return `<article class="sheet paper-card${index % 2 ? " image-start" : ""}" data-story="${slug}"
    data-day="${escape(doc.publishDate.slice(0, 10))}" data-tags="${filters(doc)}" data-query="${search(doc)}">
    <a class="article-open" href="/${escape(doc.id)}/">
      <div class="card-words"><div class="story-meta">${time(doc.publishDate)}${reading}</div>
        <h3>${title}</h3><p>${escape(doc.description)}</p><div class="card-tags">${chips(doc)}</div>
      </div>
      <div class="art-frame"><img src="/draft.svg" alt="" width="320" height="320" loading="lazy"></div>
    </a>
    <button type="button" class="save-post" data-save="${slug}" aria-label="Save ${title}" aria-pressed="false" title="Save article">${icon("M5.5 5Q5.5 3 8 3h8q2.5 0 2.5 2v16L12 16.4 5.5 21Z", 17)}</button>
  </article>`;
}

function stamp(doc) {
  const first = labels(doc)[0];
  return time(doc.publishDate) + (first ? `<span>${escape(first === "rsi" ? "RSI" : first)}</span>` : "");
}

function story(doc) {
  return `<div class="story"><a class="story-entry" href="/${escape(doc.id)}/"><div>
    <div class="stamp">${stamp(doc)}</div><h2>${escape(doc.title)}</h2><p>${escape(doc.description)}</p>
  </div></a></div>`;
}

function note(doc) {
  return `<article class="bg-global-text/5 block rounded-md px-6 py-5" data-pagefind-body="false">
    <h2 class="title text-base"><a class="cactus-link" href="/${escape(doc.id)}/">${escape(doc.title)}</a></h2>
    ${time(doc.publishDate)}
    <div class="prose prose-cactus mt-4 max-w-none [&>p:last-of-type]:mb-0 line-clamp-6"><p>${escape(doc.description || doc.body)}</p></div>
  </article>`;
}

function memo(doc) {
  return `<a href="/${escape(doc.id)}/">${time(doc.publishDate)}<span>${escape(doc.title)}</span></a>`;
}

function project(doc) {
  return `<a class="story" href="/${escape(doc.id)}/"><div><div class="stack">${escape(doc.labels.join(" / "))}</div>
    <h2>${escape(doc.title)} ↗</h2><p>${escape(doc.description)}</p></div></a>`;
}

function workbench(doc) {
  return `<a href="/${escape(doc.id)}/">${escape(doc.title)}${icon("M5 19 19 5M6 5h13v13", 15)}</a>`;
}

// Interleave new entries with the descending static feed. Later Git pushes
// (e.g. a new paper) can be newer than previously published online articles.
function merge(on, container, selector, added, render, update) {
  let next = 0, index = 0;
  function insertBefore(node, date) {
    let markup = "";
    while (next < added.length && added[next].publishDate >= date) {
      markup += render(added[next++], index++);
    }
    if (markup) node.before(markup, html);
  }
  on(container, el => el.onEndTag(end => insertBefore(end, "")));
  on(selector, el => {
    insertBefore(el, el.getAttribute("data-published") || "");
    update(el, index++);
  });
}

function articles(on, home, added, byId) {
  const selector = home ? ".card-list [data-story]" : ".feed [data-story]";
  let current;
  merge(on, home ? ".card-list" : ".feed", selector, added, home ? card : story, (el, index) => {
    current = byId.get("posts/" + el.getAttribute("data-story"));
    if (!home) return;
    if (added.length) {
      const classes = el.getAttribute("class").split(/\s+/).filter(c => c !== "image-start");
      if (index % 2) classes.push("image-start");
      el.setAttribute("class", classes.join(" "));
    }
    if (current) {
      el.setAttribute("data-tags", filters(current, el.getAttribute("data-tags") || ""));
      el.setAttribute("data-query", search(current, decodeURIComponent(el.getAttribute("data-study") || "")));
    }
    el.removeAttribute("data-study");
  });
  const edit = (child, fn) => on(selector + " " + child, el => {
    if (current) fn(el, current);
  });
  edit(home ? ".card-words h3" : ".story-entry h2", (el, doc) => el.setInnerContent(doc.title));
  edit(home ? ".card-words p" : ".story-entry p", (el, doc) => el.setInnerContent(doc.description));
  if (home) {
    edit(".story-meta .meta-dot", (el, doc) => { if (!doc.readMinutes) el.remove(); });
    edit("[data-read-time]", (el, doc) => {
      if (doc.readMinutes) el.setInnerContent(doc.readMinutes + " min read");
      else el.remove();
    });
    edit(".card-tags", (el, doc) => el.setInnerContent(chips(doc), html));
    edit(".save-post", (el, doc) => el.setAttribute("aria-label", "Save " + escape(doc.title)));
  } else {
    edit(".stamp", (el, doc) => el.setInnerContent(stamp(doc), html));
  }
}

function homeExtras(on, byId, posts, notes, projects) {
  const author = byId.get("profile/about");
  if (author) {
    on(".bio h2", el => el.setInnerContent(author.title));
    on(".bio .portrait", el => el.setAttribute("aria-label", "About " + escape(author.title)));
  }
  if (posts.length) on(".primary-action", el => {
    if (posts[0].publishDate >= (el.getAttribute("data-published") || "")) {
      el.setAttribute("href", "/" + posts[0].id + "/");
    }
  });
  const counts = new Map([["/posts/", posts.length], ["/notes/", notes.length], ["/projects/", projects.length]]);
  on(".stats [data-total]", el => {
    const route = el.getAttribute("href");
    const count = Number(el.getAttribute("data-total")) + counts.get(route);
    const label = route === "/posts/" ? "Article" : route === "/notes/" ? "Note" : "Project";
    el.setInnerContent(`<b>${count}</b>${label}${count === 1 ? "" : "s"}`, html);
  });
  merge(on, ".memo", ".memo a", notes, memo, el => replaceByLink(el, byId, memo));
}

function replaceByLink(el, byId, render) {
  const doc = byId.get(el.getAttribute("href").slice(1, -1));
  if (doc) el.replace(render(doc), html);
}

function tagSummary(posts) {
  const counts = new Map();
  for (const doc of posts) {
    for (const tag of labels(doc)) {
      if (tagHref(tag)) counts.set(tag, (counts.get(tag) || 0) + 1);
    }
  }
  return [...counts].sort((a, b) => b[1] - a[1]).map(([tag, n]) =>
    `<li class="flex items-center gap-x-2"><a class="cactus-link inline-block" href="${tagHref(tag)}"
      title="View posts with the tag: ${escape(tag)}">#${escape(tag)}</a>
      <span class="inline-block">- ${n} Post${n === 1 ? "" : "s"}</span></li>`
  ).join("");
}

function tagPage(el, posts, tag, page) {
  const matching = posts.filter(doc => labels(doc).includes(tag));
  const first = (page - 1) * 10;
  const rows = matching.slice(first, first + 10).map(doc =>
    `<li class="grid gap-1 sm:grid-cols-[auto_1fr]">${time(doc.publishDate, "text-muted min-w-30 font-semibold")}
      <h2><a class="cactus-link" href="/${escape(doc.id)}/">${escape(doc.title)}</a></h2></li>`
  ).join("");
  el.setInnerContent(rows || '<li>No matching articles. <a class="cactus-link" href="/tags/">All tags</a></li>', html);
  const href = n => tagHref(tag) + (n > 1 ? n + "/" : "");
  const prev = page > 1 ? `<a class="hover:text-accent me-auto py-2" href="${href(page - 1)}">← Previous Tags</a>` : "";
  const next = first + 10 < matching.length ? `<a class="hover:text-accent ms-auto py-2" href="${href(page + 1)}">Next Tags →</a>` : "";
  if (prev || next) el.after(`<nav class="mt-8 flex items-center gap-x-4">${prev}${next}</nav>`, html);
}

// Rebuild membership from public title/tag/date metadata, including when a
// tag was removed from a post or a newly added tag needs another page.
function tags(on, path, docs) {
  const match = /^\/tags\/([^/]+)\/(?:([1-9]\d*)\/)?$/.exec(path);
  let tag = "";
  if (match) {
    try { tag = normalize(decodeURIComponent(match[1])); } catch { return; }
    if (!tagHref(tag)) return;
    on("#main nav.mt-8", el => el.remove());
    // New tags and overflow pages use /tags/ as the base document.
    on("[data-tags-title]", el => {
      el.before('<nav class="mb-8"><a class="text-accent" href="/tags/">← Tags</a></nav>', html);
      el.setInnerContent("Posts about " + tag);
    });
    on("head title", el => el.setInnerContent("Posts about " + escape(tag), html));
  }
  on("[data-tag-index]", el => {
    const source = JSON.parse(decodeURIComponent(el.getAttribute("data-tag-index")));
    el.removeAttribute("data-tag-index");
    const posts = new Map(source.map(([slug, title, labels, publishDate]) => {
      const id = "posts/" + slug;
      return [id, { id, title, labels, publishDate }];
    }));
    for (const doc of docs) {
      if (doc.id.startsWith("posts/")) posts.set(doc.id, doc);
    }
    const sorted = [...posts.values()].sort((a, b) => b.publishDate.localeCompare(a.publishDate));
    if (tag) tagPage(el, sorted, tag, Number(match[2] || 1));
    else el.setInnerContent(tagSummary(sorted), html);
  });
}

export function listings(rewriter, path, docs) {
  const on = (selector, element) => rewriter.on(selector, { element });
  const visible = docs.filter(doc => !doc.draft);
  const byId = new Map(visible.map(doc => [doc.id, doc]));
  const added = prefix => visible.filter(doc => doc.isNew && doc.id.startsWith(prefix));
  const home = path === "/";
  if (home || path === "/posts/") articles(on, home, added("posts/"), byId);
  if (home) homeExtras(on, byId, added("posts/"), added("notes/"), added("projects/"));
  if (path === "/notes/") {
    merge(on, "[data-notes]", "article[data-note]", added("notes/"), note, el => {
      const doc = byId.get("notes/" + el.getAttribute("data-note"));
      if (doc) el.replace(note(doc), html);
    });
  }
  if (home || path === "/projects/") {
    const render = home ? workbench : project;
    const markup = added("projects/").map(render).join("");
    if (markup) on(home ? ".workbench h2" : "#main .sectionline", el => el.after(markup, html));
    on(home ? ".workbench a" : "#main a.story", el => replaceByLink(el, byId, render));
  }
  if (path.startsWith("/tags/")) tags(on, path, visible);
  return rewriter;
}

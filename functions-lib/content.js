// The router authenticates before calling content(). Public readers below
// select only the published column, including while a replacement is edited.
const PROFILE = "profile/about";
const DOCUMENT = /^(?:posts|notes|projects)\/[a-z0-9]+(?:-[a-z0-9]+)*$/;
const CREATED = /^(?:posts|notes|projects)\/local-[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const CONFLICT = "文稿已在别处更新。请先导出当前修改，再刷新页面。";
const encoder = new TextEncoder();

function fail(status, message) {
  throw Object.assign(new Error(message), { status });
}

function validId(id) {
  return typeof id === "string" && id.length <= 170 && (id === PROFILE || DOCUMENT.test(id));
}

function validText(value, max) {
  return typeof value === "string" && value.length <= max &&
    !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\ud800-\udfff]/u.test(value);
}

function fields(id, payload) {
  const { title, description, labels = [], body = "" } = payload;
  const profile = id === PROFILE;
  if (!validText(title, 150) || /[\n\r]/.test(title)) fail(400, "标题请使用 150 字以内的单行文字。");
  if (!validText(description, profile ? 12000 : 2000)) fail(400, "简介过长或包含无效字符。");
  if (!Array.isArray(labels) || labels.length > 48 ||
      (labels.length && (profile || id.startsWith("notes/"))) ||
      labels.some(s => !validText(s, 80) || /[\n\r]/.test(s))) {
    fail(400, "标签格式不正确，最多可添加 48 个标签，每个不超过 80 字。");
  }
  if (profile && body !== "") fail(400, "请在简介栏填写个人介绍。");
  if (!validText(body, 300000) || encoder.encode(body).length > 300000) {
    fail(400, "正文含无效字符或超过 300 KB，请分篇保存。");
  }
  // Ignore all client-supplied metadata such as original, draft, media and date.
  return { title, description, labels, body };
}

async function source(ctx) {
  const res = await ctx.env.ASSETS.fetch(new URL("/editor-base.json", ctx.request.url));
  if (!res.ok) fail(503, "暂时无法读取原文，请稍后重试。");
  const data = await res.json();
  if (data?.[PROFILE]?.id !== PROFILE) fail(503, "原文索引暂不可用。");
  return data;
}

// Bind the owner's optimistic concurrency token to both the D1 row and
// the individual source, so unrelated Astro rebuilds do not invalidate it.
function version(revision, base) {
  return revision + ":" + (base?.revision || "");
}

function current(base, row) {
  if (!row) return base;
  const doc = row.visible ? JSON.parse(row.visible) : base;
  if (!doc) return null;
  return {
    ...doc,
    revision: version(row.revision, base),
    baseChanged: !!row.visible && row.base_revision !== (base?.revision || ""),
  };
}

async function list(db, sources) {
  const items = new Map(Object.entries(sources));
  const { results } = await db.prepare(
    "SELECT id, revision, base_revision, json_remove(coalesce(draft, published), '$.body', '$.media') AS visible FROM desk_content"
  ).all();
  for (const row of results) {
    const item = current(sources[row.id], row);
    if (item) items.set(row.id, item);
  }
  return [...items.values()].map(({ body, ...data }) => data).sort((a, b) =>
    Number(b.draft) - Number(a.draft) || b.modified.localeCompare(a.modified)
  );
}

// One conditional write per transition. Keep a version-only row on discard so
// an old tab cannot act on a revision that was valid before the draft existed.
async function commit(statement) {
  const result = await statement.run();
  if (result.meta.changes !== 1) fail(409, CONFLICT);
}

function imageReferences(text) {
  const media = /!\[[^\]\n]*\]\(\s*<?(\/api\/desk\/media\/[a-f0-9]{64}\.(?:png|jpg|webp|gif))>?(?:\s+"[^"\n]*")?\s*\)/g;
  return [...new Set(Array.from(text.matchAll(media), match => match[1]))];
}

export async function content(ctx, action, id, payload) {
  const db = ctx.env.DB;
  if (action !== "list" && !validId(id)) fail(400, "无效的文稿编号。");
  const sources = await source(ctx);
  if (action === "list") return list(db, sources);
  const base = sources[id];
  const row = await db.prepare(
    "SELECT revision, base_revision, draft IS NOT NULL AS writing, coalesce(draft, published) AS visible FROM desk_content WHERE id = ?"
  ).bind(id).first();
  const doc = current(base, row);
  if (action === "get") {
    if (!doc) fail(404, "文稿不存在。");
    return doc;
  }
  if (!["save", "publish", "discard"].includes(action)) fail(404, "无效的编辑操作。");
  if (typeof payload?.revision !== "string") fail(400, "缺少文稿版本。");
  if (!doc && !row && (action !== "save" || !CREATED.test(id))) fail(404, "文稿不存在。");
  if ((!doc && row) || payload.revision !== (doc?.revision || "")) fail(409, CONFLICT);

  const rev = crypto.randomUUID();
  const revision = version(rev, base);
  const modified = new Date().toISOString();
  const baseRev = base?.revision || "";
  if (action === "save") {
    const draft = {
      id, ...fields(id, payload), draft: true, original: doc?.original ?? false,
      isNew: doc?.isNew ?? !base, modified, revision, publishDate: doc?.publishDate || "",
    };
    const json = JSON.stringify(draft);
    if (row) {
      await commit(db.prepare(
        "UPDATE desk_content SET draft=?, revision=?, base_revision=? WHERE id=? AND revision=?"
      ).bind(json, rev, baseRev, id, row.revision));
    } else {
      await commit(db.prepare(
        "INSERT INTO desk_content (id,revision,base_revision,draft) VALUES (?,?,?,?) ON CONFLICT(id) DO NOTHING"
      ).bind(id, rev, baseRev, json));
    }
    return draft;
  }

  if (!row?.writing) fail(409, "没有已保存的草稿。");
  if (action === "discard") {
    await commit(db.prepare(
      "UPDATE desk_content SET draft=NULL, revision=? WHERE id=? AND revision=? AND draft IS NOT NULL"
    ).bind(rev, id, row.revision));
    return { ok: true, id };
  }

  if (doc.baseChanged) fail(409, "原文已更新。请对照原文，重新保存草稿后再更新网站。");
  if (!doc.title.trim()) fail(400, "更新网站前请填写标题或署名。");
  if (id !== PROFILE && !doc.body.trim()) fail(400, "更新网站前请填写正文。");
  const visible = {
    id, ...fields(id, doc), revision, modified, original: true, draft: false, isNew: doc.isNew,
    publishDate: doc.publishDate || (doc.isNew ? modified : ""),
    media: imageReferences(doc.body),
    readMinutes: Math.max(1, Math.ceil(doc.body.trim().split(/\s+/).length / 225)),
  };
  await commit(db.prepare(
    "UPDATE desk_content SET published=?, draft=NULL, revision=? WHERE id=? AND revision=? AND draft IS NOT NULL"
  ).bind(JSON.stringify(visible), rev, id, row.revision));
  const { title, isNew, publishDate } = visible;
  return { ok: true, id, title, revision, original: true, isNew, publishDate };
}

export async function published(db, id) {
  if (!validId(id)) return null;
  const row = await db.prepare("SELECT published FROM desk_content WHERE id=? AND published IS NOT NULL").bind(id).first();
  return row ? JSON.parse(row.published) : null;
}

export async function publishedList(db) {
  const { results } = await db.prepare(
    "SELECT json_remove(published, '$.body', '$.media') AS summary, " +
    "CASE WHEN id LIKE 'notes/%' THEN substr(json_extract(published, '$.body'), 1, 380) END AS excerpt " +
    "FROM desk_content WHERE published IS NOT NULL ORDER BY json_extract(published, '$.publishDate') DESC"
  ).all();
  return results.map(({ summary, excerpt }) => ({
    ...JSON.parse(summary),
    ...(excerpt === null ? {} : { body: excerpt }),
  }));
}

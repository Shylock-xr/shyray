import { content } from "./content.js";

const TTL = 12 * 60 * 60;
const key = "__Host-shyray";
const attributes = "HttpOnly; Secure; SameSite=Lax; Path=/";
const privateHeaders = {
  "Cache-Control":"private, no-store, max-age=0",
  "X-Content-Type-Options":"nosniff",
  "Cross-Origin-Resource-Policy":"same-origin",
  "Content-Security-Policy":"default-src 'none'; frame-ancestors 'none'",
  "Referrer-Policy":"no-referrer",
  Vary:"Cookie"
};
const json = (obj, status=200, extra={}) => Response.json(obj, { status, headers: {...privateHeaders,...extra} });
const fail = (status,error) => json({error},status);
const hex = data => Array.from(new Uint8Array(data), b=>b.toString(16).padStart(2,"0")).join("");
const digest = async value => hex(await crypto.subtle.digest("SHA-256",typeof value==="string"?new TextEncoder().encode(value):value));
const random = () => hex(crypto.getRandomValues(new Uint8Array(32)));

async function session(req, db) {
  const raw = (req.headers.get("Cookie")||"").split(";").map(s=>s.trim()).find(s=>s.startsWith(key+"="))?.slice(key.length+1);
  if (!raw || !/^[0-9a-f]{64}$/.test(raw)) return;
  const hash=await digest(raw);
  if (await db.prepare("SELECT 1 FROM desk_session WHERE digest=? AND expires>unixepoch()").bind(hash).first())
    return {hash,token:await digest("csrf:"+raw)};
}

async function login(req,db,input) {
  const client=await digest("desk:"+ (req.headers.get("CF-Connecting-IP")||"local"));
  const rate=await db.prepare("INSERT INTO desk_attempt VALUES (?,1,unixepoch()+900) ON CONFLICT(bucket) DO UPDATE SET tries=CASE WHEN expires<=unixepoch() THEN 1 ELSE tries+1 END, expires=CASE WHEN expires<=unixepoch() THEN unixepoch()+900 ELSE expires END RETURNING tries").bind(client).first();
  if(rate.tries>10)return fail(429,"尝试次数过多，请在 15 分钟后再登录。");
  // The browser uses PBKDF2 with the owner's random salt. The derived credential
  // travels only over HTTPS. Store a separate, one-way verifier in D1.
  if(!/^[0-9a-f]{64}$/.test(input.credential||""))return fail(401,"无法验证站主身份。");
  const verifier=await digest("owner:"+input.credential);
  if(input.activation){
    if(typeof input.activation!=="string"||!/^[a-f0-9]{64}$/.test(input.activation))return fail(403,"激活链接无效。");
    const activation=await digest(input.activation);
    const changed=await db.prepare("UPDATE desk_owner SET activation=NULL, credential=? WHERE id=1 AND credential IS NULL AND activation=?").bind(verifier,activation).run();
    if(changed.meta.changes!==1)return fail(403,"激活链接无效或已使用，请使用设置好的密码登录。");
  } else if(!await db.prepare("SELECT 1 FROM desk_owner WHERE id=1 AND credential=? AND activation IS NULL").bind(verifier).first()){
    return fail(401,"密码不正确，或账号尚未激活。");
  }
  const raw=random();
  await db.batch([
    db.prepare("DELETE FROM desk_attempt WHERE bucket=? OR expires<=unixepoch()").bind(client),
    db.prepare("DELETE FROM desk_session WHERE expires<=unixepoch()"),
    db.prepare("INSERT INTO desk_session VALUES (?,unixepoch()+?)").bind(await digest(raw),TTL)
  ]);
  return json({authenticated:true,token:await digest("csrf:"+raw)},200,{"Set-Cookie":key+"="+raw+"; "+attributes+"; Max-Age="+TTL});
}

async function read(req,limit) {
  if(Number(req.headers.get("Content-Length"))>limit)throw Object.assign(new Error("请求过大。"),{status:413});
  const bytes=await req.arrayBuffer();
  if(bytes.byteLength>limit)throw Object.assign(new Error("文件过大。"),{status:413});
  return bytes;
}
async function parse(req,limit=450000){
  if(req.headers.get("Content-Type")?.split(";")[0]!=="application/json")throw Object.assign(new Error("请选择 JSON 格式。"),{status:415});
  const text=new TextDecoder().decode(await read(req,limit));
  try{
    const data=JSON.parse(text);
    if(data&&typeof data==="object"&&!Array.isArray(data))return data;
  }catch{}
  throw Object.assign(new Error("数据格式不正确。"),{status:400});
}

async function upload(req,db){
  const bytes=await read(req,1572864);
  const head=hex(bytes.slice(0,12));
  const kind=head.startsWith("89504e470d0a1a0a")?"png":head.startsWith("ffd8ff")?"jpg":
    /^47494638(37|39)61/.test(head)?"gif":/^52494646.{8}57454250/.test(head)?"webp":null;
  if(!kind||bytes.byteLength<20)return fail(400,"请选择 PNG、JPEG、GIF 或 WebP 图片。");
  const url="/api/desk/media/"+await digest(bytes)+"."+kind;
  await db.prepare("INSERT OR IGNORE INTO desk_image VALUES (?,?,?)").bind(url,kind==="jpg"?"image/jpeg":"image/"+kind,bytes).run();
  return json({url});
}
async function image(db,path,auth){
  if(!/^\/api\/desk\/media\/[a-f0-9]{64}\.(png|jpg|gif|webp)$/.test(path))return fail(404,"图片不存在。");
  const row=await db.prepare("SELECT mime,bytes FROM desk_image WHERE path=? AND (?=1 OR EXISTS (SELECT 1 FROM desk_content d, json_each(d.published,'$.media') m WHERE d.published IS NOT NULL AND m.value=desk_image.path))").bind(path,auth?1:0).first();
  if(!row)return fail(404,"图片不存在。");
  return new Response(new Uint8Array(row.bytes),{headers:{...privateHeaders,"Content-Type":row.mime}});
}
async function handle(ctx) {
  const req=ctx.request, db=ctx.env.DB, url=new URL(req.url);
  if(!db)return fail(503,"写作台尚未连接数据库。");
  const name=url.pathname.slice("/api/desk/".length);
  const write=req.method==="POST";
  if(!write&&req.method!=="GET")return fail(405,"请求方式错误。");
  if((write||req.headers.has("Origin"))&&req.headers.get("Origin")!==url.origin)return fail(403,"请在博客原站操作。");
  if(req.headers.get("Sec-Fetch-Site")==="cross-site")return fail(403,"请在博客原站操作。");
  if(write&&name==="login")return login(req,db,await parse(req,1024));
  const auth=await session(req,db);
  if(!write&&name==="session"){
    if(auth)return json({authenticated:true,token:auth.token});
    const row=await db.prepare("SELECT salt,credential IS NULL AS pending FROM desk_owner WHERE id=1").first();
    return row?json({authenticated:false,salt:row.salt,pending:!!row.pending}):fail(503,"站主账号尚未配置。");
  }
  if(!write&&name.startsWith("media/"))return image(db,url.pathname,auth);
  if(!auth)return fail(401,"请先登录站主账号。");
  if(req.headers.get("X-Desk-Token")!==auth.token)return fail(403,"会话已更新，请刷新重试。");
  const id=url.searchParams.get("id");
  if(write&&name==="logout"){
    await db.prepare("DELETE FROM desk_session WHERE digest=?").bind(auth.hash).run();
    return json({ok:true},200,{"Set-Cookie":key+"=; "+attributes+"; Max-Age=0"});
  }
  if(write&&name==="image")return upload(req,db);
  if(!write&&name==="list")return json(await content(ctx,"list"));
  if(!write&&name==="export"){
    const doc=await content(ctx,"get",id);
    const data={title:doc.title,description:doc.description};
    if(id.startsWith("posts/"))data.tags=doc.labels;
    if(id.startsWith("projects/"))data.stack=doc.labels;
    if(doc.publishDate)data.publishDate=doc.publishDate;
    const yaml=Object.entries(data).map(([k,v])=>k+": "+JSON.stringify(v)).join("\n");
    return new Response("---\n"+yaml+"\n---\n\n"+doc.body,{headers:{...privateHeaders,"Content-Type":"text/markdown; charset=UTF-8","Content-Disposition":"attachment"}});
  }
  if(name==="doc"||(write&&["publish","discard"].includes(name))){
    const action=name==="doc"?(write?"save":"get"):name;
    return json(await content(ctx,action,id,write?await parse(req):undefined));
  }
  return fail(404,"找不到此操作。");
}
export async function desk(ctx){
  try{return await handle(ctx)}
  catch(e){return e.status>=400&&e.status<500?fail(e.status,e.message):fail(503,"写作台暂时不可用，请稍后再试。")}
}

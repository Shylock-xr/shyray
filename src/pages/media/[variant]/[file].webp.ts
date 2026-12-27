import type { APIRoute, GetStaticPaths } from "astro";
import { join } from "node:path";
import sharp from "sharp";
import studies from "@/data/research.json";
import type { Study } from "@/data/research";

// Keep the originals in public. A damaged source must fail the build, even
// when its HTTP status, file header and dimensions look normal.
const variants = {
  card: {width: 448, height: 304, quality: 86},
  read: {width: 1560, height: 1280, quality: 93},
  hero: {width: 1440, height: 480, quality: 86},
} as const;

type Variant = keyof typeof variants;

export const getStaticPaths = (() => {
  const sources = new Map<string,string>();
  const entries = (Object.values(studies) as Study[]);
  for (const {figure} of entries) {
    if (!figure?.src) continue;
    const path = figure.src;
    if (!/^\/(?:figures\/)?[\w.-]+\.(?:svg|png|jpg|jpeg|webp)$/i.test(path))
      throw new Error("Invalid local figure path "+path);
    const file = path.split("/").pop()!;
    if (sources.has(file) && sources.get(file)!==path)
      throw new Error("Duplicate figure name "+file);
    sources.set(file,path);
  }
  const route = (variant:Variant, file:string, source:string) => ({
    params:{variant,file}, props:{variant,source}
  });
  return [
    route("hero","winter","/winter.webp"),
    ...Array.from(sources,([file,path])=>[route("card",file,path),route("read",file,path)]).flat()
  ];
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({props}) => {
  const {variant,source} = props as {variant:Variant;source:string};
  const {width,height,quality} = variants[variant];
  const file = join(process.cwd(),"public",source);
  const data = await sharp(file,{
    failOn:"warning",
    ...(source.endsWith(".svg") ? {density:144} : {})
  }).resize({width,height,fit:"inside",withoutEnlargement:true})
    .webp({quality,smartSubsample:true}).toBuffer();
  return new Response(new Uint8Array(data),{headers:{"Content-Type":"image/webp"}});
};

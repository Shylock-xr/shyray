import library from "./research.json";

export interface Study {
  label: string;
  papers: { name: string; pdf: string }[];
  title: string;
  author: string;
  date: string;
  landing: string;
  figure?: { num: number; src?: string; ref: string; alt: string; license?: string; licenseUrl?: string };
  note?: string;
  track: string;
}

const studies: Record<string,Study> = library;
export const getStudy = (slug:string):Study|undefined => studies[slug];

import fs from "fs/promises";
import path from "path";
import { slideshowCaptionOverrides } from "@/lib/content";

const MIN_SLIDE_BYTES = 8000;

export type SlideshowSlide = {
  src: string;
  alt: string;
  caption: string;
};

function isSlideshowImage(filename: string): boolean {
  return /\.jpe?g$/i.test(filename);
}

export async function getSlideshowSlides(): Promise<SlideshowSlide[]> {
  const dir = path.join(process.cwd(), "public", "images", "slideshow");
  let names: string[];
  try {
    names = await fs.readdir(dir);
  } catch {
    return [];
  }

  const files: string[] = [];
  for (const filename of names.filter(isSlideshowImage).sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }))) {
    try {
      const st = await fs.stat(path.join(dir, filename));
      if (st.size >= MIN_SLIDE_BYTES) files.push(filename);
    } catch {
      /* skip missing/broken */
    }
  }

  return files.map((filename) => {
    const override = slideshowCaptionOverrides[filename];
    const caption = override ?? "";

    return {
      src: `/images/slideshow/${filename}`,
      alt: override ? `Photo: ${override}` : "Photo from Odon's gallery",
      caption
    };
  });
}

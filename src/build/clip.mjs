// Videos of our own (a video item with `file` instead of a YouTube `url`),
// such as explanations rendered with Manim. One MP4 per language,
// `media/name.de.mp4` beside `media/name.en.mp4`, or one for all,
// `media/name.mp4`; beside each lies its still, the same name as JPEG.

import { existsSync } from 'node:fs';
import { join } from 'node:path';

/** The largest MP4 the repository takes; a minute and a half in 1080p with sound comes to about 6 MB. */
export const CLIP_MAX_MB = 10;

/** The item's MP4 for one language, relative to its folder, or null if there is none. */
export function clipFile(dir, file, lang) {
  const own = file.replace(/\.mp4$/, `.${lang}.mp4`);
  if (existsSync(join(dir, own))) return own;
  return existsSync(join(dir, file)) ? file : null;
}

/** The still shown before the video plays. */
export const clipStill = (file) => file.replace(/\.mp4$/, '.jpg');

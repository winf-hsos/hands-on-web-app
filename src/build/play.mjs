// Where a page leads that has something to show at once: a deck in the whole
// window, a video on its own. /4821/play goes there (short-links.mjs), for a
// lecture or a session plan, without the page around it.
import { hasType } from './types.mjs';
import { deckFile } from './deck.mjs';
import { clipFile } from './clip.mjs';
import { youtubeId } from './youtube.mjs';

/** The address of the deck or the video in one language, or null; `page` is the address of the item's page. */
export function playUrl(doc, lang, page) {
  const { lead, dir, id } = doc;
  if (hasType(lead, 'slides')) {
    const { file } = deckFile(dir);
    return file ? `/decks/${id}/${file}` : null;
  }
  if (!hasType(lead, 'video')) return null;
  if (lead.file) return page + clipFile(dir, lead.file, lang);
  return `https://www.youtube.com/watch?v=${youtubeId(lead.url)}${lead.start ? `&t=${lead.start}s` : ''}`;
}

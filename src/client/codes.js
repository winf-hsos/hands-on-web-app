// The same small directory serves the search dialog, catalogue and progress
// transfers. Public and draft pages each use their own language's directory.
let directory;
export function loadCodes() {
  directory ??= fetch(document.body.dataset.codes, { cache: 'no-cache' })
    .then((response) => {
      if (!response.ok) throw new Error('Code directory unavailable');
      return response.json();
    })
    .catch((error) => {
      directory = undefined;
      throw error;
    });
  return directory;
}

export const isCode = (query) => /^\d{4}$/.test(query);

export function findCode(data, query) {
  if (!isCode(query)) return;
  for (const group of Object.values(data)) {
    const match = group.find((doc) => String(doc.code) === query);
    if (match) return match;
  }
}

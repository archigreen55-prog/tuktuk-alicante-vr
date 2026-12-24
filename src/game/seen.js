// The places he has seen on this visit, the latest last: a stop or a sight of the tour, a gate he went through, a sight shown to a fare, a story he has opened. The ticket
// of the real tour on the landing page begins with them (src/ui/bookButton.js). A place and its story have the same id. Nothing is stored: the list ends with the page.
const MOST = 8, list = [];
export function saw(id) {
  if (!id || id === 'melia') return;   // the hotel where every ride begins is no sight
  const i = list.indexOf(id); if (i >= 0) list.splice(i, 1);
  list.push(id); if (list.length > MOST) list.shift();
}
export const seenPlaces = () => [...list];

// Going from page to page. Loaded in the head, because the browser asks how to move before the new page is drawn.
// It names the kind of move; css/site.css ("Going from page to page") gives each its motion:
//   rise: the new page comes up over the last one. back: the page is drawn down again. door: the photograph chosen on the home page grows into place.
// Browsers without this simply open the page.
addEventListener('pagereveal', e => {
  let door = false;
  try { door = sessionStorage.getItem('door') === location.pathname; sessionStorage.removeItem('door'); } catch {}
  if (!e.viewTransition) return;
  document.querySelectorAll('.doors img').forEach(i => { i.style.viewTransitionName = ''; });
  const from = window.navigation?.activation;
  const back = from?.navigationType === 'traverse' && from.from && from.entry.index < from.from.index;
  e.viewTransition.types?.add(back ? 'back' : door ? 'door' : 'rise');
  e.viewTransition.ready.catch(() => {});
});
// Pages are fetched as soon as a link is pointed at or touched, so the move starts at once.
if (HTMLScriptElement.supports?.('speculationrules')) {
  const s = document.createElement('script');
  s.type = 'speculationrules';
  s.textContent = JSON.stringify({ prefetch: [{ where: { href_matches: '/*.html*' }, eagerness: 'moderate' }] });
  document.head.append(s);
}

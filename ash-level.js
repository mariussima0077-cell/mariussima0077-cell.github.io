// battle.js rebuilds the level panel synchronously after a successful purchase.
// Compare the values on either side of that handler, without wrapping game actions.
(() => {
  const popup = document.getElementById('cpPop');
  if (!popup) return;
  const purchases = new WeakMap();
  popup.addEventListener('click', event => {
    const button = event.target.closest?.('[data-p="lvN"],[data-p="hasc"]');
    if (!button || !window.__TE) return;
    const {h: id, p} = button.dataset;
    const read = p === 'hasc' ? window.__TE.ascOf : window.__TE.lvOf;
    purchases.set(event, {id, read, before: read(id), ascend: p === 'hasc'});
  }, true);
  popup.addEventListener('click', event => {
    const purchase = purchases.get(event);
    if (!purchase) return;
    const {id, read, before, ascend} = purchase;
    const after = read(id);
    const panel = popup.querySelector('.lvW');
    if (!panel || after <= before) return;
    panel.style.setProperty('--ash-start', ascend ? 1 : before / after);
    panel.classList.add(ascend ? 'ash-ascend' : 'ash-level');
  });
})();

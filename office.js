'use strict';

const rotator = document.querySelector('.research-rotator');
if (rotator) {
  const slides = [...rotator.querySelectorAll('[data-slide]')];
  const controls = rotator.querySelector('.rotator-controls');
  const position = rotator.querySelector('.slide-position');
  const status = rotator.querySelector('[data-slide-status]');
  const toggle = rotator.querySelector('[data-action="toggle"]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0;
  let playing = !reduced.matches;
  let pointerInside = false;
  let timer;
  function render(offset, manual = false) {
    index = (index + offset + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.inert = i !== index;
      if (slide.inert) slide.setAttribute('aria-hidden', 'true');
      else slide.removeAttribute('aria-hidden');
    });
    position.textContent = (index + 1) + ' / ' + slides.length;
    if (manual) status.textContent = 'Paper ' + (index + 1) + ' of ' + slides.length + ': ' + slides[index].querySelector('h2').textContent;
  }
  function refresh() {
    clearTimeout(timer);
    toggle.textContent = playing ? 'Pause' : 'Play';
    toggle.setAttribute('aria-label', playing ? 'Pause rotation' : 'Play rotation');
    if (playing && !pointerInside && !document.hidden && !rotator.contains(document.activeElement)) {
      timer = setTimeout(() => { render(1); refresh(); }, 7000);
    }
  }
  controls.hidden = false;
  controls.addEventListener('click', event => {
    const action = event.target.closest('button')?.dataset.action;
    if (action === 'toggle') playing = !playing;
    if (action === 'previous') render(-1, true);
    if (action === 'next') render(1, true);
    refresh();
  });
  rotator.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'touch') { pointerInside = true; refresh(); }
  });
  rotator.addEventListener('pointerleave', () => { pointerInside = false; refresh(); });
  rotator.addEventListener('focusin', refresh);
  rotator.addEventListener('focusout', () => setTimeout(refresh, 0));
  reduced.addEventListener('change', event => { if (event.matches) playing = false; refresh(); });
  document.addEventListener('visibilitychange', refresh);
  refresh();
}

const fees = document.querySelector('.fees-band');
if (fees) {
  const query = fees.querySelector('#journal-query');
  const discipline = fees.querySelector('#journal-discipline');
  const rank = fees.querySelector('#journal-rank');
  const count = fees.querySelector('#journal-count');
  const empty = fees.querySelector('#journal-empty');
  const region = fees.querySelector('.journal-scroll');
  const rows = [...fees.querySelectorAll('tbody tr')].map(row => [
    row, row.cells[0].textContent.toLowerCase()
  ]);
  function filter() {
    const terms = query.value.trim().toLowerCase().split(/\s+/);
    let visible = 0;
    for (const [row, title] of rows) {
      const show = terms.every(term => title.includes(term)) &&
        (!discipline.value || row.dataset.discipline === discipline.value) &&
        (!rank.value || row.dataset.rank === rank.value);
      row.hidden = !show;
      if (show) visible++;
    }
    count.textContent = visible + (visible === 1 ? ' journal' : ' journals');
    empty.hidden = visible !== 0;
    region.hidden = visible === 0;
    region.scrollTop = 0;
  }
  query.addEventListener('input', filter);
  discipline.addEventListener('change', filter);
  rank.addEventListener('change', filter);
  fees.querySelector('.journal-filters').hidden = false;
  filter();
}

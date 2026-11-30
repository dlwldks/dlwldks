'use strict';
// Detail page sidebar: table of contents built from existing h2 headings + existing project links.
(() => {
  const main = document.querySelector('body.detail main');
  if (!main) return;
  const heads = [...main.querySelectorAll(':scope > h2, :scope > section > h2')];
  if (!heads.length) return;
  const aside = document.createElement('aside');
  aside.className = 'detail-aside';
  aside.setAttribute('aria-label', '페이지 목차');
  const ol = document.createElement('ol');
  heads.forEach((h, i) => {
    if (!h.id) h.id = `section-${i + 1}`;
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = `#${h.id}`;
    a.textContent = h.textContent;
    li.append(a);
    ol.append(li);
  });
  aside.append(ol);
  const actions = main.querySelector('.detail-actions');
  if (actions && actions.children.length) {
    const links = document.createElement('div');
    links.className = 'aside-links';
    [...actions.querySelectorAll('a')].forEach(a => links.append(a.cloneNode(true)));
    aside.append(links);
  }
  // Place the sidebar beside the section area of the grid.
  const children = [...main.children];
  const firstBlock = heads[0].parentElement === main ? heads[0] : heads[0].parentElement;
  const start = children.indexOf(firstBlock);
  const footer = main.querySelector(':scope > footer');
  const end = footer ? children.indexOf(footer) : children.length;
  children.slice(start, end).forEach(c => c.classList.add('detail-body'));
  aside.style.gridRow = `${start + 1} / ${end + 1}`;
  main.insertBefore(aside, firstBlock);
  const items = [...ol.querySelectorAll('a')];
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const idx = heads.indexOf(e.target);
        items.forEach((a, j) => a.classList.toggle('on', j === idx));
      }
    });
  }, { rootMargin: '0px 0px -70% 0px' });
  heads.forEach(h => io.observe(h));
  items[0].classList.add('on');
})();

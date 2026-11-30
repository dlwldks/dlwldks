'use strict';
// Detail page sidebar: table of contents built from existing h2 headings + existing project links.
(() => {
  const main = document.querySelector('body.detail main');
  if (!main) return;
  const heads = [...main.querySelectorAll(':scope > h2, :scope > section > h2, :scope > .deep > h2')];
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

// Evidence gallery: justified rows — images in a row share one height, so cards have no empty space.
(() => {
  const grids = [...document.querySelectorAll('.evidence-grid')];
  if (!grids.length) return;
  const GAP = 16;
  const ratioOf = fig => {
    const img = fig.querySelector('img');
    const w = Number(img?.getAttribute('width')) || img?.naturalWidth || 1;
    const h = Number(img?.getAttribute('height')) || img?.naturalHeight || 1;
    return w / h;
  };
  grids.forEach(grid => {
    const figs = [...grid.querySelectorAll(':scope > figure, :scope > .ev-row > figure')];
    grid.classList.add('justified');
    const layout = () => {
      const W = grid.clientWidth;
      if (!W) return;
      const minH = W < 600 ? 170 : 300, maxH = W < 600 ? 460 : 560;
      grid.replaceChildren();
      let row = [];
      const flush = () => {
        if (!row.length) return;
        const sum = row.reduce((s, f) => s + ratioOf(f), 0);
        const h = Math.min(maxH, (W - GAP * (row.length - 1)) / sum);
        const el = document.createElement('div');
        el.className = 'ev-row' + (row.length === 1 && h >= maxH ? ' single' : '');
        row.forEach(f => {
          f.style.flex = `0 0 ${(ratioOf(f) * h).toFixed(1)}px`;
          el.append(f);
        });
        grid.append(el);
        row = [];
      };
      const heightOf = r => (W - GAP * (r.length - 1)) / r.reduce((s, x) => s + ratioOf(x), 0);
      figs.forEach(f => {
        if (row.length && heightOf([...row, f]) < minH) flush();
        row.push(f);
        if (heightOf(row) <= minH * 1.25 || row.length === 4) flush();
      });
      flush();
    };
    layout();
    let t;
    addEventListener('resize', () => { clearTimeout(t); t = setTimeout(layout, 120); });
  });
})();

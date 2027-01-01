// Marks the ToC entry of the section being read: the last heading at or above
// the reading line (the page's scroll-padding-top); the first entry before any
// heading gets there; and at the bottom of the page the entry just followed,
// else the last one, since a short last section never reaches the line. Keeps
// the marked entry in view in a ToC taller than its box.

(function () {
  'use strict';

  const links = [...document.querySelectorAll('.td-toc #TableOfContents a')];
  if (!links.length) return;
  const headings = links.map((a) =>
    document.getElementById(decodeURIComponent(a.hash.slice(1))),
  );
  const root = document.documentElement;
  const box =
    links[0].closest('.td-sidebar-toc') ?? links[0].closest('.td-toc');
  let active;

  function update() {
    if (!box.offsetParent) return; // The ToC is not displayed.

    const line = parseFloat(getComputedStyle(root).scrollPaddingTop) + 4;
    let i = headings.findLastIndex(
      (h) => h?.offsetParent && h.getBoundingClientRect().top <= line,
    );
    if (innerHeight + scrollY >= root.scrollHeight - 2) {
      const followed = links.findIndex((a) => a.hash === location.hash);
      i = followed > i ? followed : links.length - 1;
    }
    const link = links[Math.max(i, 0)];
    if (link === active) return;
    active?.classList.remove('active');
    link.classList.add('active');
    active = link;

    const b = box.getBoundingClientRect();
    const r = link.getBoundingClientRect();
    if (r.top < b.top || r.bottom > b.bottom) {
      box.scrollTop += r.top - b.top - box.clientHeight / 3;
    }
  }

  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  addEventListener('hashchange', update);
  update();
})();

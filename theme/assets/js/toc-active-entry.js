// Marks the ToC entry of the section being read: that of the last heading at or
// above the page's scroll-padding-top, where a followed link lands. By position,
// not with an IntersectionObserver, whose mark depends on how the reader got
// there.

(function () {
  'use strict';

  const links = [...document.querySelectorAll('.td-toc #TableOfContents a')];
  if (!links.length) return;

  const headings = links.map((a) =>
    document.getElementById(a.getAttribute('href').slice(1)),
  );
  const root = document.documentElement;
  const box =
    links[0].closest('.td-sidebar-toc') ?? links[0].closest('.td-toc');
  let marked;

  function update() {
    if (!box.checkVisibility()) return; // The ToC isn't displayed.

    // The 1px allows for fractional positions, here and at the page's end.
    const line =
      (parseFloat(getComputedStyle(root).scrollPaddingTop) || 0) + 1;
    let i = headings.findLastIndex(
      (h) => h?.checkVisibility() && h.getBoundingClientRect().top <= line,
    );
    // The last sections can be too short to reach the line.
    if (root.scrollTop + root.clientHeight >= root.scrollHeight - 1) {
      const followed = links.findIndex((a) => a.hash === location.hash);
      if (followed > i) i = followed;
      else if (root.scrollTop > 0) i = links.length - 1;
    }
    mark(links[Math.max(i, 0)]);
  }

  function mark(link) {
    if (link === marked) return;
    marked?.classList.remove('active');
    marked?.removeAttribute('aria-current');
    link.classList.add('active');
    link.setAttribute('aria-current', 'true');
    marked = link;

    // Not scrollIntoView, which can scroll the page too.
    const boxRect = box.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    if (linkRect.top < boxRect.top || linkRect.bottom > boxRect.bottom) {
      box.scrollTop += linkRect.top - boxRect.top - box.clientHeight / 3;
    }
  }

  addEventListener('scroll', update);
  addEventListener('resize', update);
  addEventListener('hashchange', update);
  update();
})();

/** ページの本文がスクロールする入れ物（AppShell）。window ではなくこの要素がスクロールする */
export const findAppScroller = (el: Element | null) =>
  el?.closest<HTMLElement>("[data-slot=app-scroll]") ?? null;

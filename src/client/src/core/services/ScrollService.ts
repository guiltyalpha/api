export default class ScrollService {
  public static saveScrollPosition(): void {
    const supportPageOffset = window.pageXOffset !== undefined;
    const isCSS1Compat = ((document.compatMode || '') === 'CSS1Compat');

    const y = supportPageOffset ? window.pageYOffset : isCSS1Compat ? document.documentElement.scrollTop : document.body.scrollTop;

    sessionStorage.setItem('c-scroll-position', y.toString());
  }

  public static updateScrollPosition(): void {
    const y = sessionStorage.getItem('c-scroll-position');

    if (y) {
      window.scrollTo(0, +y);
    }
  }

  public static clearScrollPosition(): void {
    sessionStorage.removeItem('c-scroll-position');
  }

  public static scrollToTop(): void {
    window.scrollTo(0, 0);
  }
}

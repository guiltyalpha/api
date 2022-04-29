import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

function ScrollService(): null {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
    setTimeout(() => window.scrollTo(0, 0), 0);
  }, [pathname]);

  useEffect(() => {
    window.onbeforeunload = function () {
      const supportPageOffset = window.pageXOffset !== undefined;
      const isCSS1Compat = ((document.compatMode || '') === 'CSS1Compat');

      const y = supportPageOffset ? window.pageYOffset : isCSS1Compat ? document.documentElement.scrollTop : document.body.scrollTop;

      sessionStorage.setItem('c-scroll-position', y.toString());
    };

    window.onload = function () {
      const y = sessionStorage.getItem('c-scroll-position');

      if (y) {
        window.scrollTo(0, +y);
      }
    };
  }, []);

  return null;
}

export default ScrollService;

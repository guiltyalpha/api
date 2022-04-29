import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { ScrollService } from '@core/services';

function ScrollHandler(): null {
  const { pathname } = useLocation();

  useEffect(() => {
    ScrollService.clearScrollPosition();
    ScrollService.scrollToTop();
    setTimeout(() => ScrollService.scrollToTop(), 0);
  }, [pathname]);

  useEffect(() => {
    window.onbeforeunload = function () {
      ScrollService.saveScrollPosition();
    };

    window.onload = function () {
      ScrollService.updateScrollPosition();
    };
  }, []);

  return null;
}

export default ScrollHandler;

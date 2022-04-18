import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

function ScrollToTopService(): null {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
    setTimeout(() => window.scrollTo(0, 0), 0);
  }, [pathname]);

  return null;
}

export default ScrollToTopService;

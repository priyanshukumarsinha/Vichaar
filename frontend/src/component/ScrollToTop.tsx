import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

// A new page starts at its top. Going back keeps the place where you were.
const ScrollToTop = () => {
  const { pathname, search } = useLocation();
  const type = useNavigationType();
  useEffect(() => {
    if (type !== "POP") window.scrollTo(0, 0);
  }, [pathname, search, type]);
  return null;
};

export default ScrollToTop;

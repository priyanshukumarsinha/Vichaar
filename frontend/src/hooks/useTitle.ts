import { useEffect } from "react";

const SITE = "Vichaar";

// The name shown on the browser tab
const useTitle = (title?: string) => {
  useEffect(() => {
    document.title = title ? `${title} | ${SITE}` : `${SITE} | A place to read, write, and deepen your understanding`;
  }, [title]);
};

export default useTitle;

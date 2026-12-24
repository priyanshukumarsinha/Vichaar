import { useEffect } from "react";
import { REPOSITORY_URL } from "../constant";

const Github = () => {
  useEffect(() => {
    window.location.replace(REPOSITORY_URL);
  }, []);
  return <></>;
};

export default Github;

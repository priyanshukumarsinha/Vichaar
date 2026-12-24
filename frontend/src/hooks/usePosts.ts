import { useCallback, useEffect, useRef, useState } from "react";
import { errorMessage, PostPage, PostSummary } from "../handlers/postApi";

// A list of posts that loads one page at a time. "getPage" must stay the same
// function while the list stays the same. A new one starts the list again.
const usePosts = (getPage: (page: number) => Promise<PostPage>) => {
  const [posts, setPosts] = useState<PostSummary[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const nextPage = useRef(1);
  const list = useRef(getPage); // answers for an older list are ignored

  const loadMore = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const page = await getPage(nextPage.current);
      if (list.current !== getPage) return;
      nextPage.current++;
      setHasMore(page.hasMore);
      // a new post can push an old one onto the next page, so skip repeats
      setPosts((old) => [...old, ...page.blogs.filter(({ id }) => !old.some((post) => post.id === id))]);
    } catch (error) {
      if (list.current === getPage) setError(errorMessage(error));
    } finally {
      if (list.current === getPage) setLoading(false);
    }
  }, [getPage]);

  useEffect(() => {
    list.current = getPage;
    nextPage.current = 1;
    setPosts([]);
    setHasMore(false);
    loadMore();
  }, [getPage, loadMore]);

  return { posts, hasMore, loading, error, loadMore };
};

export default usePosts;

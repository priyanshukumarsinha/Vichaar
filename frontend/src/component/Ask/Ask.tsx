import { FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import { Answer, askBlog } from "../../handlers/askApi";
import { errorMessage } from "../../handlers/postApi";
import useTitle from "../../hooks/useTitle";
import { useAuthStore } from "../../store/authState";
import { useIsAuthStore } from "../../store/isAuthState";
import BlogContainer from "../Blogs/BlogSection/BlogContainer";
import BlogNavbar from "../Blogs/Navbar/BlogNavbar";
import BlogNavButton from "../Blogs/Navbar/BlogNavButton";
import Footer from "../Home/Footer/Footer";

// Asks a question and shows an answer taken from the posts, with its sources
const Ask = () => {
  useTitle("Ask this blog");
  const isAuth = useIsAuthStore((state) => state.isAuth);
  const openPopup = useAuthStore((state) => state.openPopup);
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState<Answer | null>(null);
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState("");
  const tooShort = question.trim().length < 3;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (asking || tooShort) return;
    if (!isAuth) return openPopup(true);

    setAsking(true);
    setError("");
    setResult(null);
    try {
      setResult(await askBlog(question.trim()));
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setAsking(false);
    }
  };

  return (
    <div className="w-full flex items-center flex-col">
      <BlogNavbar />
      <BlogContainer className="py-10">
        <h1 className="font-black text-[25px] py-2">Ask this blog</h1>
        <p className="font-medium opacity-60 text-sm mb-6">
          Answers come only from posts on Vichaar, and link to the posts they used.
          Your question is sent to Google Gemini.
        </p>

        <form onSubmit={submit} className="mb-8">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            maxLength={500}
            aria-label="Your question"
            placeholder="What would you like to know?"
            className="w-full border border-gray-200 rounded p-3 text-base sm:text-sm outline-none focus:border-gray-400"
          />
          <BlogNavButton
            type="submit"
            className="bg-green-700 text-white text-xs mt-3"
            disabled={asking || tooShort}
          >
            {isAuth ? "Ask" : "Sign in to ask"}
          </BlogNavButton>
        </form>

        {error && (
          <p role="alert" className="text-red-500 text-sm font-medium">
            {error}
          </p>
        )}

        <div aria-live="polite">
          {asking && <p className="text-sm opacity-60">Reading the posts...</p>}
          {result && !result.answer && (
            <p className="text-sm">No post answers this yet. Try asking it another way.</p>
          )}
          {result?.answer && (
            <>
              <p className="whitespace-pre-wrap break-words">{result.answer}</p>
              <h2 className="font-bold text-sm mt-8 mb-2">From these posts</h2>
              <ul>
                {result.sources.map((source) => (
                  <li key={source.postId} className="border-b-1 border-gray-100 py-4">
                    <Link to={`/blog/${source.postId}`} className="font-medium underline">
                      {source.title}
                    </Link>
                    <span className="opacity-50 text-sm">
                      {" · "}
                      {source.authorName}
                    </span>
                    <p className="text-sm opacity-60 mt-1 line-clamp-3 break-words">
                      {source.excerpt}
                    </p>
                  </li>
                ))}
              </ul>
              <p className="text-xs opacity-60 mt-6">
                Written by AI from what people posted here. Open the post to check it.
              </p>
            </>
          )}
        </div>
      </BlogContainer>
      <Footer />
    </div>
  );
};

export default Ask;

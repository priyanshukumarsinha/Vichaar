import { FormEvent, useEffect, useState } from "react";
import { CiSearch } from "react-icons/ci";
import { useNavigate, useSearchParams } from "react-router-dom";

// Searches the posts. The words are in the address, so a search can be shared.
const SearchInput = ({ className = "" }: { className?: string }) => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const current = params.get("q") ?? "";
  const [text, setText] = useState(current);

  useEffect(() => setText(current), [current]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const q = text.trim();
    navigate(q ? `/explore?q=${encodeURIComponent(q)}` : "/explore");
  };

  return (
    <form role="search" onSubmit={submit} className={`pl-3 bg-gray-100 rounded-full gap-2 items-center py-1 ${className}`}>
      <CiSearch className="text-2xl opacity-60 shrink-0" />
      <input
        type="search"
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={100}
        aria-label="Search posts"
        placeholder="Titles, topics or authors"
        className="px-2 py-1 mr-3 rounded-full w-full text-base md:text-sm font-medium outline-none"
      />
    </form>
  );
};

export default SearchInput;

import { createContext, useContext, useState, type ReactNode } from "react";
import { Search, X } from "lucide-react";
import { richTextToPlainText } from "./richTextUtils";

const NewsSearch = createContext({ query: "", setQuery: (_value: string) => {} });

export function NewsSearchProvider({ children }: { children: ReactNode }) {
  const [query, setQuery] = useState("");
  return <NewsSearch.Provider value={{ query, setQuery }}>{children}</NewsSearch.Provider>;
}

export function NewsSearchToggle() {
  const { query, setQuery } = useContext(NewsSearch);
  const [open, setOpen] = useState(false);
  const toggle = () => {
    setQuery("");
    setOpen(!open);
  };
  return <>
    <button className="headerSearch newsSearchToggle" aria-label={open ? "Close search" : "Search news"}
      aria-expanded={open} onClick={toggle}>{open ? <X /> : <Search />}</button>
    {open && <input type="search" className="newsQuery" autoFocus value={query}
      placeholder="Search news…" aria-label="Search news" onChange={e => setQuery(e.target.value)}
      onKeyDown={e => { if (e.key === "Escape") toggle(); }} />}
  </>;
}

type SearchStory = { title: string; excerpt: string; content: string; category: {name: string}; author: {name: string}; harmony?: string | null };
export function searchNews<T extends SearchStory>(stories: T[], query: string) {
  const term = query.trim().normalize("NFKC").toLowerCase();
  if (!term) return stories;
  return stories.filter(s => [s.title, s.category.name, s.author.name, s.harmony,
    richTextToPlainText(s.excerpt), richTextToPlainText(s.content)]
    .some(value => value?.normalize("NFKC").toLowerCase().includes(term)));
}
export function useNewsQuery() {
  return useContext(NewsSearch).query;
}

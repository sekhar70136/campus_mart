import React, { useState } from 'react';
import { Search } from 'lucide-react';
import Button from './Button.jsx';

/**
 * Reusable SearchBar component for query keyword indexing.
 */
const SearchBar = ({
  initialValue = '',
  onSearch,
  placeholder = 'Search for books, bikes and more',
}) => {
  const [query, setQuery] = useState(initialValue);
  React.useEffect(() => setQuery(initialValue), [initialValue]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearch) {
      onSearch(query.trim());
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex min-w-0 flex-1 w-full max-w-2xl border border-slate-300 rounded-md overflow-hidden bg-white hover:border-slate-400 focus-within:border-brand-500 focus-within:ring-1 focus-within:ring-brand-500 transition duration-150"
    >
      <div className="relative min-w-0 flex-grow flex items-center pl-3">
        <Search className="w-5 h-5 text-slate-400 flex-shrink-0" />
        <input
          aria-label="Search listings" type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          className="w-full px-3 py-2.5 text-sm text-slate-800 placeholder-slate-400 bg-transparent focus:outline-none"
        />
      </div>
      <Button
        type="submit"
        variant="primary"
        className="rounded-l-none border-l-0 px-6 py-2.5"
      >
        Search
      </Button>
    </form>
  );
};

export default SearchBar;

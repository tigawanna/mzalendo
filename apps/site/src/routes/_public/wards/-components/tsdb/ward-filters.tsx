import { SearchBox } from "@/components/search/SearchBox";
import { useDebouncer } from "@tanstack/react-pacer";
import { useSearch, useNavigate } from "@tanstack/react-router";
import { useState } from "react";

export function WardsFilters() {
  const wardsSearch = useSearch({ from: "/_public/wards/list" });
  const navigate = useNavigate({ from: "/wards/list" });
  const [keyword, setKeyword] = useState(wardsSearch.q ?? "");

  const debouncer = useDebouncer(
    (search: string) => {
      navigate({ search: { ...wardsSearch, q: search } });
    },
    { wait: 1300 },
    (state) => ({ isPending: state.isPending }),
  );

  function handleKeywordChange(value: string) {
    setKeyword(value);
    debouncer.maybeExecute(value);
  }

  return (
    <div className="w-full h-full flex flex-col items-center justify-center">
      <SearchBox
        keyword={keyword}
        debouncedValue={wardsSearch.q ?? ""}
        setKeyword={handleKeywordChange}
        isDebouncing={debouncer.state.isPending}
      />
    </div>
  );
}

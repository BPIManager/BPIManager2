"use client";

import { useState, useEffect, useRef } from "react";
import SearchField from "@/components/ui/complex/filter/search-field";
import { useTranslation } from "@/hooks/common/useTranslation";

const SearchInput = ({
  initialValue,
  onSearch,
}: {
  initialValue: string;
  onSearch: (val: string) => void;
}) => {
  const { t } = useTranslation();
  const [value, setValue] = useState(initialValue);
  const inputRef = useRef<HTMLInputElement>(null);
  const onSearchRef = useRef(onSearch);

  useEffect(() => {
    onSearchRef.current = onSearch;
  }, [onSearch]);

  // 入力中はURL由来の値で上書きしない（遷移待ちの間に打った文字を消さない）
  useEffect(() => {
    if (document.activeElement === inputRef.current) return;
    setValue(initialValue);
  }, [initialValue]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (value !== initialValue) onSearchRef.current(value);
    }, 500);
    return () => clearTimeout(timer);
  }, [value, initialValue]);

  return (
      <SearchField
        inputRef={inputRef}
        label={t("rivals.search.placeholder")}
        placeholder={t("rivals.search.placeholder")}
        className="flex-1"
        inputClassName="h-10 border-none bg-bpim-bg/40 focus-visible:ring-blue-500"
        value={value}
        onChange={setValue}
      />
  );
};

export default SearchInput;

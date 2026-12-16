"use client";

import { useState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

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
    <Box position="relative" flex={1}>
      <Flex
        pointerEvents="none"
        position="absolute"
        insetY={0}
        left={3}
        align="center"
        color="bpim-muted"
      >
        <Box as={Search} h={4} w={4} />
      </Flex>
      <Box
        asChild
        h={10}
        pl={10}
        borderStyle="none"
        bg="bpim-bg/40"
        color="bpim-text"
        _focusVisible={{ ringColor: "blue-500" }}
      >
        <Input
          ref={inputRef}
          placeholder={t("rivals.search.placeholder")}
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
      </Box>
    </Box>
  );
};

export default SearchInput;

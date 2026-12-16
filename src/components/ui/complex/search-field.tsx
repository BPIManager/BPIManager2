import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/hooks/common/useTranslation";

export interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  /** 入力欄の読み上げ名。placeholder を兼ねる */
  label: string;
  placeholder?: string;
  autoFocus?: boolean;
  className?: string;
}

/**
 * 先頭に虫眼鏡、入力があるときは末尾に消去ボタンを出す検索欄。
 */
export default function SearchField({
  value,
  onChange,
  label,
  placeholder,
  autoFocus,
  className,
}: SearchFieldProps) {
  const { t } = useTranslation();
  return (
    <div className={cn("relative", className)}>
      <Search
        className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-bpim-muted"
        aria-hidden
      />
      <Input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={label}
        placeholder={placeholder ?? label}
        autoFocus={autoFocus}
        className="h-9 pr-8 pl-8 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label={t("common.clear")}
          className="absolute top-1/2 right-1.5 -translate-y-1/2 rounded-sm p-1 text-bpim-muted transition-colors hover:text-bpim-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bpim-primary/50"
        >
          <X className="h-3.5 w-3.5" aria-hidden />
        </button>
      )}
    </div>
  );
}

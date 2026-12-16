import type { ReactNode } from "react";
import { Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export interface CopyFieldProps {
  value: string;
  placeholder?: string;
  /** 渡したときだけコピーボタンを出す */
  onCopy?: () => void;
  copyLabel?: string;
  /** 右端にくっつけて置くボタン（発行・再発行等）の中身 */
  action?: ReactNode;
  onAction?: () => void;
  actionDisabled?: boolean;
}

/** 読み取り専用の値と、コピー・発行ボタンを 1 本につなげて並べる */
export default function CopyField({
  value,
  placeholder,
  onCopy,
  copyLabel = "コピー",
  action,
  onAction,
  actionDisabled,
}: CopyFieldProps) {
  const hasAction = action != null;
  return (
    <div className="flex w-full items-stretch">
      <Input
        className="h-9 min-w-0 flex-1 rounded-r-none font-mono text-xs"
        value={value}
        placeholder={placeholder}
        readOnly
      />
      {onCopy && (
        <Button
          type="button"
          variant="secondary"
          className={cn(
            "-ml-px h-9 rounded-l-none border border-bpim-border",
            hasAction && "rounded-r-none",
          )}
          aria-label={copyLabel}
          onClick={onCopy}
        >
          <Copy aria-hidden />
        </Button>
      )}
      {hasAction && (
        <Button
          type="button"
          className="h-9 shrink-0 rounded-l-none font-bold"
          disabled={actionDisabled}
          onClick={onAction}
        >
          {action}
        </Button>
      )}
    </div>
  );
}
